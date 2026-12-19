// Демо-видео до 90 с: [VIDEO_LANG=en] node docs/report/video.cjs → docs/report/out/demo[-en].webm (затем ffmpeg → mp4)
// Сначала макеты из Figma (docs/report/figma), затем запись живой веб-версии.
// Подписи добавляются поверх страницы и не являются частью приложения.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const B = process.env.B || 'https://elpsy77.github.io/HCI';
const EN = process.env.VIDEO_LANG === 'en';
const OUT = path.join(__dirname, 'out');
const n = JSON.parse(fs.readFileSync(path.join(OUT, 'numbers.json'), 'utf8'));

const L = EN
  ? {
      sub: 'A mobile assistant for IITU students with a cloud AI assistant',
      figmaTitle: '1. Design in Figma',
      figmaSub: '52 screens + a low-vision version, a design system (UI kit)',
      mvpTitle: '2. From mock-up to a working MVP',
      mvpSub: ['Expo + React Native + TypeScript, one codebase for web (PWA) and mobile', 'Data on the device, a demo dean’s office panel, a cloud AI assistant'],
      profile: 'The profile is created on the device — no server registration',
      home: 'Home: next class, tasks, entry to the assistant',
      schedule: 'Group timetable: day and week, free slots',
      tasks: 'Deadlines with subtasks and reminders',
      map: 'Plans of the 10 floors of the main building',
      free: 'Rooms free right now and booking without conflicts',
      request: 'Request to the dean’s office: certificate, retake, transfer',
      assistant: 'AI assistant (Gemini via a Vercel function) uses the timetable without name or ID',
      admin: 'Demo dean’s office panel: announcements, group timetables, requests',
      monitoring: 'AI monitoring: requests, errors, p50/p95, tokens — from /api/stats',
      thanks: 'Thank you!',
    }
  : {
      sub: 'Помощник студента МУИТ с облачным ИИ-ассистентом',
      figmaTitle: '1. Макет в Figma',
      figmaSub: '52 экрана + версия для слабовидящих, дизайн-система (UI kit)',
      mvpTitle: '2. От макета к работающему MVP',
      mvpSub: ['Expo + React Native + TypeScript: один код для веба (PWA) и телефона', 'Данные на устройстве, демо-панель деканата, облачный ИИ-ассистент'],
      profile: 'Профиль создаётся на устройстве — без регистрации на сервере',
      home: 'Главная: следующее занятие, задачи, вход к ассистенту',
      schedule: 'Расписание группы: день и неделя, свободные окна',
      tasks: 'Дедлайны с подзадачами и напоминаниями',
      map: 'Планы 10 этажей главного корпуса',
      free: 'Свободные аудитории сейчас и бронирование без конфликтов',
      request: 'Заявка в деканат: справка, пересдача, перевод',
      assistant: 'ИИ-ассистент (Gemini через функцию Vercel) учитывает расписание без ФИО и ID',
      admin: 'Демо-панель деканата: объявления, расписание групп, заявки',
      monitoring: 'Мониторинг ИИ: запросы, ошибки, p50/p95, токены — из /api/stats',
      thanks: 'Спасибо!',
    };

const BG = 'margin:0;height:100vh;box-sizing:border-box;background:#1B1F3B;color:#fff;font-family:Calibri,Arial,sans-serif';
const card = (title, lines) => `<html><body style="${BG};display:flex;flex-direction:column;justify-content:center;padding:0 90px">
<div style="font-size:54px;font-weight:700;font-family:Cambria,Georgia,serif">${title}</div>
${lines.map((l) => `<div style="font-size:26px;margin-top:18px;color:#EEF1FF">${l}</div>`).join('')}</body></html>`;
const img = (f) => `data:image/png;base64,${fs.readFileSync(path.join(__dirname, 'figma', f)).toString('base64')}`;
const figmaCard = () => `<html><body style="${BG};padding:34px 60px">
<div style="font-size:40px;font-weight:700;font-family:Cambria,Georgia,serif">${L.figmaTitle}</div>
<div style="font-size:22px;color:#EEF1FF;margin:6px 0 22px">${L.figmaSub}</div>
<div style="display:flex;gap:22px;align-items:flex-start">
${['kit.png', 'home.png', 'schedule.png', 'tasks.png'].map((f) => `<img src="${img(f)}" style="height:470px;border-radius:14px;background:#fff">`).join('')}
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: OUT, size: { width: 1280, height: 720 } } });
  const p = await ctx.newPage();
  const wait = (ms) => p.waitForTimeout(ms);
  const caption = (t, bottom = 28) =>
    p.evaluate(([t, bottom]) => {
      let el = document.getElementById('__cap');
      if (!el) {
        el = document.createElement('div');
        el.id = '__cap';
        el.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:99999;background:rgba(27,31,59,.92);color:#fff;font:600 22px Calibri,Arial,sans-serif;padding:12px 22px;border-radius:12px;max-width:1100px;text-align:center;pointer-events:none';
        document.body.appendChild(el);
      }
      el.style.bottom = bottom + 'px';
      el.textContent = t;
    }, [t, bottom]);
  const go = async (route, t, ms = 3800) => {
    await p.goto(B + route);
    await wait(1600);
    await caption(t);
    await wait(ms);
  };
  const vis = (t) => p.getByText(t).locator('visible=true').first();

  await p.setContent(card('Orbis', [L.sub, 'CloudFP', n.links.app]));
  await wait(3500);
  await p.setContent(figmaCard());
  await wait(7000);
  await p.setContent(card(L.mvpTitle, L.mvpSub));
  await wait(4500);

  await p.goto(B + '/');
  await wait(2200);
  await caption(L.profile);
  await p.getByPlaceholder('Имя').pressSequentially('Айдана', { delay: 60 });
  await p.getByPlaceholder('Например, SE-2201').pressSequentially('SE-2203', { delay: 60 });
  await wait(600);
  await vis('Начать с примером данных').click();
  await wait(1600);
  await caption(L.home);
  await wait(3800);

  await go('/schedule', L.schedule);
  await go('/tasks', L.tasks);
  await go('/map', L.map);
  await p.mouse.wheel(0, 300);
  await wait(1200);
  await go('/map/free', L.free);
  await go('/profile/request/new', L.request);

  await p.goto(B + '/home/assistant');
  await wait(1600);
  await caption(L.assistant, 110);
  await wait(1200);
  const input = p.getByLabel('Вопрос ассистенту');
  await input.click();
  await input.pressSequentially(EN ? 'Where is room 702?' : 'Где аудитория 702?', { delay: 70 });
  await wait(3000);

  await go('/admin', L.admin, 4000);
  await go('/admin/monitoring', L.monitoring, 3800);

  await p.setContent(card(L.thanks, [n.links.app, n.links.release, 'Vercel · Gemini · Upstash Redis · HCP Terraform · GitHub Actions']));
  await wait(3500);
  const v = p.video();
  await ctx.close();
  const file = await v.path();
  fs.renameSync(file, path.join(OUT, EN ? 'demo-en.webm' : 'demo.webm'));
  await b.close();
  console.log('ok');
})();
