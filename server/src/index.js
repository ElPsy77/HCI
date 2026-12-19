import { createServer } from 'node:http';
import { createApp } from './app.js';
import { createGemini } from './gemini.js';
import { createFirestoreLimiter, createMemoryLimiter } from './limiter.js';

const env = process.env;
const config = {
  env: env.APP_ENV ?? 'local',
  model: env.GEMINI_MODEL ?? 'gemini-2.5-flash-lite',
  allowedOrigins: (env.ALLOWED_ORIGINS ?? 'http://localhost:8081').split(',').map((s) => s.trim()).filter(Boolean),
  perIp: Number(env.RATE_PER_IP ?? 30),
  windowSec: Number(env.RATE_WINDOW_SEC ?? 600),
  dailyCap: Number(env.DAILY_CAP ?? 1000),
};

if (!env.GEMINI_API_KEY) {
  console.error(JSON.stringify({ severity: 'CRITICAL', message: 'GEMINI_API_KEY is not set' }));
  process.exit(1);
}

let limiter;
if (env.USE_FIRESTORE === 'true') {
  const { Firestore, FieldValue } = await import('@google-cloud/firestore');
  const firestore = new Firestore({ databaseId: env.FIRESTORE_DATABASE || '(default)', ignoreUndefinedProperties: true });
  limiter = createFirestoreLimiter({ firestore, FieldValue, env: config.env, perIp: config.perIp, windowSec: config.windowSec, dailyCap: config.dailyCap });
} else {
  limiter = createMemoryLimiter(config);
}

const generate = createGemini({ apiKey: env.GEMINI_API_KEY, model: config.model, thinkingBudget: env.GEMINI_THINKING_BUDGET });
const server = createServer(createApp({ config, generate, limiter }));
const port = Number(env.PORT ?? 8080);
server.listen(port, () => console.log(JSON.stringify({ severity: 'INFO', message: `listening on ${port}`, env: config.env, model: config.model, limiter: limiter.kind })));

// Cloud Run шлёт SIGTERM перед остановкой инстанса.
process.on('SIGTERM', () => server.close(() => process.exit(0)));
