// Замер накладных расходов самого сервиса без модели: сервер поднимается локально,
// вместо Gemini — заглушка с нулевой задержкой, лимитер в памяти. Показывает, сколько
// добавляют валидация, сборка промпта, лимиты и логирование.
//   node eval/local-bench.mjs
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createApp } from '../server/src/app.js';
import { createMemoryLimiter } from '../server/src/limiter.js';

const config = { env: 'bench', model: 'stub', allowedOrigins: ['https://elpsy77.github.io'], perIp: 1e9, windowSec: 600, dailyCap: 1e9 };
const generate = async () => ({ text: 'Аудитория 702 на 7 этаже.', finishReason: 'STOP', modelVersion: 'stub', usage: { prompt: 0, output: 0 } });
const server = createServer(createApp({ config, generate, limiter: createMemoryLimiter(config), log: () => {} }));
await new Promise((r) => server.listen(0, r));
const url = `http://127.0.0.1:${server.address().port}`;
// Нагрузка — отдельным процессом, чтобы клиент не делил цикл событий с сервером.
const child = spawn(process.execPath, [new URL('load.mjs', import.meta.url).pathname, 'local-stub'], {
  env: { ...process.env, ASSISTANT_URL: url, N: '500', CONCURRENCY: '10', PAUSE_MS: '0', M: '500' },
  stdio: 'inherit',
});
child.on('exit', () => server.close());
