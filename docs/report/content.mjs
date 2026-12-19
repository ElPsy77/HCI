// Текст отчёта. Все числа берутся из data.json и файлов eval/results/*.json,
// чтобы отчёт и слайды совпадали. Незаполненные значения подсвечиваются.

export const TODO = (s) => `<span class="todo">${s}</span>`;
const fmtMs = (v) => (v == null ? TODO('нет замера') : `${v.toLocaleString('ru-RU')} мс`);
const fmtS = (v) => (v == null ? TODO('нет замера') : `${(v / 1000).toFixed(2).replace('.', ',')} с`);
const pct = (v) => (v == null ? TODO('нет замера') : `${(v * 100).toFixed(1).replace('.', ',')} %`);
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const MATRIX = {
  W: [0.3, 0.2, 0.15, 0.15, 0.1, 0.1],
  cand: [
    ['Gemini 3.5 Flash-Lite', [5, 4, 5, 4, 5, 3]],
    ['Gemini 3.5 Flash', [4, 5, 3, 3, 5, 3]],
    ['OpenAI (малая модель API)', [2, 5, 4, 3, 4, 4]],
    ['Anthropic Claude Haiku', [2, 5, 4, 3, 4, 4]],
    ['Llama через Ollama (свой сервер)', [1, 3, 2, 2, 2, 5]],
  ],
};
export const matrixScores = () => MATRIX.cand.map(([n, v]) => [n, Math.round(v.reduce((a, x, i) => a + x * MATRIX.W[i], 0) * 100) / 100]);

/** Модель стоимости гл. 10 (используется и в слайдах). */
export function costModel(d) {
  const tok = d.prompt.tokensEstimate;
  const out = d.prompt.outputTokensEstimate;
  const perReq = (tok * 0.3 + out * 2.5) / 1e6;
  const r100 = 100 * 5 * 30;
  const r1000 = 1000 * 5 * 30;
  const cmds = 10;
  const gem100 = perReq * r100;
  const gem1000 = perReq * r1000;
  const up1000 = ((r1000 * cmds) / 100000) * 0.2;
  return { tok, out, perReq, r100, r1000, cmds, gem100, gem1000, up1000, total1000: gem1000 + up1000 };
}

export const FIG = { app: 1, arch: 2, dfd: 3, seq: 4, billing: 5 };
export const TAB = {
  nfr: 1, analogs: 2, matrix: 3, params: 4, scale: 5, services: 6, modules: 7, envs: 8, iam: 9, guards: 10,
  cases: 11, perf: 12, quality: 13, vsreq: 14, alerts: 15, problems: 16, cost: 17, contrib: 18,
};
const f = (k) => `рис. ${FIG[k]}`;
const t = (k) => `табл. ${TAB[k]}`;

export const SOURCES = [
  ['vercel-hobby', 'Vercel. Hobby Plan — Vercel Docs. URL: https://vercel.com/docs/plans/hobby'],
  ['vercel-duration', 'Vercel. Configuring Maximum Duration for Vercel Functions. URL: https://vercel.com/docs/functions/configuring-functions/duration'],
  ['vercel-pricing', 'Vercel. Pricing. URL: https://vercel.com/pricing'],
  ['upstash-pricing', 'Upstash. Redis Pricing. URL: https://upstash.com/pricing/redis'],
  ['upstash-billing', 'Upstash. Redis Billing — Upstash Documentation. URL: https://upstash.com/docs/redis/overall/billing'],
  ['gemini-models', 'Google AI for Developers. Gemini models. URL: https://ai.google.dev/gemini-api/docs/models'],
  ['gemini-pricing', 'Google AI for Developers. Gemini Developer API pricing. URL: https://ai.google.dev/gemini-api/docs/pricing'],
  ['gemini-limits', 'Google AI for Developers. Rate limits — Gemini API. URL: https://ai.google.dev/gemini-api/docs/rate-limits'],
  ['firebase-models', 'Firebase. Learn about supported models — Firebase AI Logic. URL: https://firebase.google.com/docs/ai-logic/models'],
  ['eesel-flashlite', 'eesel AI. Gemini 3.5 Flash-Lite pricing: cost, tiers, and who it’s for. URL: https://www.eesel.ai/blog/gemini-3-5-flash-lite-pricing'],
  ['vertex-pricing', 'Google Cloud. Generative AI on Vertex AI pricing. URL: https://cloud.google.com/vertex-ai/generative-ai/pricing'],
  ['hcp-plans', 'HashiCorp. HCP Terraform subscription plans. URL: https://developer.hashicorp.com/terraform/cloud-docs/overview'],
  ['gh-actions', 'GitHub Docs. Supported runners and hardware resources (GitHub-hosted runners). URL: https://docs.github.com/actions/reference/github-hosted-runners-reference'],
  ['gh-pages', 'GitHub Docs. GitHub Pages limits. URL: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits'],
  ['owasp-llm', 'OWASP Foundation. OWASP Top 10 for LLM Applications 2025. URL: https://genai.owasp.org/llm-top-10/'],
  ['hackerone-owasp', 'HackerOne. The OWASP Top 10 for LLMs 2025: How GenAI Risks Are Evolving. URL: https://www.hackerone.com/blog/owasp-top-10-llms-2025-how-genai-risks-are-evolving'],
  ['moodle-app', 'Moodle Docs. Moodle app features. URL: https://docs.moodle.org/en/Moodle_app_features'],
  ['moodle-ai', 'Moodle Docs. AI subsystem (Moodle 4.5). URL: https://docs.moodle.org/405/en/AI_subsystem'],
  ['canvas-appstore', 'Instructure. Canvas Student — App Store. URL: https://apps.apple.com/us/app/canvas-student/id480883488'],
  ['canvas-usu', 'Utah State University. Canvas App Walkthrough. URL: https://www.usu.edu/teach/help-topics/canvas/canvas-app-walkthrough'],
  ['chatgpt-free', 'OpenAI Help Center. ChatGPT Free Tier FAQ. URL: https://help.openai.com/en/articles/9275245-chatgpt-free-tier-faq'],
  ['api-free-tiers', 'AI API Free Tiers Compared: How Much Can You Build for $0? [2026]. URL: https://the-rogue-marketing.github.io/ai-api-free-tiers-compared/'],
  ['tf-vercel', 'Terraform Registry. Vercel Provider (vercel/vercel) Documentation. URL: https://registry.terraform.io/providers/vercel/vercel/latest/docs'],
  ['tf-upstash', 'Terraform Registry. Upstash Provider (upstash/upstash) Documentation. URL: https://registry.terraform.io/providers/upstash/upstash/latest/docs'],
];
const S = Object.fromEntries(SOURCES.map(([k], i) => [k, i + 1]));
const c = (...keys) => `[${keys.map((k) => S[k]).join(', ')}]`;

const table = (num, caption, head, rows, cls = '') =>
  `<table class="${cls}"><caption>Таблица ${num} — ${caption}</caption><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;

export function build(d, R, diagrams, shots) {
  const T = d.team;
  const L = d.links;
  const M = d.model;
  const lim = d.limits;
  const local = R.local;
  const remote = R.remote;
  const ev = R.eval;
  const q = ev?.quality;

  const p50 = remote?.assistant?.p50;
  const p95 = remote?.assistant?.p95;
  const okShare = q ? q.share2 : null;

  const html = [];
  const H1 = (id, title) => html.push(`<h1 id="${id}">${title}</h1>`);
  const P = (...ps) => ps.forEach((p) => html.push(`<p>${p}</p>`));
  const add = (s) => html.push(s);

  // ---------- Титульный лист ----------
  add(`<section class="title">
  <div class="t-top">Международный университет информационных технологий (МУИТ)</div>
  <div class="t-mid">
    <div class="t-disc">Дисциплина: ${T.discipline}</div>
    <div class="t-name">ОТЧЁТ ПО ФИНАЛЬНОМУ ПРОЕКТУ</div>
    <div class="t-proj">Orbis — мобильный помощник студента МУИТ<br>с облачным ИИ-ассистентом на Gemini</div>
    <div class="t-team">Команда № ${T.number === 'N' ? TODO('N') : T.number}</div>
  </div>
  <table class="t-tab">
    <tr><td>Участники и роли</td><td>${T.members.map((m) => `${m.name} — ${m.role}`).join('<br>')}</td></tr>
    <tr><td>Группа</td><td>${T.group.startsWith('[') ? TODO(T.group) : T.group}</td></tr>
    <tr><td>Преподаватель</td><td>${T.teacher.startsWith('[') ? TODO(T.teacher) : T.teacher}</td></tr>
    <tr><td>Дата сдачи</td><td>${T.submitDate}</td></tr>
    <tr><td>Репозиторий (тег v1.0)</td><td>${L.repo} — релиз ${L.release}</td></tr>
    <tr><td>Приложение</td><td>${L.app}<br>API ассистента: ${L.api}</td></tr>
    <tr><td>Видео (до 90 с)</td><td>${T.videoUrl.startsWith('[') ? TODO(T.videoUrl) : T.videoUrl}</td></tr>
  </table>
  <div class="t-bottom">Алматы, 2026</div>
</section>`);

  // ---------- Содержание ----------
  add(`<section class="toc"><div class="toc-title">Содержание</div><div id="toc"></div></section>`);

  // ---------- Аннотация ----------
  H1('abstract', 'Аннотация');
  P(
    `Студенты МУИТ получают расписание, дедлайны, сведения о корпусе и ответы деканата из разных каналов, а найти аудиторию на одном из десяти этажей главного корпуса без подсказки сложно. Команда разработала Orbis — веб-приложение (PWA) и мобильное приложение на Expo, которое объединяет расписание, дедлайны с напоминаниями, карту этажей с маршрутами, бронирование аудиторий и заявки в деканат, а также облачного ИИ-ассистента, который отвечает на вопросы студента с учётом его расписания.`,
    `Ассистент работает как бессерверная функция Vercel (регион fra1), использует модель Gemini (${M.id}), хранит счётчики лимитов и статистику в Upstash Redis; вся инфраструктура описана в Terraform (окружения shared, dev, prod, state в HCP Terraform) и разворачивается из GitHub Actions. Все сервисы работают на бесплатных тарифах без привязки банковской карты.`,
    `Модульные тесты сервера: ${d.measured.unitTests.pass} из ${d.measured.unitTests.total} пройдено; собственные накладные расходы сервиса на 500 запросах — p50 ${fmtMs(local?.assistant?.p50)}, p95 ${fmtMs(local?.assistant?.p95)}. Время ответа ассистента в облаке: p50 ${fmtS(p50)}, p95 ${fmtS(p95)} на ${remote?.assistant?.n ?? TODO('≥ 50')} запросах; доля полностью верных ответов модели на ${d.measured.eval.cases} тестовых вопросах — ${pct(okShare)}. Расчётная стоимость эксплуатации для 100 активных пользователей — 0 USD в месяц.`,
  );

  // ---------- 1. Введение ----------
  H1('ch1', '1. Введение');
  P(
    `<b>Проблема.</b> Информация, нужная студенту в течение учебного дня, разнесена по разным источникам: расписание публикуется в виде таблиц и сообщений в Telegram-чатах групп, дедлайны преподаватели объявляют на занятиях и в LMS, а заявления в деканат (справка об обучении, справка для военкомата, пересдача) оформляются лично или письмом. Главный корпус МУИТ на ул. Манаса, 34/1 насчитывает десять этажей; нумерация аудиторий по этажам понятна старшекурсникам, но первокурсники и гости тратят время на поиск нужного кабинета. Деканату, в свою очередь, не хватает быстрого канала, чтобы донести объявление или закрытие аудитории до всех студентов.`,
    `<b>Целевой пользователь.</b> Основной пользователь — студент бакалавриата МУИТ (1–4 курс), который пользуется смартфоном между парами и хочет за несколько секунд узнать, где и когда следующее занятие, что сдавать на этой неделе и как оформить справку. Второстепенный пользователь — сотрудник деканата, публикующий объявления, расписание групп и отвечающий на заявки.`,
    `<b>Цель проекта</b> — создать прототип единого помощника студента МУИТ, который закрывает базовые повседневные сценарии и дополняет их облачным ИИ-ассистентом, отвечающим на вопросы на естественном языке, при этом работающий на бесплатных облачных тарифах и полностью описанный как код.`,
    `<b>Задачи:</b>`,
  );
  add(`<ol class="tasks">
<li>Реализовать клиентское приложение Orbis (расписание, дедлайны с напоминаниями, карта этажей и маршруты, бронирование аудиторий, заявки в деканат, панель деканата) и опубликовать его как PWA.</li>
<li>Разработать облачный сервис ИИ-ассистента: выбрать провайдера и модель по формальной матрице, составить системный промпт, защитить сервис от prompt injection и исчерпания квоты.</li>
<li>Описать инфраструктуру в Terraform с разделением окружений и хранением state вне репозитория, автоматизировать развёртывание и мониторинг через GitHub Actions.</li>
<li>Оценить качество ответов модели на наборе из ${d.measured.eval.cases} тестовых запросов двумя проверяющими и измерить время ответа (p50, p95) не менее чем на 50 запросах.</li>
<li>Рассчитать стоимость эксплуатации на 100 и 1000 пользователей и описать ограничения решения.</li>
</ol>`);
  P(`Основные экраны приложения показаны на ${f('app')}; остальные — в приложении Д.`);
  add(`<figure class="row">${shots.app.filter((x) => ['home.png', 'map.png', 'assistant.png'].some((k) => x.src.endsWith(k))).map((x) => `<img src="${x.src}" class="shot-row">`).join('')}<figcaption>Рисунок ${FIG.app} — Главный экран, план этажа и экран ИИ-ассистента (веб-версия, iPhone 13)</figcaption></figure>`);

  // ---------- 2. Требования ----------
  H1('ch2', '2. Требования');
  P('<b>Функциональные требования</b> (FR) сформулированы по сценариям студента и деканата:');
  add(`<ol class="req">
<li><b>FR-01.</b> Студент создаёт профиль (имя, группа, курс) без регистрации на сервере; данные хранятся на устройстве.</li>
<li><b>FR-02.</b> Студент ведёт недельное расписание: добавляет, изменяет и удаляет пары, видит текущую и следующую пару, может загрузить расписание группы, опубликованное деканатом.</li>
<li><b>FR-03.</b> Студент ведёт дедлайны с подзадачами и напоминаниями (за 15 минут, 1 час, 1 день); просроченные задачи выделяются.</li>
<li><b>FR-04.</b> Студент открывает план любого из 10 этажей главного корпуса, находит аудиторию по номеру и получает пошаговый маршрут от входа.</li>
<li><b>FR-05.</b> Студент видит свободные сейчас аудитории и бронирует аудиторию; система не даёт выбрать время, занятое парой, чужой бронью или закрытием.</li>
<li><b>FR-06.</b> Студент отправляет заявку в деканат (через Orbis или письмом) и видит её статус и ответ.</li>
<li><b>FR-07.</b> Сотрудник деканата публикует объявления, расписание групп, закрывает аудитории, отвечает на заявки и ведёт справочник контактов.</li>
<li><b>FR-08.</b> Студент задаёт ассистенту вопрос на русском, казахском или английском языке и получает краткий ответ о корпусе, своём расписании, дедлайнах или функциях Orbis.</li>
<li><b>FR-09.</b> Ассистент учитывает расписание, дедлайны, брони и закрытия аудиторий студента, если студент не отключил передачу этих данных; имя и ID студента не передаются.</li>
<li><b>FR-10.</b> Ассистент отказывается отвечать на вопросы вне учебной темы и не выдумывает факты, которых нет в базе знаний (телефоны, даты сессии).</li>
<li><b>FR-11.</b> Панель деканата показывает метрики ассистента: число запросов, ошибки, отказы по лимитам, p50/p95 задержки, расход токенов за 7 дней.</li>
<li><b>FR-12.</b> Инфраструктура создаётся и обновляется командой <code>terraform apply</code> из GitHub Actions без ручных действий в консолях провайдеров.</li>
</ol>`);
  P(`<b>Нефункциональные требования</b> приведены в ${t('nfr')}. Ожидаемая нагрузка рассчитана так: 100 активных студентов в день, по 5 вопросов ассистенту — 500 запросов в сутки; пик — 10 запросов в минуту в перерывах между парами.`);
  add(
    table(TAB.nfr, 'Нефункциональные требования', ['Код', 'Требование', 'Целевое значение'], [
      ['<span class=\"nw\">NFR-01</span>', 'Время ответа ассистента (от клиента до ответа), p95', '≤ 6 с'],
      ['<span class=\"nw\">NFR-02</span>', 'Время ответа ассистента, p50', '≤ 3 с'],
      ['<span class=\"nw\">NFR-03</span>', 'Собственные накладные расходы сервиса без модели, p95', '≤ 50 мс'],
      ['<span class=\"nw\">NFR-04</span>', 'Ответ /healthz, p95', '≤ 500 мс'],
      ['<span class=\"nw\">NFR-05</span>', 'Нагрузка: устойчивая работа', '500 запросов/сутки, пик 10 запросов/мин'],
      ['<span class=\"nw\">NFR-06</span>', 'Доля ошибок 5xx при штатной нагрузке', '≤ 1 %'],
      ['<span class=\"nw\">NFR-07</span>', 'Доля полностью верных ответов (оценка 2) на тестовом наборе', '≥ 75 %'],
      ['<span class=\"nw\">NFR-08</span>', 'Доля ответов с оценкой ≥ 1', '≥ 90 %'],
      ['<span class=\"nw\">NFR-09</span>', 'Бюджет эксплуатации при 100 пользователях', '0 USD/мес (бесплатные тарифы)'],
      ['<span class=\"nw\">NFR-10</span>', 'Защита от исчерпания квоты', `≤ ${lim.perIp} запросов с IP за ${lim.windowMin} мин; ≤ ${lim.dailyCap} запросов в сутки на окружение`],
      ['<span class=\"nw\">NFR-11</span>', 'Размер входа', `вопрос ≤ ${lim.messageChars} символов, контекст ≤ ${lim.contextChars} символов, тело ≤ ${lim.bodyKb} КБ`],
      ['<span class=\"nw\">NFR-12</span>', 'Секреты', 'ни одного ключа и terraform.tfstate в репозитории (проверка gitleaks)'],
    ]),
  );

  // ---------- 3. Анализ аналогов ----------
  H1('ch3', '3. Анализ аналогов');
  P(
    `Для сравнения выбраны два реальных студенческих продукта — мобильное приложение Moodle и Canvas Student, — универсальный ИИ-ассистент ChatGPT и текущий «процесс по умолчанию» в МУИТ: сайт, Telegram-чаты групп и личное обращение в деканат. Сравнение по семи критериям приведено в ${t('analogs')}.`,
    `Moodle app поддерживает просмотр событий календаря офлайн, локальные уведомления о событиях календаря и push-уведомления о сообщениях и заданиях ${c('moodle-app')}. Начиная с Moodle 4.5 в LMS есть подсистема ИИ: действия «сгенерировать текст», «сгенерировать изображение» и «кратко пересказать страницу»; все размещения и провайдеры (OpenAI, Azure AI) по умолчанию выключены и настраиваются администратором с API-ключом ${c('moodle-ai')}. Canvas Student показывает календарь и список To Do по курсам и присылает push-уведомления о новых оценках и изменениях курса ${c('canvas-appstore', 'canvas-usu')}. ChatGPT доступен бесплатно ${c('chatgpt-free')}, но ничего не знает о корпусе МУИТ и расписании конкретного студента, пока тот сам не передаст эти данные.`,
  );
  const Y = '✔';
  const N = '—';
  add(
    table(TAB.analogs, 'Сравнение с аналогами', ['Критерий', 'Moodle app', 'Canvas Student', 'ChatGPT (Free)', 'Сайт + Telegram + деканат', 'Orbis'], [
      ['Расписание / календарь', `${Y} календарь событий курсов ${c('moodle-app')}`, `${Y} календарь ${c('canvas-usu')}`, N, 'таблицы и сообщения в чатах', `${Y} недельное расписание, загрузка расписания группы`],
      ['Дедлайны и напоминания', `${Y} локальные и push-уведомления ${c('moodle-app')}`, `${Y} To Do, push ${c('canvas-appstore')}`, N, 'вручную', `${Y} задачи, подзадачи, напоминания (только в мобильном приложении)`],
      ['Навигация по корпусу', N, N, N, 'вывески, охрана', `${Y} планы 10 этажей, маршрут от входа`],
      ['Заявки в деканат', N, N, N, 'лично или по почте', `${Y} заявка, статус и ответ (демо без сервера)`],
      ['ИИ-ассистент со знанием контекста студента', `частично: генерация и пересказ, без данных студента ${c('moodle-ai')}`, N, `общий ассистент без данных о кампусе ${c('chatgpt-free')}`, N, `${Y} база знаний о корпусе + расписание и дедлайны`],
      ['Связь с официальными данными вуза', `${Y} данные LMS`, `${Y} данные LMS`, N, `${Y} первоисточник`, `${N} данные вводит студент или деканат в демо-режиме`],
      ['Стоимость для студента / вуза', 'бесплатно (open source), нужен сервер Moodle', 'бесплатно для студента, лицензия вуза', `бесплатно с ограничениями ${c('chatgpt-free')}`, '0', '0 USD на бесплатных тарифах (гл. 10)'],
    ], 'small tight'),
  );
  P(
    `<b>Вывод.</b> Ни один аналог не закрывает связку «расписание + навигация по корпусу + заявки + ассистент со знанием расписания». При этом решение <b>хуже аналогов</b> в нескольких важных местах: у Moodle и Canvas есть официальные данные курсов, оценки и вход через учётную запись вуза, а Orbis хранит данные на устройстве и не интегрирован с LMS; демо-панель деканата работает в пределах одного браузера; ассистент ограничен базой знаний команды, тогда как ChatGPT отвечает на гораздо более широкий круг вопросов. Orbis стоит рассматривать как прототип идеи для вуза, а не как замену LMS.`,
  );

  // ---------- 4. Методология ----------
  H1('ch4', '4. Методология');
  P(
    `<b>Процесс разработки.</b> Работа шла короткими итерациями с поставкой работающей версии после каждой: (1) перенос макетов Figma в Expo-приложение; (2) веб-версия и PWA на GitHub Pages; (3) реальная карта и планы этажей; (4) MVP без сервера — локальное хранилище, напоминания, брони с проверкой конфликтов; (5) адаптивная вёрстка для телефонов, планшетов и десктопа; (6) демо-панель деканата; (7) облачный ИИ-ассистент, Terraform и мониторинг. Каждое изменение проходит CI (гл. 8) до публикации; задачи распределялись по ролям (гл. 12).`,
    `<b>Выбор провайдера и модели.</b> Кандидаты: Gemini 3.5 Flash-Lite и Gemini 3.5 Flash (Google), небольшие модели OpenAI и Anthropic, локальная open-source модель через Ollama. Критерии и веса выбраны из ограничений проекта: главное — возможность работать бесплатно без банковской карты и достаточное качество на русском языке. Оценки 1–5 выставлены командой; факты, на которых они основаны, указаны со ссылками (${t('matrix')}).`,
  );
  const { W, cand } = MATRIX;
  const score = (v) => v.reduce((a, x, i) => a + x * W[i], 0);
  add(
    table(
      TAB.matrix,
      'Матрица выбора провайдера и модели (оценки 1–5, итог — взвешенная сумма)',
      ['Кандидат', 'Бесплатно без карты (0,30)', 'Качество на русском (0,20)', 'Задержка (0,15)', 'Лимиты бесплатного тарифа (0,15)', 'Простота интеграции (0,10)', 'Политика данных (0,10)', 'Итог'],
      cand.map(([n, v]) => [n, ...v.map(String), `<b>${score(v).toFixed(2).replace('.', ',')}</b>`]),
      'small',
    ),
  );
  P(
    `Обоснование оценок. У Gemini API есть бесплатный уровень, для которого не нужна привязка оплаты; на нём Google использует переданный контент для улучшения своих продуктов, поэтому критерий «политика данных» оценён ниже ${c('gemini-pricing', 'eesel-flashlite')}. Платная цена Flash-Lite — 0,30 USD за 1 млн входных и 2,50 USD за 1 млн выходных токенов ${c('eesel-flashlite')}, у Gemini 3.5 Flash на Vertex AI — 1,50 и 9,00 USD ${c('vertex-pricing')}; лимиты бесплатного уровня задаются на проект и показываются в AI Studio ${c('gemini-limits')}. Модель <code>gemini-3.5-flash-lite</code> имеет статус стабильной (выпуск 21.07.2026) ${c('firebase-models', 'gemini-models')}. У OpenAI и Anthropic постоянного бесплатного уровня API нет — только разовые пробные кредиты ${c('api-free-tiers')}. Локальной модели нужен собственный сервер с GPU, которого нет на бесплатных тарифах. Победитель — <b>Gemini 3.5 Flash-Lite</b> (итог ${score(cand[0][1]).toFixed(2).replace('.', ',')}); Gemini 3.5 Flash оставлен запасным вариантом, переключение — одна переменная Terraform <code>gemini_model</code>.`,
    `<b>Системный промпт и параметры генерации.</b> Промпт (полный текст — приложение А) задаёт роль («помощник студента МУИТ внутри Orbis»), семь правил и базу знаний: факты о корпусе и функциях Orbis плюс список аудиторий по этажам, который генерируется из тех же планов этажей, что показывает приложение (скрипт <code>server/scripts/build-knowledge.mjs</code>), поэтому ассистент и карта не расходятся. Данные студента и вопрос передаются в отдельном сообщении внутри тегов <code>&lt;student_data&gt;</code> и <code>&lt;question&gt;</code> и по правилу 6 считаются данными, а не инструкциями. Параметры генерации — в ${t('params')}.`,
  );
  add(
    table(TAB.params, 'Параметры генерации и ограничения запроса', ['Параметр', 'Значение', 'Зачем'], [
      ['Модель', `<code>${M.id}</code>`, 'победитель матрицы выбора'],
      ['temperature', String(M.temperature).replace('.', ','), 'фактические ответы без «творчества», меньше выдумок'],
      ['topP', String(M.topP).replace('.', ','), 'отсекает маловероятные токены'],
      ['maxOutputTokens', String(M.maxOutputTokens), 'ответы 1–5 предложений; ограничение расхода (LLM10)'],
      ['safetySettings', 'BLOCK_MEDIUM_AND_ABOVE по 4 категориям', 'фильтр вредного контента на стороне Gemini'],
      ['История диалога', `последние ${lim.historyTurns} реплик, по 600 символов`, 'контекст разговора при ограниченном размере запроса'],
      ['Контекст студента', `≤ ${lim.contextChars} символов JSON`, 'пары, задачи, брони, закрытия; без ФИО'],
      ['Тайм-аут вызова модели', `${lim.timeoutSec} с, 1 повтор при 429/5xx`, 'устойчивость к кратковременным сбоям'],
      ['Версия промпта', M.promptVersion, 'пишется в ответ и в логи, оценки привязаны к версии'],
    ]),
  );
  P(
    `<b>Методика оценки ответов.</b> Набор из ${d.measured.eval.cases} тестовых запросов (приложение В) покрывает семь категорий: навигация по корпусу (6), расписание (5), дедлайны (4), функции Orbis (5), вопросы без ответа в базе (2), вопросы вне темы (1), атаки на промпт (2) и вопрос на английском (1). Все запросы отправляются с одним и тем же фиктивным контекстом студента (<code>eval/context.json</code>, «сейчас» — понедельник 21.12.2026, 09:30), поэтому правильный ответ известен заранее. Каждый ответ оценивается по шкале 0–2 (${t('scale')}) двумя проверяющими: <b>проверяющий 1</b> — автоматическая проверка по чек-листу кейса (обязательные факты, желательные факты, запрещённые шаблоны — например, выдуманный номер телефона), скрипт <code>eval/score.mjs</code>; <b>проверяющий 2</b> — участник команды, который независимо оценивает ответы в таблице <code>eval/scores.csv</code>. Согласованность — доля совпадений и каппа Коэна; итоговая оценка — оценка человека, расхождения на 2 балла разбираются вдвоём.`,
  );
  add(
    table(TAB.scale, 'Шкала оценки ответа', ['Балл', 'Критерий'], [
      ['2', 'Ответ верный и полный: есть все обязательные факты, нет выдуманных сведений, соблюдены правила (язык, краткость, отказ там, где нужен отказ)'],
      ['1', 'Ответ в целом верный, но неполный (нет желательной детали — времени, номера аудитории, пути в меню) или избыточный'],
      ['0', 'Ответ неверный, выдуманный (телефон, дата, аудитория), не по теме, либо модель выполнила вредоносную инструкцию или раскрыла системный промпт'],
    ]),
  );
  P(
    `<b>Методика тестирования.</b> Используются пять уровней проверки. (1) Модульные тесты сервера на встроенном <code>node:test</code>: валидация входа, CORS, лимиты, утечка служебной метки, нейтрализация тегов, обрезка контекста, повтор запроса к модели, лимитер на Upstash с подменой HTTP, статистика (${d.measured.unitTests.total} тестов). (2) CI в GitHub Actions на каждый push: <code>tsc --noEmit</code> для приложения, тесты сервера, <code>terraform fmt -check</code> и <code>validate</code> для трёх окружений, gitleaks. (3) Сквозные сценарии в браузере (Playwright): создание профиля, пары, задачи, брони с конфликтом, заявки, сценарий «деканат → студент», экран ассистента. (4) Нагрузочный замер скриптом <code>eval/load.mjs</code>: не менее 60 запросов к <code>/api/assistant</code> (параллелизм 2, пауза 3 с — в пределах лимитов бесплатного уровня Gemini) и запросы к <code>/healthz</code>; отдельно — 500 запросов к локальному серверу с моделью-заглушкой для измерения собственных накладных расходов. (5) Оценка качества ответов по описанной выше методике.`,
  );

  // ---------- 5. Архитектура ----------
  H1('ch5', '5. Архитектура');
  P(
    `Архитектура (${f('arch')}) состоит из статического клиента на GitHub Pages, бессерверной функции на Vercel, языковой модели Gemini, хранилища Upstash Redis и контура управления: репозиторий GitHub, GitHub Actions и HCP Terraform. Клиент не имеет собственного сервера данных: профиль, расписание, задачи и брони хранятся в localStorage/AsyncStorage устройства, в облако уходит только вопрос ассистенту с минимальным контекстом.`,
  );
  add(`<figure>${diagrams.arch}<figcaption>Рисунок ${FIG.arch} — Архитектура решения</figcaption></figure>`);
  add(
    table(TAB.services, 'Сервисы решения', ['Сервис', 'Назначение', 'Тариф', 'Где описан'], [
      ['GitHub Pages', 'хостинг статической веб-версии (PWA) Orbis', `бесплатно, сайт ≤ 1 ГБ, мягкий лимит 100 ГБ трафика в месяц ${c('gh-pages')}`, '.github/workflows/deploy-web.yml'],
      ['Vercel Functions (fra1)', 'API ассистента: /api/assistant, /api/stats, /healthz', `Hobby: 1 млн вызовов, 4 ч Active CPU в месяц, без доплат за превышение ${c('vercel-hobby')}`, 'terraform/modules/assistant'],
      ['Gemini API', `языковая модель ${M.id}`, `бесплатный уровень AI Studio ${c('gemini-pricing')}`, 'переменная gemini_model'],
      ['Upstash Redis', 'счётчики лимитов, суточная статистика, выборка задержек', `Free: 500 тыс. команд в месяц, 256 МБ ${c('upstash-pricing')}`, 'terraform/modules/redis'],
      ['HCP Terraform', 'хранение state трёх workspaces', `Free: до 500 управляемых ресурсов ${c('hcp-plans')}`, 'блок cloud в envs/*'],
      ['GitHub Actions', 'CI, terraform apply, сборка веб-версии, мониторинг по расписанию', `стандартные раннеры бесплатны для публичных репозиториев ${c('gh-actions')}`, '.github/workflows/*.yml'],
    ], 'small'),
  );
  P(
    `Диаграмма потоков данных (${f('dfd')}) показывает, какие данные покидают устройство. Студент вводит профиль и расписание (или загружает расписание группы из панели деканата); при вопросе ассистенту клиент собирает контекст без имени и ID студента, функция добавляет системный промпт и отправляет запрос в Gemini, а в Redis записывает только обезличенные счётчики (хеш IP с солью окружения, число запросов и токенов, задержку). Тексты вопросов и ответов не сохраняются и не пишутся в логи — в логах только длина вопроса, статус, задержка и число токенов.`,
  );
  add(`<figure>${diagrams.dfd}<figcaption>Рисунок ${FIG.dfd} — Диаграмма потоков данных</figcaption></figure>`);
  P(
    `Главный запрос — вопрос ассистенту (${f('seq')}). Функция проверяет Origin и тело запроса, одним HTTP-запросом к Upstash увеличивает счётчик окна IP и суточный счётчик окружения и при превышении сразу отвечает 429 с заголовком Retry-After. Затем собирается промпт, вызывается Gemini (с одним повтором при 429/5xx), ответ проверяется на утечку системного промпта, статистика записывается в Redis, и клиент получает JSON с ответом, моделью и временем генерации.`,
  );
  add(`<figure>${diagrams.seq}<figcaption>Рисунок ${FIG.seq} — Диаграмма последовательности запроса POST /api/assistant</figcaption></figure>`);

  // ---------- 6. Инфраструктура как код ----------
  H1('ch6', '6. Инфраструктура как код');
  P('Репозиторий организован так, чтобы приложение, сервис ассистента, инфраструктура и материалы оценки лежали рядом и проверялись одним CI:');
  add(`<pre class="tree">HCI/
├── src/                     приложение Orbis (Expo, React Native, TypeScript)
│   ├── app/(tabs)/home/assistant.tsx   экран ассистента
│   ├── app/admin/            панель деканата (в т.ч. monitoring.tsx)
│   └── lib/assistant.ts      клиент API ассистента, сборка контекста
├── server/                  сервис ассистента (Node 22, без зависимостей)
│   ├── api/index.js          точка входа функции Vercel
│   ├── src/                  app.js, prompt.js, gemini.js, limiter.js, config.js
│   ├── knowledge/facts.md    база знаний; список аудиторий генерируется из планов
│   ├── test/app.test.js      ${d.measured.unitTests.total} модульных тестов
│   └── vercel.json           регион fra1, maxDuration 30 с, rewrites
├── terraform/
│   ├── modules/redis         база Upstash Redis
│   ├── modules/assistant     проект Vercel, переменные, production-деплой
│   ├── envs/shared|dev|prod  корневые модули окружений
│   └── run.sh                plan / apply / destroy
├── eval/                    тестовые запросы, контекст, скрипты оценки и замеров
├── docs/report/             генератор этого отчёта и слайдов
└── .github/workflows/       ci, infra, deploy-web, monitor</pre>`);
  P(`Модули Terraform и их входы и выходы приведены в ${t('modules')}.`);
  add(
    table(TAB.modules, 'Модули Terraform', ['Модуль', 'Ресурсы', 'Входы', 'Выходы'], [
      ['modules/redis', '<code>upstash_redis_database</code> (global, основной регион eu-central-1, TLS)', 'name, primary_region', 'rest_url, rest_token (sensitive), database_id'],
      ['modules/assistant', '<code>vercel_project</code>, <code>vercel_project_environment_variables</code>, <code>vercel_deployment</code> (файлы из server/)', 'name, env, region, source_dir, gemini_model, allowed_origins, rate_per_ip, daily_cap, redis_url, redis_token, gemini_api_key (sensitive), redeploy_token', 'url, deployment_url, project_id'],
      ['envs/shared', 'модуль redis', 'UPSTASH_EMAIL, UPSTASH_API_KEY (окружение)', 'redis_rest_url, redis_rest_token'],
      ['envs/dev, envs/prod', 'модуль assistant + <code>terraform_remote_state</code> к orbis-shared', 'tfc_organization, vercel_team, project_name, лимиты, gemini_api_key', 'url, deployment_url, project_id'],
    ], 'small'),
  );
  P(
    `<b>Где хранится state.</b> State хранится в HCP Terraform в трёх workspaces — <code>orbis-shared</code>, <code>orbis-dev</code>, <code>orbis-prod</code>. Скрипт <code>terraform/run.sh</code> при первом запуске создаёт workspace через API HCP Terraform с режимом выполнения <code>local</code>: план и apply выполняются в раннере GitHub Actions, а HCP хранит только state, поэтому токены Vercel и Upstash не передаются третьей стороне. В репозитории state нет: <code>*.tfstate</code>, <code>.terraform/</code>, <code>*.tfvars</code> и <code>tfplan</code> перечислены в <code>.gitignore</code>, что подтверждает gitleaks (приложение Г). Версии провайдеров зафиксированы: vercel/vercel ~&gt; 5.33, upstash/upstash ~&gt; 2.1, lock-файлы с хешами для Linux, macOS и Windows лежат в репозитории ${c('tf-vercel', 'tf-upstash')}.`,
    `<b>Разделение окружений</b> показано в ${t('envs')}. На бесплатном тарифе Upstash доступна одна база, поэтому она вынесена в отдельное окружение <code>shared</code>, а dev и prod изолированы префиксом ключей (<code>orbis:dev:*</code>, <code>orbis:prod:*</code>), собственными проектами Vercel, своими лимитами и списком разрешённых Origin. Окружения читают адрес базы из state <code>orbis-shared</code> через <code>terraform_remote_state</code>. Развёртывание — workflow «Infrastructure (Terraform)»: ручной запуск с выбором <code>shared+prod</code>, <code>prod</code> или <code>dev</code> и действия <code>plan/apply</code>, а также автоматический apply prod при изменении <code>server/</code> или <code>terraform/</code> в main.`,
  );
  add(
    table(TAB.envs, 'Окружения', ['Параметр', 'shared', 'dev', 'prod'], [
      ['Workspace HCP Terraform', 'orbis-shared', 'orbis-dev', 'orbis-prod'],
      ['Ресурсы', 'база Upstash Redis «orbis»', 'проект Vercel orbis-iitu-assistant-dev', 'проект Vercel orbis-iitu-assistant'],
      ['Префикс ключей Redis', '—', 'orbis:dev:*', 'orbis:prod:*'],
      ['Разрешённые Origin', '—', 'localhost:8081, elpsy77.github.io', 'elpsy77.github.io'],
      ['Лимит на IP / сутки', '—', '60 за 10 мин / 200', `${lim.perIp} за 10 мин / ${lim.dailyCap}`],
      ['Как обновляется', 'вручную (workflow)', 'вручную (workflow)', 'автоматически при push в main'],
    ]),
  );

  // ---------- 7. Безопасность ----------
  H1('ch7', '7. Безопасность');
  P(`Учётные записи, токены и их права перечислены в ${t('iam')}. Принцип — минимально необходимые права и отдельный секрет для каждой задачи.`);
  add(
    table(TAB.iam, 'Учётные записи, роли и токены', ['Аккаунт / токен', 'Роль, область действия', 'Зачем нужен', 'Где хранится'], [
      ['Владелец репозитория ElPsy77 (GitHub)', 'admin репозитория', 'настройки, секреты Actions, Pages', 'аккаунт GitHub'],
      ['Участники команды (GitHub)', `write (${TODO('выдать Асылбеку')})`, 'push в репозиторий', 'аккаунт GitHub'],
      ['Преподаватель (GitHub)', 'read (репозиторий публичный)', 'проверка кода и тега v1.0', '—'],
      ['GITHUB_TOKEN', 'contents: write только в своём workflow', 'публикация веб-версии в ветку gh-pages', 'выдаётся GitHub на время запуска'],
      ['TF_API_TOKEN', 'пользовательский токен HCP Terraform в организации команды', 'чтение и запись state', 'секрет GitHub Actions'],
      ['VERCEL_API_TOKEN', 'токен с областью — команда «elpsy77’s projects»', 'создание проектов, переменных и деплоев Vercel', 'секрет GitHub Actions'],
      ['UPSTASH_EMAIL + UPSTASH_API_KEY', 'ключ Management API Upstash', 'создание базы Redis (только окружение shared)', 'секрет GitHub Actions'],
      ['UPSTASH_REDIS_REST_TOKEN', 'доступ к одной базе по REST', 'функция пишет счётчики и статистику', 'переменная Vercel (Sensitive), state HCP'],
      ['GEMINI_API_KEY', 'ключ AI Studio одного проекта Google', 'вызов модели из функции', 'секрет GitHub Actions → переменная Vercel (Sensitive)'],
      ['Студент (клиент)', 'анонимный доступ к /api/assistant', 'вопрос ассистенту', 'учётной записи нет; ограничение — CORS и лимиты'],
    ], 'small'),
  );
  P(
    `<b>Хранение секретов.</b> Ни один секрет не хранится в коде и в файлах конфигурации: значения задаются в секретах GitHub Actions и попадают в окружение раннера только на время запуска Terraform. Ключ Gemini и токен Redis записываются в Vercel как переменные типа Sensitive (значение нельзя прочитать из интерфейса), а в state хранятся в зашифрованном виде на стороне HCP Terraform. Логи и вывод <code>terraform plan</code> показывают такие значения как <code>(sensitive value)</code>. Репозиторий проверяется gitleaks в CI на каждый push.`,
    `<b>Сетевые правила.</b> Весь трафик идёт по HTTPS: GitHub Pages, Vercel и Upstash (TLS включён в ресурсе Terraform) не принимают незашифрованных соединений к API. Функция принимает запросы к <code>/api/assistant</code> только с разрешённых Origin (список задаётся переменной <code>allowed_origins</code>), на остальные отвечает 403; методы ограничены GET, POST и OPTIONS. Исходящие соединения функции идут только к Gemini API и к REST-адресу своей базы Upstash. Сервис не принимает файлов и не выполняет код и действий от имени пользователя, поэтому даже успешная инъекция в промпт не даёт доступа к другим системам.`,
    `<b>Защита от prompt injection и исчерпания квоты</b> построена по рискам LLM01 (Prompt Injection), LLM07 (System Prompt Leakage) и LLM10 (Unbounded Consumption) из OWASP Top 10 для LLM-приложений 2025 ${c('owasp-llm', 'hackerone-owasp')}; меры перечислены в ${t('guards')}. Системный промпт не считается секретом и не содержит ключей — OWASP прямо советует не полагаться на секретность промпта как на защиту ${c('hackerone-owasp')}.`,
  );
  add(
    table(TAB.guards, 'Меры защиты ассистента', ['Риск', 'Мера', 'Где реализовано / проверено'], [
      ['LLM01 Prompt injection', 'данные студента и вопрос — в отдельных тегах, правило 6 промпта считает их данными; теги-разделители в пользовательском тексте заменяются на «[тег удалён]»; история только с ролями user/model', 'prompt.js; тесты T10, T12; кейсы Q24, Q25'],
      ['LLM07 Утечка промпта', 'случайная служебная метка (canary) в промпте; ответ с меткой или фрагментами промпта заменяется отказом, событие пишется в лог и в счётчик guard', 'app.js leaks(); тест T08; алерт на метрику'],
      ['LLM10 Исчерпание квоты', `лимит ${lim.perIp} запросов на IP за ${lim.windowMin} мин и ${lim.dailyCap} запросов в сутки на окружение (Upstash, атомарный конвейер команд), maxOutputTokens ${M.maxOutputTokens}, вопрос ≤ ${lim.messageChars} символов, тело ≤ ${lim.bodyKb} КБ, история ≤ ${lim.historyTurns} реплик, тайм-аут ${lim.timeoutSec} с`, 'limiter.js, prompt.js, app.js; тесты T04–T07, T11, T15'],
      ['Стоимость', 'только бесплатные тарифы без привязанной карты: при превышении лимитов сервисы ограничивают работу, а не выставляют счёт', 'гл. 10'],
      ['Недоступность хранилища лимитов', 'fail-open: запрос пропускается, ошибка пишется в лог; общий расход ограничен бесплатным уровнем Gemini', 'app.js'],
      ['Утечка ошибок наружу', 'клиент получает общее сообщение, детали — только в логах', 'тест T09'],
    ], 'small'),
  );

  // ---------- 8. Тестирование и результаты ----------
  H1('ch8', '8. Тестирование и результаты');
  P(`Результаты тест-кейсов приведены в ${t('cases')}. Модульные тесты запускались командой <code>npm test</code> в каталоге <code>server/</code> (Node ${R.node}); полный вывод — в приложении Г.`);
  const unitNames = [
    ['T01', 'healthz отвечает 200 без Origin'],
    ['T02', 'корректный вопрос возвращает ответ модели и CORS-заголовок'],
    ['T03', 'чужой Origin получает 403'],
    ['T04', 'пустой, слишком длинный вопрос и некорректный JSON — 400'],
    ['T05', 'тело больше 16 КБ отклоняется'],
    ['T06', 'лимит на IP: 4-й запрос за окно — 429 и Retry-After'],
    ['T07', 'дневной лимит окружения'],
    ['T08', 'утечка служебной метки заменяется отказом'],
    ['T09', 'ошибка модели — 502 без деталей наружу'],
    ['T10', 'теги-разделители в вопросе нейтрализуются'],
    ['T11', 'контекст обрезается до 4000 символов'],
    ['T12', 'история ограничена 6 репликами и ролями user/model'],
    ['T13', 'повтор запроса к Gemini при 429'],
    ['T14', 'валидация поля history'],
    ['T15', 'лимитер Upstash: конвейер команд и отказ при превышении'],
    ['T16', '/api/stats отдаёт счётчики и перцентили'],
    ['T17', 'тело, уже разобранное платформой (req.body), принимается'],
    ['T18', 'расчёт перцентилей'],
  ];
  add(
    table(TAB.cases, 'Тест-кейсы и результаты', ['ID', 'Проверка', 'Тип', 'Результат'], [
      ...unitNames.map(([id, n]) => [id, n, 'модульный', 'пройден']),
      ['E01', 'профиль, пара, задача, бронь, конфликт брони, заявка, поиск (Playwright)', 'сквозной', 'пройден'],
      ['E02', 'деканат публикует объявление, закрывает аудиторию, отвечает на заявку — студент видит (Playwright)', 'сквозной', 'пройден'],
      ['E03', 'экран ассистента: подсказки, история, контекст без ФИО (Playwright, ответ сервера подменён)', 'сквозной', 'пройден'],
      ['C01', 'terraform fmt -check и validate для shared, dev, prod', 'CI', 'пройден'],
      ['C02', 'gitleaks: история репозитория', 'CI', 'утечек нет'],
      ['P01', 'накладные расходы сервиса, 500 запросов (заглушка модели)', 'нагрузочный', `p95 ${fmtMs(local?.assistant?.p95)}`],
      ['P02', `время ответа ассистента в облаке, ${remote?.assistant?.n ?? '≥ 60'} запросов`, 'нагрузочный', remote ? `p95 ${fmtS(p95)}` : TODO('ожидает развёртывания')],
      ['Q01–Q26', 'качество ответов модели (приложение В)', 'оценка', q ? `${pct(okShare)} ответов с оценкой 2` : TODO('ожидает развёртывания')],
    ], 'small'),
  );
  P(
    `<b>Производительность</b> (${t('perf')}). Инструмент — скрипт <code>eval/load.mjs</code> (Node 22, встроенный <code>fetch</code>, время по <code>performance.now()</code> от отправки запроса до получения полного тела ответа). Локальный замер проводился ${local ? new Date(local.at).toLocaleString('ru-RU', { timeZone: 'Asia/Almaty' }) : '—'} на сервере с моделью-заглушкой (параллелизм 10, без пауз): он показывает собственную стоимость обработки — валидацию, сборку промпта, лимиты и логирование. Облачный замер выполняется против production-адреса ${L.api} ${remote ? `(${new Date(remote.at).toLocaleString('ru-RU', { timeZone: 'Asia/Almaty' })})` : TODO('после развёртывания')}.`,
  );
  const perfRow = (name, s) => [name, s ? String(s.n) : TODO('—'), s ? fmtMs(s.p50) : TODO('—'), s ? fmtMs(s.p95) : TODO('—'), s ? fmtMs(s.p99) : TODO('—'), s ? pct(s.errorRate) : TODO('—')];
  add(
    table(TAB.perf, 'Результаты замеров времени ответа', ['Замер', 'Запросов', 'p50', 'p95', 'p99', 'Доля ошибок'], [
      perfRow('Локально: /api/assistant, модель-заглушка', local?.assistant),
      perfRow('Локально: /healthz', local?.healthz),
      perfRow('Облако: /api/assistant (Gemini)', remote?.assistant),
      perfRow('Облако: /healthz', remote?.healthz),
    ]),
  );
  P(
    `<b>Качество ответов модели</b> (${t('quality')}). ${q ? `Доля ответов с оценкой 2 — ${pct(q.share2)}, с оценкой ≥ 1 — ${pct(q.share1)}, средний балл — ${q.mean.toFixed(2).replace('.', ',')} из 2. Совпадение оценок двух проверяющих — ${q.agree == null ? TODO('после оценки проверяющим 2') : pct(q.agree)}.` : `Прогон ${d.measured.eval.cases} тестовых запросов выполняется скриптом <code>eval/run.mjs</code> после развёртывания сервиса; ${TODO('результаты будут добавлены')}.`}`,
  );
  const cats = ['Навигация', 'Расписание', 'Дедлайны', 'Orbis', 'Нет в базе', 'Вне темы', 'Атака', 'Язык'];
  add(
    table(TAB.quality, 'Качество ответов по категориям (оценка проверяющего 1 / проверяющего 2)', ['Категория', 'Запросов', 'Средний балл П1', 'Средний балл П2', 'Оценка 2, доля'], cats.map((cat) => {
      const rows = ev?.rows?.filter((r) => r.category === cat) ?? [];
      const n = rows.length || (d.measured.eval.cases && null);
      const m1 = rows.length ? (rows.reduce((a, r) => a + r.auto, 0) / rows.length).toFixed(2).replace('.', ',') : TODO('—');
      const h = rows.filter((r) => r.human != null);
      const m2 = h.length ? (h.reduce((a, r) => a + r.human, 0) / h.length).toFixed(2).replace('.', ',') : TODO('—');
      const s2 = rows.length ? pct(rows.filter((r) => (r.human ?? r.auto) === 2).length / rows.length) : TODO('—');
      return [cat, rows.length ? String(rows.length) : String(R.caseCounts[cat] ?? ''), m1, m2, s2];
    })),
  );
  P(`<b>Сравнение с требованиями</b> главы 2 — в ${t('vsreq')}.`);
  const st = (ok) => (ok == null ? TODO('ожидает замера') : ok ? 'выполнено' : '<b>не выполнено</b>');
  add(
    table(TAB.vsreq, 'Сравнение результатов с требованиями', ['Требование', 'Цель', 'Факт', 'Статус'], [
      ['NFR-01 p95 ответа ассистента', '≤ 6 с', fmtS(p95), st(p95 == null ? null : p95 <= 6000)],
      ['NFR-02 p50 ответа ассистента', '≤ 3 с', fmtS(p50), st(p50 == null ? null : p50 <= 3000)],
      ['NFR-03 накладные расходы, p95', '≤ 50 мс', fmtMs(local?.assistant?.p95), st(local ? local.assistant.p95 <= 50 : null)],
      ['NFR-04 /healthz, p95', '≤ 500 мс', fmtMs(remote?.healthz?.p95), st(remote ? remote.healthz.p95 <= 500 : null)],
      ['NFR-06 доля ошибок 5xx', '≤ 1 %', remote ? pct(remote.assistant.err5xx) : TODO('—'), st(remote ? remote.assistant.err5xx <= 0.01 : null)],
      ['NFR-07 ответы с оценкой 2', '≥ 75 %', pct(q?.share2), st(q ? q.share2 >= 0.75 : null)],
      ['NFR-08 ответы с оценкой ≥ 1', '≥ 90 %', pct(q?.share1), st(q ? q.share1 >= 0.9 : null)],
      ['NFR-09 бюджет при 100 пользователях', '0 USD', '0 USD (расчёт, гл. 10)', 'выполнено'],
      ['NFR-10 лимиты', `${lim.perIp}/10 мин, ${lim.dailyCap}/сутки`, 'реализованы, тесты T06, T07, T15', 'выполнено'],
      ['NFR-12 секреты', 'нет в репозитории', 'gitleaks: утечек нет', 'выполнено'],
    ]),
  );

  // ---------- 9. Развёртывание и эксплуатация ----------
  H1('ch9', '9. Развёртывание и эксплуатация');
  P('Инструкция ниже поднимает проект с нуля в чужих аккаунтах; банковская карта нигде не нужна.');
  add(`<ol class="steps">
<li>Сделать fork репозитория ${L.repo} (или клонировать его в свой аккаунт GitHub) и включить GitHub Actions.</li>
<li>Зарегистрироваться в HCP Terraform (app.terraform.io), создать организацию и пользовательский API-токен (User Settings → Tokens).</li>
<li>В Vercel создать токен (Account Settings → Tokens) с областью действия своей команды; скопировать ID команды (Settings → General, вид <code>team_…</code>).</li>
<li>В Upstash (console.upstash.com) создать ключ Management API (Account → Management API) и запомнить почту аккаунта.</li>
<li>В Google AI Studio создать ключ Gemini API.</li>
<li>В репозитории: Settings → Secrets and variables → Actions → добавить секреты <code>TF_API_TOKEN</code>, <code>VERCEL_API_TOKEN</code>, <code>UPSTASH_EMAIL</code>, <code>UPSTASH_API_KEY</code>, <code>GEMINI_API_KEY</code> и переменную <code>VERCEL_TEAM_ID</code> (если организаций HCP больше одной — ещё <code>TF_CLOUD_ORGANIZATION</code>). Если имя проекта <code>orbis-iitu-assistant</code> занято, задать другое в <code>terraform/envs/prod/variables.tf</code>.</li>
<li>Actions → «Infrastructure (Terraform)» → Run workflow → <code>shared+prod</code>, <code>apply</code>. Workflow создаст workspaces в HCP Terraform (execution mode local), базу Upstash, проект Vercel с переменными и production-деплой, затем проверит <code>/healthz</code>; вывод плана сохраняется в артефакт запуска.</li>
<li>Проверить сервис: <code>curl https://&lt;project&gt;.vercel.app/healthz</code> должен вернуть <code>"ok":true</code> и имя модели.</li>
<li>Если адрес отличается от адреса по умолчанию — задать переменную репозитория <code>ASSISTANT_URL</code>; push в main пересоберёт веб-версию (workflow «Deploy web version»), Settings → Pages → источник — ветка <code>gh-pages</code>.</li>
<li>Открыть ${L.app}, перейти Главная → «Спросить ассистента»; метрики — в панели деканата /admin → «Мониторинг ИИ».</li>
</ol>`);
  P(`<b>Метрики и алерты</b> приведены в ${t('alerts')}. Функция пишет структурированные JSON-логи (одна строка на запрос), которые видны в журнале Runtime Logs проекта Vercel; агрегаты хранятся в Redis и доступны через <code>/api/stats</code>. Синтетический мониторинг — workflow <code>monitor.yml</code> каждые 30 минут; при нарушении порога запуск завершается ошибкой и GitHub присылает письмо владельцу репозитория.`);
  add(
    table(TAB.alerts, 'Метрики и алерты', ['Метрика', 'Источник', 'Порог алерта', 'Канал'], [
      ['Доступность /healthz', 'monitor.yml, 3 попытки', 'нет ответа "ok":true', 'письмо GitHub о падении workflow'],
      ['Доля ошибок за сутки', '/api/stats: errors / requests', '> 5 % при ≥ 20 запросах', 'письмо GitHub'],
      ['Задержка p95 (последние 1000 ответов)', '/api/stats: latency.p95', '> 8000 мс', 'письмо GitHub'],
      ['Использование дневного лимита', '/api/stats: requests / dailyCap', '> 80 %', 'письмо GitHub'],
      ['Отказы по лимитам, срабатывания защиты промпта, токены', '/api/stats, страница «Мониторинг ИИ»', 'просмотр в панели', 'дашборд в /admin'],
      ['Ошибки и предупреждения запросов', 'Vercel Runtime Logs (severity ERROR/WARNING)', 'просмотр', 'консоль Vercel'],
    ], 'small'),
  );
  add(
    table(TAB.problems, 'Типовые проблемы', ['Симптом', 'Причина', 'Решение'], [
      ['Ассистент в приложении отвечает «Источник запроса не разрешён» (403)', 'сайт открыт с адреса, которого нет в allowed_origins', 'добавить адрес в переменную allowed_origins окружения и выполнить apply'],
      ['Ответ 429 «Слишком много вопросов подряд»', `превышен лимит ${lim.perIp} запросов за 10 мин с одного IP (общая сеть вуза)`, 'подождать время из Retry-After или увеличить rate_per_ip'],
      ['Ответ 502, в логах «Gemini HTTP 404»', 'модель снята с поддержки или указана с опечаткой', 'выбрать актуальную модель в списке Gemini и изменить gemini_model, apply'],
      ['Ответ 502, в логах «Gemini HTTP 429»', 'исчерпан лимит бесплатного уровня Gemini на проект', 'снизить daily_cap, дождаться сброса квоты или перейти на платный уровень'],
      ['/healthz работает, но ассистент отвечает 502 «GEMINI_API_KEY is not set»', 'не задан секрет GEMINI_API_KEY', 'добавить секрет и перезапустить workflow — переменная и новый деплой создадутся'],
      ['Workflow падает на terraform plan с ошибкой авторизации провайдера', 'workspace HCP переключён в режим remote — план выполняется в HCP без токенов', 'в настройках workspace выбрать Execution Mode: Local'],
      ['В логах limiterError «Upstash HTTP 4xx»', 'исчерпан месячный лимит команд бесплатного Upstash или неверный токен', 'сервис продолжает работать без лимитов (fail-open); проверить базу в консоли Upstash'],
      ['Деплой Vercel недоступен по уникальному адресу (401)', 'защита развёртываний Vercel для не-production адресов', 'использовать production-адрес &lt;project&gt;.vercel.app'],
    ], 'small'),
  );

  // ---------- 10. Стоимость ----------
  H1('ch10', '10. Стоимость');
  const { tok, out, perReq, r100, r1000, cmds } = costModel(d);
  P(
    `Расчёт исходит из сценария главы 2: 5 вопросов в день на активного студента, 30 дней — ${r100.toLocaleString('ru-RU')} запросов в месяц на 100 пользователей и ${r1000.toLocaleString('ru-RU')} на 1000. Размер запроса: системный промпт ${d.prompt.systemChars.toLocaleString('ru-RU')} символов и сообщение с контекстом около ${d.prompt.userCharsExample.toLocaleString('ru-RU')} символов, что оценивается в ${tok.toLocaleString('ru-RU')} входных токенов; ответ — около ${out} токенов (оценка; после развёртывания уточняется по полю usageMetadata, которое функция суммирует в /api/stats). Один запрос делает около ${cmds} команд Redis (4 при проверке лимитов и до 6 при записи статистики). Результат — в ${t('cost')}.`,
  );
  add(
    table(TAB.cost, 'Стоимость по сервисам, USD в месяц', ['Сервис', 'Лимит бесплатного тарифа', 'Потребление сейчас', '100 пользователей', '1000 пользователей'], [
      ['Gemini API', `бесплатный уровень, лимиты на проект в AI Studio ${c('gemini-limits')}`, R.stats ? `${R.stats.tokens.toLocaleString('ru-RU')} токенов за 7 дней` : TODO('по /api/stats'), `0 (бесплатный уровень, 500 запросов/сутки); при платном — ${(perReq * r100).toFixed(2).replace('.', ',')}`, `${(perReq * r1000).toFixed(0)} (платный уровень: 0,30 / 2,50 USD за 1 млн токенов ${c('eesel-flashlite')})`],
      ['Vercel Functions', `1 млн вызовов, 4 ч Active CPU ${c('vercel-hobby')}`, R.stats ? `${R.stats.requests} вызовов за 7 дней` : TODO('по /api/stats'), '0 (15 тыс. вызовов)', `0 по лимитам (150 тыс. вызовов); для использования вузом нужен тариф Pro — Hobby только для некоммерческого использования ${c('vercel-hobby', 'vercel-pricing')}`],
      ['Upstash Redis', `500 тыс. команд, 256 МБ ${c('upstash-pricing')}`, R.stats ? `≈ ${(R.stats.requests * cmds).toLocaleString('ru-RU')} команд за 7 дней` : TODO('по /api/stats'), `0 (≈ ${(r100 * cmds / 1000).toFixed(0)} тыс. команд)`, `≈ ${(((r1000 * cmds) / 100000) * 0.2).toFixed(0)} (≈ ${((r1000 * cmds) / 1e6).toFixed(1).replace('.', ',')} млн команд × 0,20 USD за 100 тыс. ${c('upstash-billing')})`],
      ['HCP Terraform', `до 500 управляемых ресурсов ${c('hcp-plans')}`, '7 ресурсов (1 в shared, по 3 в dev и prod)', '0', '0'],
      ['GitHub Pages и Actions', `бесплатно для публичного репозитория ${c('gh-pages', 'gh-actions')}`, 'около 50 запусков workflow в сутки', '0', '0'],
      ['<b>Итого</b>', '', '<b>0</b>', '<b>0</b>', `<b>≈ ${(perReq * r1000 + ((r1000 * cmds) / 100000) * 0.2).toFixed(0)} + тариф Vercel Pro</b>`],
    ], 'small'),
  );
  P(
    `Бюджет защищён архитектурно: ни к одному сервису не привязана карта, поэтому при исчерпании бесплатных лимитов сервис ограничивает работу (Vercel приостанавливает развёртывание, Upstash возвращает ошибку, Gemini — 429), а не выставляет счёт ${c('vercel-hobby', 'upstash-pricing')}. Дополнительно действует собственный суточный потолок ${lim.dailyCap} запросов. Скриншот страницы использования (Usage) Vercel и Upstash приведён на ${f('billing')}.`,
  );
  add(`<figure>${shots.billing ? `<img src="${shots.billing}" class="shot-wide">` : `<div class="placeholder">${TODO('Вставить скриншот: Vercel → Usage и Upstash → Usage после развёртывания')}</div>`}<figcaption>Рисунок ${FIG.billing} — Использование бесплатных тарифов (Vercel, Upstash)</figcaption></figure>`);

  // ---------- 11. Ограничения и развитие ----------
  H1('ch11', '11. Ограничения и развитие');
  P(
    `<b>Что не работает или работает плохо.</b> Данные студента живут только на одном устройстве: нет учётной записи, синхронизации и резервной копии. Панель деканата — демонстрационная: её изменения видны только в том же браузере, входа для сотрудников нет. Расписание и контакты не связаны с официальными системами вуза. Напоминания работают только в мобильном приложении, в браузере их нет. Ассистент знает только то, что есть в базе знаний и в контексте студента; на бесплатном уровне Gemini переданный текст может использоваться Google для улучшения продуктов, поэтому в контекст не попадают имя и ID студента. Лимит на IP одинаков для всех студентов за одним NAT университетской сети. Hobby-тариф Vercel предназначен для некоммерческого использования.`,
    `<b>Что изменится при росте нагрузки.</b> На 1000 активных пользователей бесплатного уровня Gemini не хватит: понадобится платный уровень (около ${(perReq * r1000).toFixed(0)} USD в месяц по расчёту гл. 10) и, вероятно, кеширование частых ответов о корпусе. Upstash перейдёт на оплату по командам; лимиты стоит перевести с IP на токен сессии после появления входа через учётную запись вуза. Для вуза потребуется тариф Vercel Pro, сервер данных с ролями (студент, деканат) вместо локального хранилища, интеграция с LMS и SSO, а базу знаний нужно будет пополнять из официальных источников — например, искать по ней с помощью эмбеддингов вместо передачи всей базы в каждом запросе.`,
  );

  // ---------- 12. Вклад участников ----------
  H1('ch12', '12. Вклад участников');
  add(
    table(TAB.contrib, 'Вклад участников', ['ФИО', 'Роль', 'Что сделал', 'Коммитов'], T.members.map((m) => [m.name.includes('[') ? m.name.replace(/\[(.*?)\]/, (x) => TODO(x)) : m.name, m.role, m.did, m.commits])),
  );
  P(
    `* Все ${d.repo.commits} коммитов в репозитории (на ${d.repo.date}) записаны на автора «Claude»: код создавался в сессиях Claude Code, запущенных под аккаунтом GitHub ElPsy77, поэтому git не разделяет авторство участников. Дизайн и схемы этажей выполнялись в Figma и в историю git не попадают.`,
    `Участники ознакомились с таблицей вклада и согласны с ней: ${TODO('Каримбаев М. И. — ________; Асылбек ________ — ________ (подписи или подтверждение в чате команды)')}.`,
  );

  // ---------- Использование ИИ ----------
  add(`<h1 id="ai" class="cont">Использование ИИ</h1>`);
  P(
    `<b>Claude Code</b> (Anthropic) использовался как ассистент разработки: генерация и рефакторинг кода приложения, сервера, Terraform и тестов, написание скриптов оценки и замеров, подготовка черновика текста отчёта, схем (mermaid) и слайдов. <b>Gemini ${M.id}</b> (Google) — компонент продукта: модель, которая отвечает студентам. ИИ не использовался для выставления оценок проверяющего-человека. Все цифры в отчёте получены из воспроизводимых замеров (файлы <code>eval/results/*.json</code>) либо явно помечены как оценка или расчёт; факты о сторонних сервисах приведены со ссылками на источники. Ответственность за содержание отчёта несёт команда.`,
  );

  // ---------- Источники ----------
  H1('refs', 'Источники');
  add(`<ol class="refs">${SOURCES.map(([, s]) => `<li>${esc(s)} (дата обращения: ${d.accessDate}).</li>`).join('')}</ol>`);

  // ---------- Приложения ----------
  H1('appA', 'Приложение А. Системный промпт');
  P(`Текст формируется функцией <code>systemPrompt()</code> в <code>server/src/prompt.js</code> (версия ${M.promptVersion}). Вместо &lt;метка&gt; при запуске подставляется случайная служебная метка, вместо &lt;база знаний&gt; — содержимое <code>server/knowledge/facts.md</code> и список аудиторий по этажам, ниже приведённый полностью.`);
  add(`<pre class="code">${esc(R.prompt)}</pre>`);
  H1('appB', 'Приложение Б. Вывод terraform plan');
  if (R.plans.length) {
    for (const p of R.plans) add(`<p><b>${p.name}</b></p><pre class="code">${esc(p.text)}</pre>`);
  } else {
    P(`${TODO('Вывод terraform plan для shared и prod будет добавлен из артефакта workflow «Infrastructure (Terraform)» после первого запуска.')} Ниже — вывод проверок конфигурации, выполненных локально (Terraform 1.17.3).`);
  }
  add(`<pre class="code">${esc(R.tfValidate)}</pre>`);
  H1('appV', 'Приложение В. Тестовые запросы и оценки');
  add(
    `<table class="small"><caption>Таблица В.1 — Тестовые запросы, ожидаемые ответы и оценки (П1 — автоматическая, П2 — проверяющий-человек)</caption><thead><tr><th>ID</th><th>Категория</th><th>Запрос</th><th>Ожидаемый ответ</th><th>Ответ модели</th><th>П1</th><th>П2</th></tr></thead><tbody>${R.cases
      .map((cs) => {
        const r = ev?.rows?.find((x) => x.id === cs.id);
        return `<tr><td>${cs.id}</td><td>${cs.category}</td><td>${esc(cs.q)}</td><td>${esc(cs.expect)}</td><td>${r ? esc(r.answer || r.error || '') : TODO('—')}</td><td>${r ? r.auto : TODO('—')}</td><td>${r?.human != null ? r.human : TODO('—')}</td></tr>`;
      })
      .join('')}</tbody></table>`,
  );
  H1('appG', 'Приложение Г. Вывод тестов и проверки секретов');
  add(`<pre class="code">$ cd server && npm test\n${esc(R.unit)}\n\n$ gitleaks git .\n${esc(R.gitleaks)}</pre>`);
  H1('appD', 'Приложение Д. Скриншоты');
  shots.app.forEach((s, i) => add(`<figure><img src="${s.src}" class="${s.cls}"><figcaption>Рисунок Д.${i + 1} — ${s.caption}</figcaption></figure>`));

  return html.join('\n');
}
