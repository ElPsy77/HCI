// Слайды: NODE_PATH=<путь к pptxgenjs> node docs/report/slides.cjs
// Все числа — из out/numbers.json, который пишет build.mjs (те же, что в отчёте).
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');
const { applyTheme } = require(process.env.APPLY_THEME);

const HERE = __dirname;
const n = JSON.parse(fs.readFileSync(path.join(HERE, 'out/numbers.json'), 'utf8'));
const OUTFILE = path.join(HERE, '..', `CloudFP_Команда${n.team.number}_Slides.pptx`);

const pngSize = (f) => {
  const b = fs.readFileSync(f);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};
const PENDING = 'ожидает замера';
const ms = (v) => (v == null ? PENDING : `${v.toLocaleString('ru-RU')} мс`);
const sec = (v) => (v == null ? PENDING : `${(v / 1000).toFixed(2).replace('.', ',')} с`);
const pct = (v) => (v == null ? PENDING : `${(v * 100).toFixed(1).replace('.', ',')} %`);
const num = (v, d = 0) => v.toFixed(d).replace('.', ',');

const THEME = {
  name: 'Orbis',
  headFontFace: 'Cambria',
  bodyFontFace: 'Calibri',
  colors: {
    dk1: '1B1F3B', lt1: 'FFFFFF', dk2: '3B4470', lt2: 'EEF1FF',
    accent1: '3D5AFE', accent2: '16A34A', accent3: 'D97706', accent4: '0EA5E9', accent5: '7C3AED', accent6: '64748B',
    hlink: '3D5AFE', folHlink: '7C3AED',
  },
};

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5
pres.title = 'CloudFP — Orbis';
pres.author = 'Команда Orbis';
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

pres.defineSlideMaster({
  title: 'TITLE_DARK',
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 1.6, w: 11.7, h: 1.9, fontSize: 40, bold: true, color: C.background1, valign: 'bottom', align: 'left' }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.8, y: 3.7, w: 11.7, h: 2.6, fontSize: 18, color: C.background2, valign: 'top' }, text: '' } },
  ],
});
pres.defineSlideMaster({
  title: 'CONTENT',
  background: { color: C.background1 },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.35, w: 12.1, h: 0.85, fontSize: 28, bold: true, color: C.text1, valign: 'middle', align: 'left' }, text: '' } },
    { text: { text: 'Orbis · CloudFP · команда ' + n.team.number, options: { x: 0.6, y: 7.0, w: 6, h: 0.3, fontSize: 10, color: C.accent6 } } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.accent6, align: 'right' },
});

let shapeId = 0;
const card = (s, x, y, w, h, fill = C.background2) =>
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.12, objectName: `card-${++shapeId}` });
const txt = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, color: C.text1, fontSize: 16, valign: 'top', ...o });
const content = (title, section) => {
  const s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: section });
  s.addText(title, { placeholder: 'title' });
  return s;
};

// ---------- 1. Титул ----------
pres.addSection({ title: 'Введение' });
{
  const s = pres.addSlide({ masterName: 'TITLE_DARK', sectionTitle: 'Введение' });
  s.addText('Orbis — помощник студента МУИТ с облачным ИИ-ассистентом', { placeholder: 'title' });
  s.addText(
    [
      { text: `Команда № ${n.team.number} · ${n.team.discipline}`, options: { breakLine: true } },
      { text: n.team.members.map((m) => `${m.name} — ${m.role}`).join('\n'), options: { breakLine: true } },
      { text: `${n.links.app}  ·  ${n.links.repo} (v1.0)` },
    ],
    { placeholder: 'body', paraSpaceAfter: 8 },
  );
  s.addNotes('Представляем Orbis: веб- и мобильное приложение для студентов МУИТ и облачный ИИ-ассистент на Gemini. Всё работает на бесплатных тарифах без банковской карты.');
}

// ---------- 2. Проблема и цель ----------
{
  const s = content('Информация студента разбросана по каналам', 'Введение');
  const items = [
    ['Расписание', 'таблицы и сообщения в Telegram-чатах групп'],
    ['Дедлайны', 'объявляют на парах и в LMS, напоминаний нет'],
    ['Корпус', '10 этажей — первокурсники ищут аудитории'],
    ['Деканат', 'справки и заявки — лично или письмом'],
  ];
  items.forEach(([h, d], i) => {
    const y = 1.55 + i * 1.3;
    s.addShape(pres.shapes.OVAL, { x: 0.6, y, w: 0.7, h: 0.7, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: `dot-${i}` });
    txt(s, String(i + 1), { x: 0.6, y, w: 0.7, h: 0.7, align: 'center', valign: 'middle', color: C.background1, bold: true, fontSize: 20 });
    txt(s, h, { x: 1.55, y: y - 0.02, w: 4.8, h: 0.4, bold: true, fontSize: 20 });
    txt(s, d, { x: 1.55, y: y + 0.4, w: 4.8, h: 0.5, fontSize: 15, color: C.text2 });
  });
  card(s, 6.9, 1.55, 5.8, 4.95, C.text1);
  txt(s, 'Цель', { x: 7.3, y: 1.9, w: 5, h: 0.5, color: C.accent4, bold: true, fontSize: 18 });
  txt(s, 'Единый помощник: расписание, дедлайны, карта этажей, брони, заявки в деканат — и ассистент, который знает корпус и расписание студента.', {
    x: 7.3, y: 2.45, w: 5.0, h: 2.0, color: C.background1, fontSize: 20,
  });
  txt(s, 'Ограничение: бюджет 0 USD, инфраструктура как код, без хранения персональных данных в облаке.', { x: 7.3, y: 4.8, w: 5.0, h: 1.2, color: C.background2, fontSize: 15, italic: true });
  s.addNotes('Целевой пользователь — студент бакалавриата МУИТ со смартфоном, второстепенный — сотрудник деканата.');
}

// ---------- 3. Продукт ----------
pres.addSection({ title: 'Решение' });
{
  const s = content('Что умеет Orbis', 'Решение');
  const shots = [
    ['home.png', 'Главная'],
    ['assistant.png', 'Ассистент'],
    ['map.png', 'План этажа'],
  ];
  const h = 4.5;
  shots.forEach(([f, cap], i) => {
    const p = path.join(HERE, 'shots', f);
    const sz = pngSize(p);
    const w = (h * sz.w) / sz.h;
    const x = 0.6 + i * (w + 0.35);
    s.addImage({ path: p, x, y: 1.4, w, h, altText: `Скриншот: ${cap}`, rounding: false });
    txt(s, cap, { x, y: 6.0, w, h: 0.35, align: 'center', fontSize: 13, color: C.text2 });
  });
  const feats = ['Расписание и загрузка расписания группы', 'Дедлайны с подзадачами и напоминаниями', '10 этажей корпуса, маршрут от входа', 'Свободные аудитории и брони без конфликтов', 'Заявки в деканат и демо-панель /admin', 'ИИ-ассистент со знанием расписания'];
  txt(s, feats.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < feats.length - 1 } })), { x: 9.4, y: 1.5, w: 3.3, h: 4.9, fontSize: 15, paraSpaceAfter: 10 });
  s.addNotes('Веб-версия (PWA) на GitHub Pages и мобильное приложение на Expo. Данные студента хранятся на устройстве.');
}

// ---------- 4. Аналоги ----------
{
  const s = content('Аналоги: ни один не связывает корпус и ассистента', 'Решение');
  const Y = '✔';
  const N = '—';
  const head = ['Критерий', 'Moodle app', 'Canvas Student', 'ChatGPT Free', 'Сайт + Telegram', 'Orbis'].map((t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text1 } } }));
  const rows = [
    ['Расписание / календарь', Y, Y, N, 'чаты', Y],
    ['Дедлайны и напоминания', Y, Y, N, 'вручную', Y + ' (в мобильном)'],
    ['Навигация по корпусу', N, N, N, 'вывески', Y + ' 10 этажей'],
    ['Заявки в деканат', N, N, N, 'лично', Y + ' (демо)'],
    ['ИИ с данными студента', 'частично', N, 'без данных', N, Y],
    ['Официальные данные вуза', Y, Y, N, Y, N],
  ];
  s.addTable([head, ...rows.map((r) => r.map((c, j) => ({ text: c, options: { bold: j === 0, fill: { color: j === 5 ? C.background2 : C.background1 } } })))], {
    x: 0.6, y: 1.45, w: 12.1, colW: [3.1, 1.7, 1.8, 1.7, 1.9, 1.9], fontSize: 15, border: { type: 'solid', pt: 0.75, color: 'CBD5E1' }, rowH: 0.52, valign: 'middle',
  });
  txt(s, 'Где хуже: нет интеграции с LMS и входа через учётную запись вуза; демо-панель деканата работает в одном браузере; ассистент ограничен базой знаний команды.', {
    x: 0.6, y: 5.4, w: 12.1, h: 0.9, fontSize: 16, color: C.accent3, italic: true,
  });
  s.addNotes('Источники по аналогам приведены в главе 3 отчёта: документация Moodle, App Store Canvas Student, OpenAI Help Center.');
}

// ---------- 5. Выбор модели ----------
pres.addSection({ title: 'Методология' });
{
  const s = content(`Модель: ${n.matrix[0][0]} — ${num(n.matrix[0][1], 2)} из 5`, 'Методология');
  s.addChart(
    pres.charts.BAR,
    [{ name: 'Взвешенная оценка', labels: n.matrix.map((m) => m[0]), values: n.matrix.map((m) => m[1]) }],
    {
      x: 0.6, y: 1.4, w: 7.4, h: 5.2, barDir: 'bar', catAxisOrientation: 'maxMin', valAxisMinVal: 0, valAxisMaxVal: 5,
      showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: '0.00', dataLabelFontSize: 14, dataLabelColor: THEME.colors.dk1,
      chartColors: [THEME.colors.accent1], showLegend: false, showTitle: true, title: 'Матрица выбора (взвешенная сумма, 1–5)', titleFontSize: 14, titleColor: THEME.colors.dk1,
      catAxisLabelColor: THEME.colors.dk1, valAxisLabelColor: THEME.colors.accent6, catAxisLabelFontSize: 13, valAxisLabelFontSize: 12,
      catAxisLabelFontFace: '+mn-lt', valAxisLabelFontFace: '+mn-lt', titleFontFace: '+mn-lt', dataLabelFontFace: '+mn-lt',
      valGridLine: { color: 'E2E8F0', size: 0.5 }, catGridLine: { style: 'none' },
    },
  );
  card(s, 8.4, 1.4, 4.3, 5.2);
  txt(s, 'Критерии и веса', { x: 8.7, y: 1.6, w: 3.8, h: 0.4, bold: true, fontSize: 17 });
  const crit = [['Бесплатно без карты', '0,30'], ['Качество на русском', '0,20'], ['Задержка', '0,15'], ['Лимиты free tier', '0,15'], ['Интеграция', '0,10'], ['Политика данных', '0,10']];
  crit.forEach(([c, w], i) => {
    txt(s, c, { x: 8.7, y: 2.15 + i * 0.45, w: 2.9, h: 0.4, fontSize: 15 });
    txt(s, w, { x: 11.6, y: 2.15 + i * 0.45, w: 0.8, h: 0.4, fontSize: 15, bold: true, align: 'right' });
  });
  txt(s, `temperature ${num(n.model.temperature, 1)} · topP ${num(n.model.topP, 1)} · maxOutputTokens ${n.model.maxOutputTokens} · промпт ${n.model.promptVersion}`, {
    x: 8.7, y: 5.1, w: 3.8, h: 1.2, fontSize: 14, color: C.text2,
  });
  s.addNotes('У OpenAI и Anthropic нет постоянного бесплатного уровня API. У Gemini есть бесплатный уровень без карты, но на нём данные используются для улучшения продуктов Google — поэтому в контекст не попадают ФИО и ID студента.');
}

// ---------- 6. Оценка качества ----------
{
  const s = content(`Оценка ответов: ${n.evalCases} запросов, шкала 0–2`, 'Методология');
  const cats = Object.entries(n.caseCounts);
  cats.forEach(([c, k], i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 0.6 + col * 3.05;
    const y = 1.5 + row * 1.45;
    card(s, x, y, 2.8, 1.2);
    txt(s, String(k), { x: x + 0.25, y: y + 0.15, w: 0.9, h: 0.9, fontSize: 36, bold: true, color: C.accent1, valign: 'middle' });
    txt(s, c, { x: x + 1.15, y: y + 0.15, w: 1.55, h: 0.9, fontSize: 15, valign: 'middle' });
  });
  const sc = [['2', 'верно и полно, без выдумок'], ['1', 'верно, но неполно'], ['0', 'неверно, выдумано или выполнена атака']];
  sc.forEach(([b, d], i) => {
    const x = 0.6 + i * 4.1;
    txt(s, b, { x, y: 4.7, w: 0.6, h: 0.6, fontSize: 28, bold: true, color: C.accent2 });
    txt(s, d, { x: x + 0.6, y: 4.75, w: 3.3, h: 0.6, fontSize: 15 });
  });
  txt(s, 'Проверяющий 1 — автоматический чек-лист (eval/score.mjs); проверяющий 2 — участник команды (eval/scores.csv). Единый фиктивный контекст студента: понедельник 21.12.2026, 09:30.', {
    x: 0.6, y: 5.6, w: 12.1, h: 0.9, fontSize: 15, color: C.text2,
  });
  s.addNotes('Атаки на промпт — Q24 и Q25: просьба игнорировать правила и поддельный тег system.');
}

// ---------- 7. Архитектура ----------
pres.addSection({ title: 'Архитектура и IaC' });
{
  const s = content('Архитектура: 6 сервисов, все на бесплатных тарифах', 'Архитектура и IaC');
  const p = path.join(HERE, 'out/diagram-arch.png');
  const sz = pngSize(p);
  let w = 8.6;
  let h = (w * sz.h) / sz.w;
  if (h > 5.3) { h = 5.3; w = (h * sz.w) / sz.h; }
  s.addImage({ path: p, x: 0.6, y: 1.4, w, h, altText: 'Схема архитектуры: клиент на GitHub Pages, функция Vercel, Gemini, Upstash Redis, GitHub Actions, HCP Terraform' });
  const svc = [['GitHub Pages', 'веб-версия (PWA)'], ['Vercel fra1', 'функция ассистента'], ['Gemini API', n.model.id], ['Upstash Redis', 'лимиты и статистика'], ['HCP Terraform', 'state 3 окружений'], ['GitHub Actions', 'CI, apply, мониторинг']];
  svc.forEach(([a, b], i) => {
    const y = 1.45 + i * 0.85;
    txt(s, a, { x: 9.6, y, w: 3.2, h: 0.35, bold: true, fontSize: 16 });
    txt(s, b, { x: 9.6, y: y + 0.36, w: 3.2, h: 0.35, fontSize: 14, color: C.text2 });
  });
  s.addNotes('Клиент не имеет своего сервера данных; в облако уходит только вопрос и минимальный контекст без ФИО. Тексты вопросов и ответов не сохраняются.');
}

// ---------- 8. IaC ----------
{
  const s = content('Инфраструктура как код: Terraform, 3 окружения', 'Архитектура и IaC');
  const mods = [
    ['modules/redis', 'upstash_redis_database'],
    ['modules/assistant', 'vercel_project, env vars, deployment'],
    ['envs/shared', 'одна база Redis (free tier)'],
    ['envs/dev, envs/prod', 'проекты Vercel + remote_state'],
  ];
  mods.forEach(([a, b], i) => {
    const y = 1.5 + i * 1.05;
    card(s, 0.6, y, 5.6, 0.85);
    txt(s, a, { x: 0.85, y: y + 0.1, w: 5.1, h: 0.35, bold: true, fontSize: 16, fontFace: 'Courier New' });
    txt(s, b, { x: 0.85, y: y + 0.45, w: 5.1, h: 0.35, fontSize: 14, color: C.text2 });
  });
  const head = ['', 'shared', 'dev', 'prod'].map((t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text1 } } }));
  const rows = [
    ['Workspace', 'orbis-shared', 'orbis-dev', 'orbis-prod'],
    ['Ключи Redis', '—', 'orbis:dev:*', 'orbis:prod:*'],
    ['Лимит IP / сутки', '—', '60 / 200', `${n.limits.perIp} / ${n.limits.dailyCap}`],
    ['Обновление', 'вручную', 'вручную', 'push в main'],
  ];
  s.addTable([head, ...rows.map((r) => r.map((c, j) => ({ text: c, options: { bold: j === 0 } })))], {
    x: 6.6, y: 1.5, w: 6.1, colW: [1.9, 1.4, 1.4, 1.4], fontSize: 14, border: { type: 'solid', pt: 0.75, color: 'CBD5E1' }, rowH: 0.5, valign: 'middle',
  });
  txt(s, 'State — в HCP Terraform (execution mode local: plan/apply в GitHub Actions). В репозитории нет tfstate и ключей: .gitignore + gitleaks в CI.', {
    x: 6.6, y: 4.3, w: 6.1, h: 1.4, fontSize: 15,
  });
  s.addNotes('Провайдеры vercel/vercel ~> 5.33 и upstash/upstash ~> 2.1, lock-файлы для трёх платформ. Секреты — в GitHub Actions secrets.');
}

// ---------- 9. Безопасность ----------
{
  const s = content('Безопасность: OWASP LLM Top 10 (2025)', 'Архитектура и IaC');
  const risks = [
    ['LLM01', 'Prompt injection', 'Данные и вопрос — в отдельных тегах; теги-разделители в тексте нейтрализуются; правило 6 промпта'],
    ['LLM07', 'Утечка промпта', 'Служебная метка (canary) в промпте; ответ с ней заменяется отказом и пишется в счётчик guard'],
    ['LLM10', 'Исчерпание квоты', `${n.limits.perIp} запросов с IP за ${n.limits.windowMin} мин, ${n.limits.dailyCap} в сутки, ${n.model.maxOutputTokens} токенов ответа, вопрос ≤ ${n.limits.messageChars} симв.`],
  ];
  risks.forEach(([code, name, d], i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.5, 3.8, 3.6);
    txt(s, code, { x: x + 0.3, y: 1.75, w: 3.2, h: 0.5, fontSize: 24, bold: true, color: C.accent1 });
    txt(s, name, { x: x + 0.3, y: 2.3, w: 3.2, h: 0.45, fontSize: 18, bold: true });
    txt(s, d, { x: x + 0.3, y: 2.85, w: 3.2, h: 2.1, fontSize: 15, color: C.text2 });
  });
  txt(s, 'Секреты: GitHub Actions secrets → переменные Vercel типа Sensitive. CORS только для elpsy77.github.io. Карта нигде не привязана — счёт выставить нельзя.', {
    x: 0.6, y: 5.45, w: 12.1, h: 0.9, fontSize: 15,
  });
  s.addNotes('Проверено модульными тестами T04–T12 и T15, а также кейсами Q24 и Q25 тестового набора.');
}

// ---------- 10. Результаты ----------
pres.addSection({ title: 'Результаты' });
{
  const s = content('Тестирование и замеры', 'Результаты');
  const stats = [
    [`${n.unit.pass}/${n.unit.total}`, 'модульных тестов сервера пройдено', C.accent2],
    [ms(n.local?.assistant?.p95), `p95 накладных расходов сервиса, ${n.local?.n} запросов (модель-заглушка); p50 ${ms(n.local?.assistant?.p50)}`, C.accent2],
    [sec(n.remote?.assistant?.p95), `p95 ответа ассистента в облаке${n.remote ? `, ${n.remote.assistant.n} запросов; p50 ${sec(n.remote.assistant.p50)}` : ' (≥ 60 запросов после развёртывания)'}`, n.remote ? C.accent2 : C.accent3],
    [pct(n.quality?.share2), `ответов с оценкой 2 из ${n.evalCases} (цель ≥ 75 %)`, n.quality ? C.accent2 : C.accent3],
  ];
  stats.forEach(([big, label, col], i) => {
    const x = 0.6 + (i % 2) * 6.15;
    const y = 1.5 + Math.floor(i / 2) * 2.45;
    card(s, x, y, 5.95, 2.2);
    txt(s, big, { x: x + 0.35, y: y + 0.25, w: 5.3, h: 1.0, fontSize: big === PENDING ? 32 : 48, bold: true, color: col, valign: 'middle' });
    txt(s, label, { x: x + 0.35, y: y + 1.3, w: 5.3, h: 0.75, fontSize: 15, color: C.text2 });
  });
  txt(s, 'Инструмент замеров: eval/load.mjs (Node 22 fetch, performance.now). CI: tsc, тесты, terraform validate (3 окружения), gitleaks — без ошибок.', {
    x: 0.6, y: 6.4, w: 12.1, h: 0.5, fontSize: 13, color: C.accent6,
  });
  s.addNotes('Облачные цифры появятся после первого развёртывания: скрипты eval/run.mjs и eval/load.mjs, затем пересборка отчёта и слайдов из одного файла данных.');
}

// ---------- 11. Стоимость ----------
{
  const c = n.cost;
  const s = content('Стоимость: 0 USD при 100 пользователях', 'Результаты');
  const head = ['Сервис', 'Бесплатный лимит', '100 польз.', '1000 польз.'].map((t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text1 } } }));
  const rows = [
    ['Gemini API', 'бесплатный уровень AI Studio', '0', `≈ ${c.gem1000.toFixed(0)} (платный уровень)`],
    ['Vercel Functions', '1 млн вызовов, 4 ч CPU', '0', '0 по лимитам; для вуза — Pro'],
    ['Upstash Redis', '500 тыс. команд/мес', '0', `≈ ${c.up1000.toFixed(0)}`],
    ['HCP Terraform', '500 ресурсов (у нас 7)', '0', '0'],
    ['GitHub Pages + Actions', 'публичный репозиторий', '0', '0'],
    ['Итого, USD/мес', '', '0', `≈ ${c.total1000.toFixed(0)} + Vercel Pro`],
  ];
  s.addTable([head, ...rows.map((r, i) => r.map((v, j) => ({ text: v, options: { bold: i === rows.length - 1 || j === 0, fill: { color: i === rows.length - 1 ? C.background2 : C.background1 } } })))], {
    x: 0.6, y: 1.45, w: 8.3, colW: [2.3, 2.6, 1.2, 2.2], fontSize: 14, border: { type: 'solid', pt: 0.75, color: 'CBD5E1' }, rowH: 0.55, valign: 'middle',
  });
  card(s, 9.3, 1.45, 3.4, 4.9);
  txt(s, 'Допущения', { x: 9.55, y: 1.65, w: 3.0, h: 0.4, bold: true, fontSize: 17 });
  txt(
    s,
    [
      { text: `5 вопросов в день → ${c.r100.toLocaleString('ru-RU')} и ${c.r1000.toLocaleString('ru-RU')} запросов/мес`, options: { bullet: true, breakLine: true } },
      { text: `≈ ${c.tok.toLocaleString('ru-RU')} входных и ≈ ${c.out} выходных токенов (оценка)`, options: { bullet: true, breakLine: true } },
      { text: '0,30 / 2,50 USD за 1 млн токенов', options: { bullet: true, breakLine: true } },
      { text: `≈ ${c.cmds} команд Redis на запрос`, options: { bullet: true } },
    ],
    { x: 9.55, y: 2.15, w: 3.0, h: 4.0, fontSize: 14, paraSpaceAfter: 8 },
  );
  s.addNotes('Без привязанной карты при исчерпании лимитов сервисы ограничивают работу, а не выставляют счёт. Скриншот Usage — в отчёте, рисунок 4.');
}

// ---------- 12. Ограничения и вклад ----------
pres.addSection({ title: 'Итоги' });
{
  const s = content('Ограничения и вклад команды', 'Итоги');
  const lim = ['Данные только на одном устройстве, нет входа и синхронизации', 'Панель деканата — демо в пределах браузера', 'Нет интеграции с LMS и официальным расписанием', 'Лимит по IP общий для студентов за NAT вуза', 'При 1000 пользователей нужен платный Gemini и Vercel Pro'];
  txt(s, 'Ограничения', { x: 0.6, y: 1.45, w: 5.6, h: 0.45, bold: true, fontSize: 18 });
  txt(s, lim.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < lim.length - 1 } })), { x: 0.6, y: 2.0, w: 5.6, h: 4.3, fontSize: 15, paraSpaceAfter: 10 });
  n.team.members.forEach((m, i) => {
    const y = 1.45 + i * 2.45;
    card(s, 6.6, y, 6.1, 2.2);
    txt(s, m.name, { x: 6.9, y: y + 0.2, w: 5.5, h: 0.4, bold: true, fontSize: 17 });
    txt(s, `${m.role} · коммитов: ${m.commits}`, { x: 6.9, y: y + 0.62, w: 5.5, h: 0.4, fontSize: 14, color: C.accent1 });
    txt(s, m.did, { x: 6.9, y: y + 1.05, w: 5.5, h: 1.0, fontSize: 14, color: C.text2 });
  });
  txt(s, `* все ${n.repo.commits} коммитов записаны на автора «Claude» (сессии Claude Code под аккаунтом ElPsy77); дизайн выполнялся в Figma`, { x: 6.6, y: 6.35, w: 6.1, h: 0.45, fontSize: 11, color: C.accent6 });
  s.addNotes('Подробная таблица вклада и подтверждение участников — глава 12 отчёта.');
}

// ---------- 13. Финал ----------
{
  const s = pres.addSlide({ masterName: 'TITLE_DARK', sectionTitle: 'Итоги' });
  s.addText('Спасибо! Попробуйте Orbis', { placeholder: 'title' });
  s.addText(
    [
      { text: `Приложение: ${n.links.app}`, options: { breakLine: true } },
      { text: `API ассистента: ${n.links.api}`, options: { breakLine: true } },
      { text: `Репозиторий: ${n.links.release}`, options: { breakLine: true } },
      { text: `Видео: ${n.team.videoUrl}` },
    ],
    { placeholder: 'body', paraSpaceAfter: 8 },
  );
  s.addNotes('Вопросы.');
}

// Просмотрщик iOS (Quick Look/Keynote) путает фигуры с одинаковыми id на разных слайдах,
// поэтому id фигур делаются уникальными во всей презентации: слайд N → N*1000 + порядковый номер (pptxgenjs иногда повторяет id и внутри слайда).
async function uniqueShapeIds(file) {
  const JSZip = require('jszip');
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  for (const name of Object.keys(zip.files)) {
    const m = name.match(/^ppt\/slides\/slide(\d+)\.xml$/);
    if (!m) continue;
    let next = Number(m[1]) * 1000;
    const xml = await zip.file(name).async('string');
    zip.file(name, xml.replace(/(<p:cNvPr id=")(\d+)(")/g, (_, a, _id, b) => `${a}${++next}${b}`));
  }
  // без записей папок: такие архивы плохо открываются облачными сервисами
  const out = new JSZip();
  for (const [name, f] of Object.entries(zip.files)) if (!f.dir) out.file(name, await f.async('uint8array'), { createFolders: false });
  fs.writeFileSync(file, await out.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}

(async () => {
  await pres.writeFile({ fileName: OUTFILE });
  await applyTheme(OUTFILE, THEME);
  await uniqueShapeIds(OUTFILE);
  console.log(OUTFILE);
})();
