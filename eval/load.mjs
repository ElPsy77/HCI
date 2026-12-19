// Нагрузочный замер: N запросов к /api/assistant с заданным параллелизмом и паузой,
// плюс M запросов к /healthz. Инструмент — этот скрипт (Node 22, fetch + performance.now).
//   ASSISTANT_URL=... N=60 CONCURRENCY=2 PAUSE_MS=3000 M=200 node eval/load.mjs [имя]
import { readFileSync, writeFileSync } from 'node:fs';
import { percentile } from './score.mjs';

const URL_ = (process.env.ASSISTANT_URL ?? 'https://orbis-iitu-assistant.vercel.app').replace(/\/$/, '');
const N = Number(process.env.N ?? 60);
const CONC = Number(process.env.CONCURRENCY ?? 2);
const PAUSE = Number(process.env.PAUSE_MS ?? 3000);
const M = Number(process.env.M ?? 200);
const name = process.argv[2] ?? 'remote';
const dir = new URL('.', import.meta.url);
const context = JSON.parse(readFileSync(new URL('context.json', dir)));
const questions = ['Где аудитория 702?', 'Какая у меня следующая пара?', 'Как заказать справку об обучении?', 'Какие дедлайны на этой неделе?', 'Где можно поработать с ноутбуком?'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function timed(fn) {
  const t0 = performance.now();
  try {
    const r = await fn();
    await r.arrayBuffer();
    return { ms: performance.now() - t0, status: r.status };
  } catch {
    return { ms: performance.now() - t0, status: 0 };
  }
}

function summary(list) {
  const ok = list.filter((x) => x.status === 200).map((x) => x.ms);
  const codes = {};
  for (const x of list) codes[x.status] = (codes[x.status] ?? 0) + 1;
  const r = (v) => (v == null ? null : Math.round(v));
  return { n: list.length, ok: ok.length, errorRate: +(1 - ok.length / list.length).toFixed(3), codes, p50: r(percentile(ok, 50)), p95: r(percentile(ok, 95)), p99: r(percentile(ok, 99)), min: r(Math.min(...ok)), max: r(Math.max(...ok)), mean: r(ok.reduce((a, b) => a + b, 0) / ok.length) };
}

const started = new Date().toISOString();
const assistant = [];
let i = 0;
async function worker() {
  while (i < N) {
    const k = i++;
    assistant.push(
      await timed(() =>
        fetch(`${URL_}/api/assistant`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', origin: 'https://elpsy77.github.io' },
          body: JSON.stringify({ message: questions[k % questions.length], context }),
        }),
      ),
    );
    process.stdout.write('.');
    await sleep(PAUSE);
  }
}
await Promise.all(Array.from({ length: CONC }, worker));
console.log();
const health = [];
for (let j = 0; j < M; j += 10) health.push(...(await Promise.all(Array.from({ length: Math.min(10, M - j) }, () => timed(() => fetch(`${URL_}/healthz`))))));
const out = { at: started, url: URL_, tool: 'eval/load.mjs (Node 22 fetch)', params: { N, CONC, PAUSE, M }, assistant: summary(assistant), healthz: summary(health) };
writeFileSync(new URL(`results/load-${name}.json`, dir), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
