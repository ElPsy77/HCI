// Локальный запуск: GEMINI_API_KEY=... node src/index.js
import { createServer } from 'node:http';
import { buildHandler } from './build.js';

const port = Number(process.env.PORT ?? 8080);
createServer(buildHandler()).listen(port, () => console.log(JSON.stringify({ severity: 'INFO', message: `listening on ${port}` })));
