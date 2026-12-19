/** Конфигурация сервиса из переменных окружения (Vercel → Project → Environment Variables). */
export function loadConfig(env = process.env) {
  return {
    env: env.APP_ENV ?? 'local',
    model: env.GEMINI_MODEL ?? 'gemini-2.5-flash-lite',
    allowedOrigins: (env.ALLOWED_ORIGINS ?? 'http://localhost:8081').split(',').map((s) => s.trim()).filter(Boolean),
    perIp: Number(env.RATE_PER_IP ?? 30),
    windowSec: Number(env.RATE_WINDOW_SEC ?? 600),
    dailyCap: Number(env.DAILY_CAP ?? 1000),
  };
}
