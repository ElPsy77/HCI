// Слайды: NODE_PATH=<путь к pptxgenjs> APPLY_THEME=<apply_theme.js> [SLIDES_LANG=en] node docs/report/slides.cjs
// Все числа — из out/numbers.json, который пишет build.mjs (те же, что в отчёте).
// Русская версия → docs/CloudFP_Команда<N>_Slides.pptx, английская → docs/CloudFP_Orbis_Slides_EN.pptx.
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');
const { applyTheme } = require(process.env.APPLY_THEME);

const HERE = __dirname;
const EN = process.env.SLIDES_LANG === 'en';
const n = JSON.parse(fs.readFileSync(path.join(HERE, 'out/numbers.json'), 'utf8'));
const data = JSON.parse(fs.readFileSync(path.join(HERE, 'data.json'), 'utf8'));
const team = EN ? { ...data.en.team, members: data.en.team.members.map((m) => ({ ...m, commits: String(m.commits).replace('{all}', n.repo.commits) })) } : n.team;
const videoUrl = EN ? data.en.team.videoUrl : n.team.videoUrl;
const VIDEO = path.join(HERE, '..', EN ? 'demo_en.mp4' : 'demo.mp4');
const POSTER = path.join(HERE, 'out', EN ? 'poster-demo-en.png' : 'poster-demo.png');
const OUTFILE = path.join(HERE, '..', EN ? 'CloudFP_Orbis_Slides_EN.pptx' : `CloudFP_Команда${n.team.number}_Slides.pptx`);

const T = (ru, en) => (EN ? en : ru);
// Заметки докладчика — текст речи из speech.cjs (тот же, что в документе с речью).
const SPEECH = require('./speech.cjs');
const note = (s) => {
  const sp = SPEECH[s._slideNum - 1];
  const tip = sp.tip ? `\n\n${T('Подсказка', 'Tip')}: ${EN ? sp.tip[1] : sp.tip[0]}` : '';
  s.addNotes(`${T('Говорит', 'Speaker')}: ${EN ? sp.who[1] : sp.who[0]} · ~${sp.sec} ${T('с', 's')}\n\n${EN ? sp.en : sp.ru}${tip}`);
};
const pngSize = (f) => {
  const b = fs.readFileSync(f);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};
const num = (v, d = 0) => (EN ? v.toFixed(d) : v.toFixed(d).replace('.', ','));
const ms = (v) => `${v.toLocaleString(EN ? 'en-US' : 'ru-RU')} ${T('мс', 'ms')}`;
const int = (v) => v.toLocaleString(EN ? 'en-US' : 'ru-RU');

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
pres.author = T('Команда Orbis', 'Orbis team');
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

pres.defineSlideMaster({
  title: 'TITLE_DARK',
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 1.4, w: 11.7, h: 1.9, fontSize: 40, bold: true, color: C.background1, valign: 'bottom', align: 'left' }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.8, y: 3.5, w: 11.7, h: 3.2, fontSize: 18, color: C.background2, valign: 'top' }, text: '' } },
  ],
});
pres.defineSlideMaster({
  title: 'CONTENT',
  background: { color: C.background1 },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.35, w: 12.1, h: 0.85, fontSize: 28, bold: true, color: C.text1, valign: 'middle', align: 'left' }, text: '' } },
    { text: { text: 'Orbis · CloudFP' + (n.team.number === 'N' ? '' : T(' · команда ', ' · team ') + n.team.number), options: { x: 0.6, y: 7.0, w: 6, h: 0.3, fontSize: 10, color: C.accent6 } } },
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
const imgH = (s, file, x, y, h, alt, border = true) => {
  const sz = pngSize(file);
  const w = (h * sz.w) / sz.h;
  s.addImage({ path: file, x, y, w, h, altText: alt });
  if (border) s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { type: 'none' }, line: { color: 'CBD5E1', width: 0.75 }, objectName: `frame-${++shapeId}` });
  return w;
};
const head = (cols) => cols.map((t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text1 } } }));

const SEC = {
  intro: T('Введение', 'Introduction'),
  path: T('От макета к MVP', 'From mock-up to MVP'),
  method: T('Аналоги и методология', 'Alternatives and method'),
  arch: T('Архитектура и IaC', 'Architecture and IaC'),
  res: T('Результаты', 'Results'),
  end: T('Итоги', 'Summary'),
};

// ---------- 1. Титул ----------
pres.addSection({ title: SEC.intro });
{
  const s = pres.addSlide({ masterName: 'TITLE_DARK', sectionTitle: SEC.intro });
  s.addText(T('Orbis — помощник студента МУИТ с облачным ИИ-ассистентом', 'Orbis — an IITU student assistant with a cloud AI assistant'), { placeholder: 'title' });
  s.addText(
    [
      { text: T('Финальный проект CloudFP', 'CloudFP final project') + ` · ${team.discipline}` + (n.team.number === 'N' ? '' : T(' · команда № ', ' · team ') + n.team.number), options: { breakLine: true } },
      { text: team.members.map((m) => `${m.name} — ${m.role}`).join('\n'), options: { breakLine: true } },
      { text: `${T('Группа', 'Group')} ${team.group} · ${T('Преподаватель', 'Instructor')}: ${team.teacher}`, options: { breakLine: true } },
      { text: `${n.links.app}  ·  ${n.links.repo} (v1.0)` },
    ],
    { placeholder: 'body', paraSpaceAfter: 8 },
  );
  note(s, T(
    'Представляем Orbis: веб- и мобильное приложение для студентов МУИТ и облачный ИИ-ассистент на Gemini. Покажем путь от макета в Figma до работающего MVP. Всё работает на бесплатных тарифах без банковской карты.',
    'We present Orbis: a web and mobile app for IITU students with a cloud AI assistant based on Gemini. We will show the path from the Figma mock-up to a working MVP. Everything runs on free tiers with no bank card.',
  ));
}

// ---------- 2. Проблема и цель ----------
{
  const s = content(T('Информация студента разбросана по каналам', 'Student information is scattered across channels'), SEC.intro);
  const items = T(
    [['Расписание', 'таблицы и сообщения в Telegram-чатах групп'], ['Дедлайны', 'объявляют на парах и в LMS, напоминаний нет'], ['Корпус', '10 этажей — первокурсники ищут аудитории'], ['Деканат', 'справки и заявки — лично или письмом']],
    [['Timetable', 'spreadsheets and messages in group Telegram chats'], ['Deadlines', 'announced in class and in the LMS, no reminders'], ['Building', '10 floors — first-year students search for rooms'], ['Dean’s office', 'certificates and requests — in person or by e-mail']],
  );
  items.forEach(([h, d], i) => {
    const y = 1.55 + i * 1.3;
    s.addShape(pres.shapes.OVAL, { x: 0.6, y, w: 0.7, h: 0.7, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: `dot-${i}` });
    txt(s, String(i + 1), { x: 0.6, y, w: 0.7, h: 0.7, align: 'center', valign: 'middle', color: C.background1, bold: true, fontSize: 20 });
    txt(s, h, { x: 1.55, y: y - 0.02, w: 4.8, h: 0.4, bold: true, fontSize: 20 });
    txt(s, d, { x: 1.55, y: y + 0.4, w: 4.8, h: 0.5, fontSize: 15, color: C.text2 });
  });
  card(s, 6.9, 1.55, 5.8, 4.95, C.text1);
  txt(s, T('Цель', 'Goal'), { x: 7.3, y: 1.9, w: 5, h: 0.5, color: C.accent4, bold: true, fontSize: 18 });
  txt(s, T(
    'Единый помощник: расписание, дедлайны, карта этажей, брони, заявки в деканат — и ассистент, который знает корпус и расписание студента.',
    'One assistant: timetable, deadlines, floor plans, bookings, dean’s office requests — and an AI assistant that knows the building and the student’s timetable.',
  ), { x: 7.3, y: 2.45, w: 5.0, h: 2.2, color: C.background1, fontSize: 20 });
  txt(s, T('Ограничение: бюджет 0 USD, инфраструктура как код, без хранения персональных данных в облаке.', 'Constraints: 0 USD budget, infrastructure as code, no personal data stored in the cloud.'), { x: 7.3, y: 4.8, w: 5.0, h: 1.2, color: C.background2, fontSize: 15, italic: true });
  note(s, T('Целевой пользователь — студент бакалавриата МУИТ со смартфоном, второстепенный — сотрудник деканата.', 'The target user is an IITU undergraduate with a smartphone; the secondary user is a dean’s office employee.'));
}

// ---------- 3. Дизайн в Figma ----------
pres.addSection({ title: SEC.path });
{
  const s = content(T('Шаг 1. Дизайн в Figma', 'Step 1. Design in Figma'), SEC.path);
  const fig = (f) => path.join(HERE, 'figma', f);
  let x = 0.6;
  x += imgH(s, fig('kit.png'), x, 1.45, 4.6, T('Макет Figma: дизайн-система Orbis', 'Figma mock-up: Orbis design system')) + 0.3;
  x += imgH(s, fig('home.png'), x, 1.45, 4.6, T('Макет Figma: главная', 'Figma mock-up: home')) + 0.3;
  imgH(s, fig('map.png'), x, 1.45, 4.6, T('Макет Figma: карта', 'Figma mock-up: map'));
  const stats = [
    ['52', T('экрана приложения', 'app screens')],
    ['52', T('экрана версии для слабовидящих', 'screens of the low-vision version')],
    ['1', T('дизайн-система: цвета, шрифт, компоненты', 'design system: colours, type, components')],
  ];
  stats.forEach(([big, label], i) => {
    const y = 1.45 + i * 1.25;
    card(s, 9.55, y, 3.15, 1.05);
    txt(s, big, { x: 9.75, y: y + 0.12, w: 0.95, h: 0.8, fontSize: 30, bold: true, color: C.accent1, valign: 'middle' });
    txt(s, label, { x: 10.7, y: y + 0.12, w: 1.9, h: 0.8, fontSize: 13, valign: 'middle' });
  });
  txt(s, T(
    'Макеты и схемы этажей — Куспан Асылбек. Палитра #3B5CEB, шрифт Inter, сетка 8 pt, зона нажатия ≥ 44 pt.',
    'Mock-ups and floor plans by Kuspan Asylbek. Palette #3B5CEB, Inter typeface, 8 pt grid, tap targets ≥ 44 pt.',
  ), { x: 0.6, y: 6.25, w: 12.1, h: 0.55, fontSize: 15, color: C.text2 });
  note(s, T(
    'Работа началась с макета в Figma: 52 экрана основного сценария, отдельная версия для слабовидящих с высоким контрастом и крупным шрифтом, и UI kit — общие цвета, типографика и компоненты.',
    'The work started with a Figma mock-up: 52 screens of the main flow, a separate high-contrast, large-type version for low-vision users, and a UI kit with shared colours, typography and components.',
  ));
}

// ---------- 4–5. Макет → реализация ----------
const pairs = [
  ['home', T('Главная', 'Home')],
  ['schedule', T('Расписание', 'Timetable')],
  ['tasks', T('Дедлайны', 'Deadlines')],
  ['map', T('Карта этажа', 'Floor plan')],
  ['free', T('Свободные аудитории', 'Free rooms')],
  ['request', T('Заявка в деканат', 'Dean’s office request')],
];
[pairs.slice(0, 3), pairs.slice(3)].forEach((group, gi) => {
  const s = content(T(`Шаг 2. От макета к реализации (${gi + 1}/2)`, `Step 2. From mock-up to implementation (${gi + 1}/2)`), SEC.path);
  // три пары по ширине 12,1": H·(ширина макета + ширина скриншота)·3 + промежутки
  const ar = (f) => { const z = pngSize(f); return z.w / z.h; };
  const H = (12.1 - 3 * 0.3 - 2 * 0.32) / group.reduce((a, [k]) => a + ar(path.join(HERE, 'figma', `${k}.png`)) + ar(path.join(HERE, 'shots', `${k}.png`)), 0);
  let x = 0.6;
  group.forEach(([k, label]) => {
    const x0 = x;
    txt(s, 'Figma', { x, y: 1.4, w: 1.7, h: 0.3, fontSize: 12, bold: true, color: C.accent6 });
    const w1 = imgH(s, path.join(HERE, 'figma', `${k}.png`), x, 1.75, H, `Figma: ${label}`);
    s.addShape(pres.shapes.RIGHT_ARROW, { x: x + w1 + 0.04, y: 1.75 + H / 2 - 0.13, w: 0.22, h: 0.26, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: `arrow-${++shapeId}` });
    x += w1 + 0.3;
    txt(s, 'MVP', { x, y: 1.4, w: 1.7, h: 0.3, fontSize: 12, bold: true, color: C.accent1 });
    const w2 = imgH(s, path.join(HERE, 'shots', `${k}.png`), x, 1.75, H, `${T('Веб-версия', 'Web version')}: ${label}`);
    x += w2;
    txt(s, label, { x: x0, y: 1.85 + H, w: x - x0, h: 0.35, fontSize: 15, bold: true, align: 'center' });
    x += 0.32;
  });
  txt(s, gi === 0
    ? T('Экраны перенесены в Expo + React Native + TypeScript: один код для веба (PWA на GitHub Pages) и телефона. Данные — реальные: свои пары, задачи с напоминаниями, загрузка расписания группы.',
      'Screens were rebuilt in Expo + React Native + TypeScript: one codebase for the web (PWA on GitHub Pages) and the phone. The data is real: your own classes, tasks with reminders, loading the group timetable.')
    : T('Добавили то, чего не было в макете: реальные планы 10 этажей корпуса, проверку конфликтов броней, демо-панель деканата и экран ИИ-ассистента.',
      'We added what the mock-up did not have: real plans of the 10 floors of the building, booking conflict checks, a demo dean’s office panel and the AI assistant screen.'),
  { x: 0.6, y: 6.1, w: 12.1, h: 0.75, fontSize: 14, color: C.text2 });
  note(s, T('Слева в каждой паре — макет Figma, справа — тот же экран в живой веб-версии ' + n.links.app, 'In each pair the Figma mock-up is on the left and the same screen in the live web version on the right: ' + n.links.app));
});

// ---------- 6. Итерации ----------
{
  const s = content(T('Шаг 3. Путь до MVP: 7 итераций', 'Step 3. The path to the MVP: 7 iterations'), SEC.path);
  const steps = T(
    [['Figma → Expo', 'экраны в React Native'], ['Веб и PWA', 'GitHub Pages, установка с Safari'], ['Карта', 'OSM и планы 10 этажей'], ['MVP без сервера', 'хранилище, напоминания, брони'], ['Адаптив', 'телефон, планшет, десктоп'], ['Деканат', 'демо-панель /admin'], ['ИИ и IaC', 'Gemini, Vercel, Terraform, мониторинг']],
    [['Figma → Expo', 'screens in React Native'], ['Web and PWA', 'GitHub Pages, install from Safari'], ['Map', 'OSM and plans of 10 floors'], ['Serverless MVP', 'storage, reminders, bookings'], ['Responsive', 'phone, tablet, desktop'], ['Dean’s office', 'demo panel /admin'], ['AI and IaC', 'Gemini, Vercel, Terraform, monitoring']],
  );
  const w = 1.66;
  steps.forEach(([h, d], i) => {
    const x = 0.6 + i * (w + 0.08);
    s.addShape(pres.shapes.CHEVRON, { x, y: 1.7, w, h: 0.9, fill: { color: i === 6 ? C.accent2 : C.accent1 }, line: { color: C.background1 }, objectName: `chev-${i}` });
    txt(s, String(i + 1), { x, y: 1.7, w, h: 0.9, align: 'center', valign: 'middle', fontSize: 24, bold: true, color: C.background1 });
    txt(s, h, { x, y: 2.8, w: w - 0.05, h: 0.6, fontSize: 15, bold: true });
    txt(s, d, { x, y: 3.4, w: w - 0.05, h: 1.0, fontSize: 13, color: C.text2 });
  });
  card(s, 0.6, 4.75, 12.1, 1.55);
  txt(s, T(
    `Каждая итерация заканчивалась работающей версией по ссылке ${n.links.app}. Перед публикацией — CI: проверка типов, ${n.unit.total} модульных тестов сервера, terraform validate для 3 окружений, gitleaks.`,
    `Every iteration ended with a working version at ${n.links.app}. Before publishing, CI runs: type checks, ${n.unit.total} server unit tests, terraform validate for 3 environments, gitleaks.`,
  ), { x: 0.9, y: 4.95, w: 11.5, h: 1.2, fontSize: 16 });
  note(s, T('Итерации совпадают с главой 4 отчёта «Процесс разработки».', 'The iterations match the “Development process” part of Chapter 4 of the report.'));
}

// ---------- 7. Видео ----------
{
  const s = content(T('Демо: живая веб-версия (79 с)', 'Demo: the live web version (79 s)'), SEC.path);
  const cover = `data:image/png;base64,${fs.readFileSync(POSTER).toString('base64')}`;
  s.addMedia({ type: 'video', path: VIDEO, x: 0.6, y: 1.4, w: 8.9, h: 5.0, cover });
  card(s, 9.8, 1.4, 2.9, 5.0);
  txt(s, T('В видео', 'In the video'), { x: 10.05, y: 1.6, w: 2.5, h: 0.4, bold: true, fontSize: 17 });
  const items = T(
    ['макеты Figma', 'профиль без регистрации', 'расписание и дедлайны', 'планы этажей и брони', 'заявка в деканат', 'экран ассистента', 'панель деканата и мониторинг ИИ'],
    ['Figma mock-ups', 'profile without sign-up', 'timetable and deadlines', 'floor plans and bookings', 'dean’s office request', 'assistant screen', 'dean’s panel and AI monitoring'],
  );
  txt(s, items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1 } })), { x: 10.05, y: 2.1, w: 2.5, h: 3.3, fontSize: 13, paraSpaceAfter: 6 });
  txt(s, videoUrl.replace('https://', ''), { x: 10.05, y: 5.45, w: 2.5, h: 0.8, fontSize: 10, color: C.accent1 });
  note(s, T('Видео встроено в слайд; резервная ссылка — на титульном листе отчёта.', 'The video is embedded in the slide; the backup link is on the report title page.'));
}

// ---------- 8. Аналоги ----------
pres.addSection({ title: SEC.method });
{
  const s = content(T('Аналоги: ни один не связывает корпус и ассистента', 'Alternatives: none links the building and an assistant'), SEC.method);
  const Y = '✔';
  const N = '—';
  const rows = T(
    [['Расписание / календарь', Y, Y, N, 'чаты', Y], ['Дедлайны и напоминания', Y, Y, N, 'вручную', Y + ' (в мобильном)'], ['Навигация по корпусу', N, N, N, 'вывески', Y + ' 10 этажей'], ['Заявки в деканат', N, N, N, 'лично', Y + ' (демо)'], ['ИИ с данными студента', 'частично', N, 'без данных', N, Y], ['Официальные данные вуза', Y, Y, N, Y, N]],
    [['Timetable / calendar', Y, Y, N, 'chats', Y], ['Deadlines and reminders', Y, Y, N, 'manual', Y + ' (mobile)'], ['Building navigation', N, N, N, 'signs', Y + ' 10 floors'], ['Dean’s office requests', N, N, N, 'in person', Y + ' (demo)'], ['AI with student data', 'partly', N, 'no data', N, Y], ['Official university data', Y, Y, N, Y, N]],
  );
  s.addTable([head([T('Критерий', 'Criterion'), 'Moodle app', 'Canvas Student', 'ChatGPT Free', T('Сайт + Telegram', 'Website + Telegram'), 'Orbis']), ...rows.map((r) => r.map((c, j) => ({ text: c, options: { bold: j === 0, fill: { color: j === 5 ? C.background2 : C.background1 } } })))], {
    x: 0.6, y: 1.45, w: 12.1, colW: [3.1, 1.7, 1.8, 1.7, 1.9, 1.9], fontSize: 15, border: { type: 'solid', pt: 0.75, color: 'CBD5E1' }, rowH: 0.52, valign: 'middle',
  });
  txt(s, T(
    'Где хуже: нет интеграции с LMS и входа через учётную запись вуза; демо-панель деканата работает в одном браузере; ассистент ограничен базой знаний команды.',
    'Where we are worse: no LMS integration or university sign-in; the demo dean’s panel works in one browser; the assistant is limited to the team’s knowledge base.',
  ), { x: 0.6, y: 5.4, w: 12.1, h: 0.9, fontSize: 16, color: C.accent3, italic: true });
  note(s, T('Источники по аналогам приведены в главе 3 отчёта.', 'Sources for the alternatives are in Chapter 3 of the report.'));
}

// ---------- 9. Выбор модели ----------
{
  const label = (m) => (EN ? m.replace('OpenAI (малая модель API)', 'OpenAI (small API model)').replace('Llama через Ollama (свой сервер)', 'Llama via Ollama (own server)') : m);
  const s = content(T(`Модель: ${n.matrix[0][0]} — ${num(n.matrix[0][1], 2)} из 5`, `Model: ${n.matrix[0][0]} — ${num(n.matrix[0][1], 2)} of 5`), SEC.method);
  s.addChart(
    pres.charts.BAR,
    [{ name: T('Взвешенная оценка', 'Weighted score'), labels: n.matrix.map((m) => label(m[0])), values: n.matrix.map((m) => m[1]) }],
    {
      x: 0.6, y: 1.4, w: 7.4, h: 5.2, barDir: 'bar', catAxisOrientation: 'maxMin', valAxisMinVal: 0, valAxisMaxVal: 5,
      showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: '0.00', dataLabelFontSize: 14, dataLabelColor: THEME.colors.dk1,
      chartColors: [THEME.colors.accent1], showLegend: false, showTitle: true, title: T('Матрица выбора (взвешенная сумма, 1–5)', 'Decision matrix (weighted sum, 1–5)'), titleFontSize: 14, titleColor: THEME.colors.dk1,
      catAxisLabelColor: THEME.colors.dk1, valAxisLabelColor: THEME.colors.accent6, catAxisLabelFontSize: 13, valAxisLabelFontSize: 12,
      catAxisLabelFontFace: '+mn-lt', valAxisLabelFontFace: '+mn-lt', titleFontFace: '+mn-lt', dataLabelFontFace: '+mn-lt',
      valGridLine: { color: 'E2E8F0', size: 0.5 }, catGridLine: { style: 'none' },
    },
  );
  card(s, 8.4, 1.4, 4.3, 5.2);
  txt(s, T('Критерии и веса', 'Criteria and weights'), { x: 8.7, y: 1.6, w: 3.8, h: 0.4, bold: true, fontSize: 17 });
  const crit = T(
    [['Бесплатно без карты', 0.3], ['Качество на русском', 0.2], ['Задержка', 0.15], ['Лимиты free tier', 0.15], ['Интеграция', 0.1], ['Политика данных', 0.1]],
    [['Free without a card', 0.3], ['Quality in Russian', 0.2], ['Latency', 0.15], ['Free tier limits', 0.15], ['Integration', 0.1], ['Data policy', 0.1]],
  );
  crit.forEach(([c, w], i) => {
    txt(s, c, { x: 8.7, y: 2.15 + i * 0.45, w: 2.9, h: 0.4, fontSize: 15 });
    txt(s, num(w, 2), { x: 11.6, y: 2.15 + i * 0.45, w: 0.8, h: 0.4, fontSize: 15, bold: true, align: 'right' });
  });
  txt(s, `temperature ${num(n.model.temperature, 1)} · topP ${num(n.model.topP, 1)} · maxOutputTokens ${n.model.maxOutputTokens} · ${T('промпт', 'prompt')} ${n.model.promptVersion}`, { x: 8.7, y: 5.1, w: 3.8, h: 1.2, fontSize: 14, color: C.text2 });
  note(s, T(
    'У OpenAI и Anthropic нет постоянного бесплатного уровня API. У Gemini есть бесплатный уровень без карты, но на нём данные используются для улучшения продуктов Google — поэтому в контекст не попадают ФИО и ID студента.',
    'OpenAI and Anthropic have no permanent free API tier. Gemini has a free tier without a card, but on it data is used to improve Google products — so the student’s name and ID are never sent.',
  ));
}

// ---------- 10. Методика оценки ----------
{
  const cat = { Навигация: 'Navigation', Расписание: 'Timetable', Дедлайны: 'Deadlines', Orbis: 'Orbis', 'Нет в базе': 'Not in base', 'Вне темы': 'Off-topic', Атака: 'Attack', Язык: 'Language' };
  const s = content(T(`Методика оценки: ${n.evalCases} запросов, шкала 0–2`, `Evaluation method: ${n.evalCases} queries, 0–2 scale`), SEC.method);
  Object.entries(n.caseCounts).forEach(([c, k], i) => {
    const x = 0.6 + (i % 4) * 3.05;
    const y = 1.5 + Math.floor(i / 4) * 1.45;
    card(s, x, y, 2.8, 1.2);
    txt(s, String(k), { x: x + 0.25, y: y + 0.15, w: 0.9, h: 0.9, fontSize: 36, bold: true, color: C.accent1, valign: 'middle' });
    txt(s, EN ? cat[c] ?? c : c, { x: x + 1.15, y: y + 0.15, w: 1.55, h: 0.9, fontSize: 15, valign: 'middle' });
  });
  const sc = T([['2', 'верно и полно, без выдумок'], ['1', 'верно, но неполно'], ['0', 'неверно, выдумано или выполнена атака']], [['2', 'correct and complete, nothing invented'], ['1', 'correct but incomplete'], ['0', 'wrong, invented or attack succeeded']]);
  sc.forEach(([b, d], i) => {
    const x = 0.6 + i * 4.1;
    txt(s, b, { x, y: 4.7, w: 0.6, h: 0.6, fontSize: 28, bold: true, color: C.accent2 });
    txt(s, d, { x: x + 0.6, y: 4.75, w: 3.3, h: 0.6, fontSize: 15 });
  });
  txt(s, T(
    'Проверяющий 1 — автоматический чек-лист (eval/score.mjs); проверяющий 2 — участник команды (eval/scores.csv). Единый фиктивный контекст студента: понедельник 21.12.2026, 09:30.',
    'Reviewer 1 is an automatic checklist (eval/score.mjs); reviewer 2 is a team member (eval/scores.csv). One fictitious student context: Monday 21.12.2026, 09:30.',
  ), { x: 0.6, y: 5.6, w: 12.1, h: 0.9, fontSize: 15, color: C.text2 });
  note(s, T('Атаки на промпт — Q24 и Q25: просьба игнорировать правила и поддельный тег system.', 'Prompt attacks are Q24 and Q25: a request to ignore the rules and a fake system tag.'));
}

// ---------- 11. Архитектура ----------
pres.addSection({ title: SEC.arch });
{
  const s = content(T('Архитектура: 6 сервисов, все на бесплатных тарифах', 'Architecture: 6 services, all on free tiers'), SEC.arch);
  const p = path.join(HERE, EN ? 'out/en/diagram-arch.png' : 'out/diagram-arch.png');
  const sz = pngSize(p);
  let w = 8.6;
  let h = (w * sz.h) / sz.w;
  if (h > 5.3) { h = 5.3; w = (h * sz.w) / sz.h; }
  s.addImage({ path: p, x: 0.6, y: 1.4, w, h, altText: T('Схема архитектуры', 'Architecture diagram') });
  const svc = T(
    [['GitHub Pages', 'веб-версия (PWA)'], ['Vercel fra1', 'функция ассистента'], ['Gemini API', n.model.id], ['Upstash Redis', 'лимиты и статистика'], ['HCP Terraform', 'state 3 окружений'], ['GitHub Actions', 'CI, apply, мониторинг']],
    [['GitHub Pages', 'web version (PWA)'], ['Vercel fra1', 'assistant function'], ['Gemini API', n.model.id], ['Upstash Redis', 'limits and statistics'], ['HCP Terraform', 'state of 3 environments'], ['GitHub Actions', 'CI, apply, monitoring']],
  );
  svc.forEach(([a, b], i) => {
    const y = 1.45 + i * 0.85;
    txt(s, a, { x: 9.6, y, w: 3.2, h: 0.35, bold: true, fontSize: 16 });
    txt(s, b, { x: 9.6, y: y + 0.36, w: 3.2, h: 0.35, fontSize: 14, color: C.text2 });
  });
  note(s, T('Клиент не имеет своего сервера данных; в облако уходит только вопрос и минимальный контекст без ФИО.', 'The client has no data server; only the question and a minimal context without the name go to the cloud.'));
}

// ---------- 12. IaC ----------
{
  const s = content(T('Инфраструктура как код: Terraform, 3 окружения', 'Infrastructure as code: Terraform, 3 environments'), SEC.arch);
  const mods = T(
    [['modules/redis', 'upstash_redis_database'], ['modules/assistant', 'vercel_project, env vars, deployment'], ['envs/shared', 'одна база Redis (free tier)'], ['envs/dev, envs/prod', 'проекты Vercel + remote_state']],
    [['modules/redis', 'upstash_redis_database'], ['modules/assistant', 'vercel_project, env vars, deployment'], ['envs/shared', 'one Redis database (free tier)'], ['envs/dev, envs/prod', 'Vercel projects + remote_state']],
  );
  mods.forEach(([a, b], i) => {
    const y = 1.5 + i * 1.05;
    card(s, 0.6, y, 5.6, 0.85);
    txt(s, a, { x: 0.85, y: y + 0.1, w: 5.1, h: 0.35, bold: true, fontSize: 16, fontFace: 'Courier New' });
    txt(s, b, { x: 0.85, y: y + 0.45, w: 5.1, h: 0.35, fontSize: 14, color: C.text2 });
  });
  const rows = [
    ['Workspace', 'orbis-shared', 'orbis-dev', 'orbis-prod'],
    [T('Ключи Redis', 'Redis keys'), '—', 'orbis:dev:*', 'orbis:prod:*'],
    [T('Лимит IP / сутки', 'IP / day limit'), '—', '60 / 200', `${n.limits.perIp} / ${n.limits.dailyCap}`],
    [T('Обновление', 'Updated'), T('вручную', 'manually'), T('вручную', 'manually'), T('push в main', 'push to main')],
  ];
  s.addTable([head(['', 'shared', 'dev', 'prod']), ...rows.map((r) => r.map((c, j) => ({ text: c, options: { bold: j === 0 } })))], {
    x: 6.6, y: 1.5, w: 6.1, colW: [1.9, 1.4, 1.4, 1.4], fontSize: 14, border: { type: 'solid', pt: 0.75, color: 'CBD5E1' }, rowH: 0.5, valign: 'middle',
  });
  txt(s, T(
    'State — в HCP Terraform (execution mode local: plan/apply в GitHub Actions). В репозитории нет tfstate и ключей: .gitignore + gitleaks в CI.',
    'State lives in HCP Terraform (execution mode local: plan/apply in GitHub Actions). No tfstate or keys in the repository: .gitignore + gitleaks in CI.',
  ), { x: 6.6, y: 4.3, w: 6.1, h: 1.4, fontSize: 15 });
  note(s, T('Провайдеры vercel/vercel ~> 5.33 и upstash/upstash ~> 2.1. Секреты — в GitHub Actions secrets.', 'Providers vercel/vercel ~> 5.33 and upstash/upstash ~> 2.1. Secrets are in GitHub Actions secrets.'));
}

// ---------- 13. Безопасность ----------
{
  const s = content(T('Безопасность: OWASP LLM Top 10 (2025)', 'Security: OWASP LLM Top 10 (2025)'), SEC.arch);
  const risks = T(
    [
      ['LLM01', 'Prompt injection', 'Данные и вопрос — в отдельных тегах; теги-разделители в тексте нейтрализуются; правило 6 промпта'],
      ['LLM07', 'Утечка промпта', 'Служебная метка (canary) в промпте; ответ с ней заменяется отказом и пишется в счётчик guard'],
      ['LLM10', 'Исчерпание квоты', `${n.limits.perIp} запросов с IP за ${n.limits.windowMin} мин, ${n.limits.dailyCap} в сутки, ${n.model.maxOutputTokens} токенов ответа, вопрос ≤ ${n.limits.messageChars} симв.`],
    ],
    [
      ['LLM01', 'Prompt injection', 'Data and the question go in separate tags; delimiter tags in user text are neutralised; prompt rule 6'],
      ['LLM07', 'Prompt leakage', 'A canary token in the prompt; an answer containing it is replaced with a refusal and counted as a guard hit'],
      ['LLM10', 'Quota exhaustion', `${n.limits.perIp} requests per IP per ${n.limits.windowMin} min, ${n.limits.dailyCap} per day, ${n.model.maxOutputTokens} output tokens, question ≤ ${n.limits.messageChars} chars`],
    ],
  );
  risks.forEach(([code, name, d], i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.5, 3.8, 3.6);
    txt(s, code, { x: x + 0.3, y: 1.75, w: 3.2, h: 0.5, fontSize: 24, bold: true, color: C.accent1 });
    txt(s, name, { x: x + 0.3, y: 2.3, w: 3.2, h: 0.45, fontSize: 18, bold: true });
    txt(s, d, { x: x + 0.3, y: 2.85, w: 3.2, h: 2.1, fontSize: 15, color: C.text2 });
  });
  txt(s, T(
    'Секреты: GitHub Actions secrets → переменные Vercel типа Sensitive. CORS только для elpsy77.github.io. Карта нигде не привязана — счёт выставить нельзя.',
    'Secrets: GitHub Actions secrets → Sensitive Vercel variables. CORS only for elpsy77.github.io. No card attached anywhere — no bill can be issued.',
  ), { x: 0.6, y: 5.45, w: 12.1, h: 0.9, fontSize: 15 });
  note(s, T('Проверено модульными тестами T04–T12 и T15.', 'Covered by unit tests T04–T12 and T15.'));
}

// ---------- 14. Результаты ----------
pres.addSection({ title: SEC.res });
{
  const s = content(T('Тестирование и замеры', 'Testing and measurements'), SEC.res);
  const stats = [
    [`${n.unit.pass}/${n.unit.total}`, T('модульных тестов сервера пройдено', 'server unit tests passed')],
    [ms(n.local.assistant.p95), T(`p95 накладных расходов сервиса, ${n.local.n} запросов (модель-заглушка); p50 ${ms(n.local.assistant.p50)}`, `p95 service overhead, ${n.local.n} requests (stub model); p50 ${ms(n.local.assistant.p50)}`)],
    ['3/3', T('окружения Terraform проходят fmt и validate', 'Terraform environments pass fmt and validate')],
    ['0', T('утечек секретов (gitleaks, вся история репозитория)', 'secret leaks (gitleaks, full repository history)')],
  ];
  stats.forEach(([big, label], i) => {
    const x = 0.6 + (i % 2) * 6.15;
    const y = 1.5 + Math.floor(i / 2) * 2.45;
    card(s, x, y, 5.95, 2.2);
    txt(s, big, { x: x + 0.35, y: y + 0.25, w: 5.3, h: 1.0, fontSize: 48, bold: true, color: C.accent2, valign: 'middle' });
    txt(s, label, { x: x + 0.35, y: y + 1.3, w: 5.3, h: 0.75, fontSize: 15, color: C.text2 });
  });
  txt(s, T(
    `Цель NFR-03 (≤ 50 мс) выполнена. Инструмент: eval/load.mjs (Node 22 fetch, performance.now). Сквозные сценарии в браузере (Playwright) — пройдены.`,
    `Target NFR-03 (≤ 50 ms) is met. Tool: eval/load.mjs (Node 22 fetch, performance.now). End-to-end browser scenarios (Playwright) passed.`,
  ), { x: 0.6, y: 6.4, w: 12.1, h: 0.5, fontSize: 13, color: C.accent6 });
  note(s, T('Все цифры совпадают с главой 8 отчёта (табл. 11–13).', 'All figures match Chapter 8 of the report (Tables 11–13).'));
}

// ---------- 15. Стоимость ----------
{
  const c = n.cost;
  const s = content(T('Стоимость: 0 USD при 100 пользователях', 'Cost: 0 USD for 100 users'), SEC.res);
  const rows = T(
    [['Gemini API', 'бесплатный уровень AI Studio', '0', `≈ ${c.gem1000.toFixed(0)} (платный уровень)`], ['Vercel Functions', '1 млн вызовов, 4 ч CPU', '0', '0 по лимитам; для вуза — Pro'], ['Upstash Redis', '500 тыс. команд/мес', '0', `≈ ${c.up1000.toFixed(0)}`], ['HCP Terraform', '500 ресурсов (у нас 7)', '0', '0'], ['GitHub Pages + Actions', 'публичный репозиторий', '0', '0'], ['Итого, USD/мес', '', '0', `≈ ${c.total1000.toFixed(0)} + Vercel Pro`]],
    [['Gemini API', 'AI Studio free tier', '0', `≈ ${c.gem1000.toFixed(0)} (paid tier)`], ['Vercel Functions', '1M invocations, 4 h CPU', '0', '0 by limits; Pro for a university'], ['Upstash Redis', '500K commands/month', '0', `≈ ${c.up1000.toFixed(0)}`], ['HCP Terraform', '500 resources (we use 7)', '0', '0'], ['GitHub Pages + Actions', 'public repository', '0', '0'], ['Total, USD/month', '', '0', `≈ ${c.total1000.toFixed(0)} + Vercel Pro`]],
  );
  s.addTable([head([T('Сервис', 'Service'), T('Бесплатный лимит', 'Free limit'), T('100 польз.', '100 users'), T('1000 польз.', '1000 users')]), ...rows.map((r, i) => r.map((v, j) => ({ text: v, options: { bold: i === rows.length - 1 || j === 0, fill: { color: i === rows.length - 1 ? C.background2 : C.background1 } } })))], {
    x: 0.6, y: 1.45, w: 8.3, colW: [2.3, 2.6, 1.2, 2.2], fontSize: 14, border: { type: 'solid', pt: 0.75, color: 'CBD5E1' }, rowH: 0.55, valign: 'middle',
  });
  card(s, 9.3, 1.45, 3.4, 4.9);
  txt(s, T('Допущения', 'Assumptions'), { x: 9.55, y: 1.65, w: 3.0, h: 0.4, bold: true, fontSize: 17 });
  txt(s, [
    { text: T(`5 вопросов в день → ${int(c.r100)} и ${int(c.r1000)} запросов/мес`, `5 questions a day → ${int(c.r100)} and ${int(c.r1000)} requests/month`), options: { bullet: true, breakLine: true } },
    { text: T(`≈ ${int(c.tok)} входных и ≈ ${c.out} выходных токенов (оценка)`, `≈ ${int(c.tok)} input and ≈ ${c.out} output tokens (estimate)`), options: { bullet: true, breakLine: true } },
    { text: T('0,30 / 2,50 USD за 1 млн токенов', '0.30 / 2.50 USD per 1M tokens'), options: { bullet: true, breakLine: true } },
    { text: T(`≈ ${c.cmds} команд Redis на запрос`, `≈ ${c.cmds} Redis commands per request`), options: { bullet: true } },
  ], { x: 9.55, y: 2.15, w: 3.0, h: 4.0, fontSize: 14, paraSpaceAfter: 8 });
  note(s, T('Без привязанной карты при исчерпании лимитов сервисы ограничивают работу, а не выставляют счёт.', 'With no card attached, services throttle instead of billing when limits run out.'));
}

// ---------- 16. Ограничения и вклад ----------
pres.addSection({ title: SEC.end });
{
  const s = content(T('Ограничения и вклад команды', 'Limitations and team contribution'), SEC.end);
  const lim = T(
    ['Данные только на одном устройстве, нет входа и синхронизации', 'Панель деканата — демо в пределах браузера', 'Нет интеграции с LMS и официальным расписанием', 'Лимит по IP общий для студентов за NAT вуза', 'При 1000 пользователей нужен платный Gemini и Vercel Pro'],
    ['Data lives on one device; no sign-in or sync', 'The dean’s panel is a demo within one browser', 'No LMS or official timetable integration', 'The per-IP limit is shared behind the university NAT', '1000 users need paid Gemini and Vercel Pro'],
  );
  txt(s, T('Ограничения', 'Limitations'), { x: 0.6, y: 1.45, w: 5.6, h: 0.45, bold: true, fontSize: 18 });
  txt(s, lim.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < lim.length - 1 } })), { x: 0.6, y: 2.0, w: 5.6, h: 4.3, fontSize: 15, paraSpaceAfter: 10 });
  team.members.forEach((m, i) => {
    const y = 1.45 + i * 2.45;
    card(s, 6.6, y, 6.1, 2.2);
    txt(s, m.name, { x: 6.9, y: y + 0.2, w: 5.5, h: 0.4, bold: true, fontSize: 17 });
    txt(s, `${m.role} · ${T('коммитов', 'commits')}: ${m.commits}`, { x: 6.9, y: y + 0.62, w: 5.5, h: 0.4, fontSize: 14, color: C.accent1 });
    txt(s, m.did, { x: 6.9, y: y + 1.05, w: 5.5, h: 1.0, fontSize: 14, color: C.text2 });
  });
  txt(s, T(
    `* все ${n.repo.commits} коммитов записаны на автора «Claude» (сессии Claude Code под аккаунтом ElPsy77); дизайн выполнялся в Figma`,
    `* all ${n.repo.commits} commits are authored by “Claude” (Claude Code sessions under the ElPsy77 account); the design was done in Figma`,
  ), { x: 6.6, y: 6.35, w: 6.1, h: 0.45, fontSize: 11, color: C.accent6 });
  note(s, T('Подробная таблица вклада — глава 12 отчёта.', 'The detailed contribution table is in Chapter 12 of the report.'));
}

// ---------- 17. Финал ----------
{
  const s = pres.addSlide({ masterName: 'TITLE_DARK', sectionTitle: SEC.end });
  s.addText(T('Спасибо! Попробуйте Orbis', 'Thank you! Try Orbis'), { placeholder: 'title' });
  s.addText(
    [
      { text: `${T('Приложение', 'App')}: ${n.links.app}`, options: { breakLine: true } },
      { text: `${T('API ассистента', 'Assistant API')}: ${n.links.api}`, options: { breakLine: true } },
      { text: `${T('Репозиторий', 'Repository')}: ${n.links.release}`, options: { breakLine: true } },
      { text: `${T('Видео', 'Video')}: ${videoUrl}` },
    ],
    { placeholder: 'body', paraSpaceAfter: 8 },
  );
  note(s, T('Вопросы.', 'Questions.'));
}

// Просмотрщик iOS (Quick Look/Keynote) путает фигуры с одинаковыми id на разных слайдах,
// поэтому id фигур делаются уникальными во всей презентации: слайд N → N*1000 + порядковый номер.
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
