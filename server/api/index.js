// Функция Vercel. Все пути (/healthz, /api/assistant, /api/stats) переписываются сюда в vercel.json.
import { buildHandler } from '../src/build.js';

const handler = buildHandler();

export default function orbis(req, res) {
  return handler(req, res);
}
