import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { createGemini } from './gemini.js';
import { createMemoryLimiter, createRedisLimiter } from './limiter.js';

/** Собирает обработчик запросов из переменных окружения. Общий для Vercel и локального сервера. */
export function buildHandler(env = process.env) {
  const config = loadConfig(env);
  const limiter =
    env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
      ? createRedisLimiter({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN, env: config.env, perIp: config.perIp, windowSec: config.windowSec, dailyCap: config.dailyCap })
      : createMemoryLimiter(config);
  const generate = env.GEMINI_API_KEY
    ? createGemini({ apiKey: env.GEMINI_API_KEY, model: config.model, thinkingBudget: env.GEMINI_THINKING_BUDGET })
    : async () => {
        throw Object.assign(new Error('GEMINI_API_KEY is not set'), { status: 500 });
      };
  return createApp({ config, generate, limiter });
}
