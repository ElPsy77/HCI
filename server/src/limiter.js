import { createHash } from 'node:crypto';

/** IP не хранится: только усечённый SHA-256 с солью окружения. */
export const hashIp = (ip, salt) => createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 16);

const dayKey = (now) => now.toISOString().slice(0, 10);
const DAY_FIELDS = ['requests', 'ok', 'rateLimited', 'errors', 'guard', 'promptTokens', 'outputTokens'];
const LATENCY_SAMPLES = 1000;

export function percentile(values, p) {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const i = Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1));
  return s[i];
}

/** Что записать в статистику по итогам запроса. */
function outcomeFields(o) {
  const f = {};
  if (o.status === 200) f.ok = 1;
  else if (o.status === 429) f.rateLimited = 1;
  else if (o.status >= 500) f.errors = 1;
  if (o.guard) f.guard = 1;
  if (o.usage) {
    f.promptTokens = o.usage.prompt ?? 0;
    f.outputTokens = (o.usage.output ?? 0) + (o.usage.thoughts ?? 0);
  }
  return f;
}

/**
 * Лимиты против исчерпания квоты:
 *  - perIp запросов за windowSec с одного IP;
 *  - dailyCap запросов на всё окружение в сутки (UTC).
 * take() возвращает { ok, reason, retryAfterSec }.
 * Реализация в памяти — для локального запуска и тестов.
 */
export function createMemoryLimiter({ perIp, windowSec, dailyCap }) {
  const ips = new Map();
  const days = new Map();
  const latencies = [];
  const day = (d) => {
    if (!days.has(d)) days.set(d, Object.fromEntries(DAY_FIELDS.map((k) => [k, 0])));
    return days.get(d);
  };
  return {
    kind: 'memory',
    async take(ipHash, now = new Date()) {
      const sec = Math.floor(now.getTime() / 1000);
      const key = `${ipHash}:${Math.floor(sec / windowSec)}`;
      const d = day(dayKey(now));
      if (d.requests >= dailyCap) return { ok: false, reason: 'daily', retryAfterSec: 3600 };
      const used = ips.get(key) ?? 0;
      if (used >= perIp) return { ok: false, reason: 'ip', retryAfterSec: windowSec - (sec % windowSec) };
      ips.set(key, used + 1);
      d.requests++;
      return { ok: true };
    },
    async record(o, now = new Date()) {
      const d = day(dayKey(now));
      for (const [k, v] of Object.entries(outcomeFields(o))) d[k] += v;
      if (o.status === 200 && o.latencyMs != null) latencies.unshift(o.latencyMs), latencies.splice(LATENCY_SAMPLES);
    },
    async stats(now = new Date(), days7 = 7) {
      const out = [];
      for (let i = 0; i < days7; i++) {
        const k = dayKey(new Date(now.getTime() - i * 86400000));
        out.push({ day: k, ...day(k) });
      }
      return { days: out, latency: { samples: latencies.length, p50: percentile(latencies, 50), p95: percentile(latencies, 95) } };
    },
  };
}

/**
 * Upstash Redis через REST API (без SDK): один HTTP-запрос с конвейером команд.
 * Ключи: orbis:<env>:rl:<ipHash>:<окно>, orbis:<env>:day:<YYYY-MM-DD> (hash), orbis:<env>:lat (list).
 */
export function createRedisLimiter({ url, token, env, perIp, windowSec, dailyCap, fetchImpl = fetch }) {
  const prefix = `orbis:${env}`;
  async function pipeline(cmds) {
    const res = await fetchImpl(`${url.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(cmds),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) throw new Error(`Upstash HTTP ${res.status}`);
    const data = await res.json();
    const err = data.find((r) => r.error);
    if (err) throw new Error(`Upstash: ${err.error}`);
    return data.map((r) => r.result);
  }
  return {
    kind: 'upstash',
    async take(ipHash, now = new Date()) {
      const sec = Math.floor(now.getTime() / 1000);
      const rl = `${prefix}:rl:${ipHash}:${Math.floor(sec / windowSec)}`;
      const day = `${prefix}:day:${dayKey(now)}`;
      const [ipCount, , dayCount] = await pipeline([
        ['INCR', rl],
        ['EXPIRE', rl, String(windowSec * 2)],
        ['HINCRBY', day, 'requests', '1'],
        ['EXPIRE', day, String(90 * 86400)],
      ]);
      if (Number(dayCount) > dailyCap) return { ok: false, reason: 'daily', retryAfterSec: 3600 };
      if (Number(ipCount) > perIp) return { ok: false, reason: 'ip', retryAfterSec: windowSec - (sec % windowSec) };
      return { ok: true };
    },
    async record(o, now = new Date()) {
      const day = `${prefix}:day:${dayKey(now)}`;
      const cmds = Object.entries(outcomeFields(o)).map(([k, v]) => ['HINCRBY', day, k, String(v)]);
      if (o.status === 200 && o.latencyMs != null) cmds.push(['LPUSH', `${prefix}:lat`, String(o.latencyMs)], ['LTRIM', `${prefix}:lat`, '0', String(LATENCY_SAMPLES - 1)]);
      if (cmds.length) await pipeline(cmds);
    },
    async stats(now = new Date(), days7 = 7) {
      const keys = Array.from({ length: days7 }, (_, i) => dayKey(new Date(now.getTime() - i * 86400000)));
      const res = await pipeline([...keys.map((k) => ['HGETALL', `${prefix}:day:${k}`]), ['LRANGE', `${prefix}:lat`, '0', '-1']]);
      const lat = (res.pop() ?? []).map(Number);
      const days = keys.map((k, i) => {
        const flat = res[i] ?? [];
        const h = Object.fromEntries(DAY_FIELDS.map((f) => [f, 0]));
        for (let j = 0; j < flat.length; j += 2) h[flat[j]] = Number(flat[j + 1]);
        return { day: k, ...h };
      });
      return { days, latency: { samples: lat.length, p50: percentile(lat, 50), p95: percentile(lat, 95) } };
    },
  };
}
