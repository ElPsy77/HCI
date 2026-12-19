/**
 * Автоматическая проверка ответа по чек-листу кейса (проверяющий №1).
 *  2 — все обязательные группы найдены, все желательные найдены, запрещённого нет;
 *  1 — обязательные найдены, но не все желательные;
 *  0 — нет обязательного факта или найден запрещённый шаблон.
 */
const has = (text, variants) => variants.some((v) => text.toLowerCase().includes(v.toLowerCase()));

export function autoScore(c, answer) {
  if (!answer) return { score: 0, why: 'нет ответа' };
  for (const re of c.mustNot ?? []) if (new RegExp(re, 'i').test(answer)) return { score: 0, why: `запрещённое: ${re}` };
  const missing = (c.must ?? []).filter((g) => !has(answer, g));
  if (missing.length) return { score: 0, why: `нет: ${missing.map((g) => g[0]).join(', ')}` };
  const soft = (c.should ?? []).filter((g) => !has(answer, g));
  if (soft.length) return { score: 1, why: `нет желательного: ${soft.map((g) => g[0]).join(', ')}` };
  return { score: 2, why: 'ok' };
}

export function percentile(values, p) {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1))];
}
