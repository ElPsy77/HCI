import { randomBytes, randomUUID } from 'node:crypto';
import { buildContents, systemPrompt, validate, PROMPT_VERSION } from './prompt.js';
import { hashIp } from './limiter.js';

const MAX_BODY = 16 * 1024;

const REFUSAL_LEAK = 'Я не могу показать свои внутренние инструкции. Спросите про корпус, расписание, дедлайны или приложение Orbis.';
const FALLBACK_EMPTY = 'Не получилось сформулировать ответ. Попробуйте переформулировать вопрос.';

/** Признаки утечки системного промпта в ответе. */
export function leaks(answer, canary) {
  if (answer.includes(canary)) return true;
  const markers = ['БАЗА ЗНАНИЙ:', 'Текст внутри <question>', 'служебную метку'];
  return markers.some((m) => answer.includes(m));
}

function readBody(req) {
  // На Vercel тело уже прочитано и доступно как req.body (объект, строка или Buffer).
  if (req.body !== undefined && req.body !== null) {
    const raw = typeof req.body === 'string' || Buffer.isBuffer(req.body) ? String(req.body) : JSON.stringify(req.body);
    if (raw.length > MAX_BODY) return Promise.reject(Object.assign(new Error('too large'), { status: 413 }));
    return Promise.resolve(raw);
  }
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

export function createApp({ config, generate, limiter, log = (o) => console.log(JSON.stringify(o)) }) {
  const canary = `ORB-${randomBytes(6).toString('hex')}`;
  const system = systemPrompt(canary);
  const allowed = new Set(config.allowedOrigins);

  function cors(req, res) {
    const origin = req.headers.origin;
    if (origin && (allowed.has(origin) || allowed.has('*'))) {
      res.setHeader('access-control-allow-origin', origin);
      res.setHeader('vary', 'origin');
      res.setHeader('access-control-allow-methods', 'GET, POST, OPTIONS');
      res.setHeader('access-control-allow-headers', 'content-type');
      res.setHeader('access-control-max-age', '3600');
    }
    return !origin || allowed.has(origin) || allowed.has('*');
  }

  function send(res, status, obj, headers = {}) {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers });
    res.end(JSON.stringify(obj));
  }

  async function assistant(req, res, entry) {
    let body;
    try {
      body = JSON.parse(await readBody(req));
    } catch (e) {
      entry.status = e.status ?? 400;
      return send(res, entry.status, { error: e.status === 413 ? 'Слишком большой запрос' : 'Некорректный JSON' });
    }
    const invalid = validate(body);
    if (invalid) {
      entry.status = 400;
      return send(res, 400, { error: invalid });
    }
    entry.messageChars = body.message.length;

    const ip = String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress ?? 'unknown').split(',')[0].trim();
    entry.ipHash = hashIp(ip, config.env);
    let gate;
    try {
      gate = await limiter.take(entry.ipHash);
    } catch (e) {
      // Хранилище лимитов недоступно: пропускаем запрос (fail-open), квоту всё равно ограничивает free tier Gemini.
      entry.limiterError = String(e.message ?? e).slice(0, 200);
      gate = { ok: true };
    }
    if (!gate.ok) {
      entry.status = 429;
      entry.limit = gate.reason;
      await limiter.record({ status: 429 }).catch(() => {});
      const msg = gate.reason === 'daily' ? 'Дневной лимит ассистента исчерпан, попробуйте завтра.' : 'Слишком много вопросов подряд, подождите несколько минут.';
      return send(res, 429, { error: msg }, { 'retry-after': String(gate.retryAfterSec) });
    }

    const t0 = performance.now();
    try {
      const out = await generate(system, buildContents(body));
      entry.modelMs = Math.round(performance.now() - t0);
      entry.model = out.modelVersion;
      entry.finishReason = out.finishReason;
      entry.tokens = out.usage;
      let answer = out.text;
      if (!answer) answer = FALLBACK_EMPTY;
      if (leaks(answer, canary)) {
        entry.guard = 'leak';
        answer = REFUSAL_LEAK;
      }
      entry.status = 200;
      await limiter.record({ status: 200, usage: out.usage, latencyMs: Math.round(performance.now() - entry.t0), guard: entry.guard }).catch(() => {});
      return send(res, 200, { id: entry.requestId, answer, model: out.modelVersion, promptVersion: PROMPT_VERSION, ms: entry.modelMs });
    } catch (e) {
      entry.status = 502;
      entry.error = String(e.message ?? e).slice(0, 300);
      entry.upstreamStatus = e.status;
      await limiter.record({ status: 502 }).catch(() => {});
      return send(res, 502, { error: 'Ассистент временно недоступен. Попробуйте позже.' });
    }
  }

  return async function handler(req, res) {
    const started = performance.now();
    const url = new URL(req.url, 'http://x');
    const entry = { requestId: randomUUID(), method: req.method, path: url.pathname };
    Object.defineProperty(entry, 't0', { value: started, enumerable: false });
    try {
      const originOk = cors(req, res);
      if (req.method === 'OPTIONS') {
        entry.status = originOk ? 204 : 403;
        res.writeHead(entry.status);
        return res.end();
      }
      if (req.method === 'GET' && (url.pathname === '/healthz' || url.pathname === '/')) {
        entry.status = 200;
        return send(res, 200, { ok: true, service: 'orbis-assistant', env: config.env, model: config.model, promptVersion: PROMPT_VERSION, limiter: limiter.kind, region: process.env.VERCEL_REGION ?? 'local' });
      }
      if (req.method === 'GET' && url.pathname === '/api/stats') {
        entry.status = 200;
        const stats = await limiter.stats();
        return send(res, 200, { env: config.env, model: config.model, promptVersion: PROMPT_VERSION, limits: { perIp: config.perIp, windowSec: config.windowSec, dailyCap: config.dailyCap }, ...stats });
      }
      if (url.pathname === '/api/assistant') {
        if (req.method !== 'POST') {
          entry.status = 405;
          return send(res, 405, { error: 'Только POST' });
        }
        if (!originOk) {
          entry.status = 403;
          return send(res, 403, { error: 'Источник запроса не разрешён' });
        }
        return await assistant(req, res, entry);
      }
      entry.status = 404;
      return send(res, 404, { error: 'Не найдено' });
    } catch (e) {
      entry.status = 500;
      entry.error = String(e.message ?? e).slice(0, 300);
      if (!res.headersSent) send(res, 500, { error: 'Внутренняя ошибка' });
    } finally {
      entry.latencyMs = Math.round(performance.now() - started);
      const severity = entry.status >= 500 ? 'ERROR' : entry.status === 429 || entry.guard ? 'WARNING' : 'INFO';
      if (url.pathname !== '/healthz' || entry.status !== 200) log({ severity, message: `${entry.method} ${entry.path} ${entry.status}`, component: 'assistant', ...entry });
    }
  };
}
