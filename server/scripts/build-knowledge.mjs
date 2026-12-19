// Собирает базу знаний ассистента из данных приложения (src/data/floors.ts),
// чтобы номера аудиторий у ассистента и на картах приложения совпадали.
// Запуск: node --experimental-strip-types server/scripts/build-knowledge.mjs
import { writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const { mainFloors } = await import(join(here, '../../src/data/floors.ts'));
const facts = readFileSync(join(here, '../knowledge/facts.md'), 'utf8');

const floors = mainFloors
  .map((f) => {
    const rooms = f.rooms.filter((r) => r.id).map((r) => r.id);
    const places = f.rooms.filter((r) => r.label).map((r) => r.label);
    const parts = [];
    if (rooms.length) parts.push(`аудитории ${rooms.join(', ')}`);
    if (places.length) parts.push(places.join(', '));
    if (f.note) parts.push(f.note);
    return `- ${f.n} этаж: ${parts.join('; ') || 'нет данных'}`;
  })
  .join('\n');

const out = `${facts.trim()}\n\n## Этажи главного корпуса (по планам в приложении)\n${floors}\n`;
writeFileSync(join(here, '../src/knowledge.generated.js'), `// Сгенерировано scripts/build-knowledge.mjs — не редактировать вручную.\nexport const KNOWLEDGE = ${JSON.stringify(out)};\n`);
console.log(`knowledge: ${out.length} chars`);
