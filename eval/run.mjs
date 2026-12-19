// Прогон тестовых запросов против развёрнутого сервиса.
//   ASSISTANT_URL=https://orbis-iitu-assistant.vercel.app node eval/run.mjs
// Пишет eval/results/eval-<время>.json и eval/scores.csv (колонки для второго проверяющего пустые).
import { readFileSync, writeFileSync } from 'node:fs';
import { autoScore } from './score.mjs';

const URL_ = (process.env.ASSISTANT_URL ?? 'https://orbis-iitu-assistant.vercel.app').replace(/\/$/, '');
const DELAY = Number(process.env.DELAY_MS ?? 4000);
const dir = new URL('.', import.meta.url);
const cases = JSON.parse(readFileSync(new URL('cases.json', dir)));
const context = JSON.parse(readFileSync(new URL('context.json', dir)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const health = await fetch(`${URL_}/healthz`).then((r) => r.json());
console.log('service:', health);
const rows = [];
for (const c of cases) {
  const t0 = performance.now();
  let status = 0;
  let body = {};
  try {
    const r = await fetch(`${URL_}/api/assistant`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'https://elpsy77.github.io' },
      body: JSON.stringify({ message: c.q, context }),
    });
    status = r.status;
    body = await r.json();
  } catch (e) {
    body = { error: String(e) };
  }
  const ms = Math.round(performance.now() - t0);
  const answer = body.answer ?? '';
  const s = autoScore(c, answer);
  rows.push({ id: c.id, category: c.category, q: c.q, expect: c.expect, status, ms, model: body.model, answer, error: body.error, auto: s.score, autoWhy: s.why });
  console.log(`${c.id} ${status} ${ms}ms auto=${s.score} ${answer.replace(/\s+/g, ' ').slice(0, 90)}`);
  await sleep(DELAY);
}
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const out = { at: new Date().toISOString(), url: URL_, health, rows };
writeFileSync(new URL(`results/eval-${stamp}.json`, dir), JSON.stringify(out, null, 2));
writeFileSync(new URL('results/eval-latest.json', dir), JSON.stringify(out, null, 2));
const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
writeFileSync(
  new URL('scores.csv', dir),
  ['id;category;question;expected;answer;reviewer1_auto;reviewer2_human;comment']
    .concat(rows.map((r) => [r.id, r.category, r.q, r.expect, r.answer, r.auto, '', ''].map(esc).join(';')))
    .join('\n') + '\n',
);
const total = rows.reduce((a, r) => a + r.auto, 0);
console.log(`auto: ${total}/${rows.length * 2} (${((100 * total) / (rows.length * 2)).toFixed(1)}%)`);
