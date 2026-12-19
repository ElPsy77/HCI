// Демо-видео до 90 с: node docs/report/video.cjs → docs/report/out/demo.webm (затем ffmpeg → mp4)
// Записывает живую веб-версию; подписи добавляются поверх страницы и не являются частью приложения.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const B = process.env.B || 'https://elpsy77.github.io/HCI';
const OUT = path.join(__dirname, 'out');
const n = JSON.parse(fs.readFileSync(path.join(OUT, 'numbers.json'), 'utf8'));

const card = (title, lines) => `<html><body style="margin:0;height:100vh;display:flex;flex-direction:column;justify-content:center;padding:0 90px;background:#1B1F3B;color:#fff;font-family:Calibri,Arial,sans-serif">
<div style="font-size:54px;font-weight:700;font-family:Cambria,Georgia,serif">${title}</div>
${lines.map((l) => `<div style="font-size:26px;margin-top:18px;color:#EEF1FF">${l}</div>`).join('')}</body></html>`;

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
  const go = async (route, t, ms = 4500) => {
    await p.goto(B + route);
    await wait(1800);
    await caption(t);
    await wait(ms);
  };
  const vis = (t) => p.getByText(t).locator('visible=true').first();

  await p.setContent(card('Orbis', ['Помощник студента МУИТ с облачным ИИ-ассистентом', `CloudFP · команда ${n.team.number}`, n.links.app]));
  await wait(4000);

  await p.goto(B + '/');
  await wait(2500);
  await caption('Профиль создаётся на устройстве — без регистрации на сервере');
  await p.getByPlaceholder('Имя').pressSequentially('Айдана', { delay: 70 });
  await p.getByPlaceholder('Например, SE-2201').pressSequentially('SE-2203', { delay: 70 });
  await wait(800);
  await vis('Начать с примером данных').click();
  await wait(1800);
  await caption('Главная: следующее занятие, задачи, вход к ассистенту');
  await wait(4500);

  await go('/schedule', 'Расписание группы: день и неделя, свободные окна');
  await go('/tasks', 'Дедлайны с подзадачами и напоминаниями');
  await go('/map', 'Планы 10 этажей главного корпуса');
  await p.mouse.wheel(0, 300);
  await wait(1500);
  await go('/map/free', 'Свободные аудитории сейчас и бронирование без конфликтов');
  await go('/profile/request/new', 'Заявка в деканат: справка, пересдача, перевод');

  await p.goto(B + '/home/assistant');
  await wait(1800);
  await caption('ИИ-ассистент (Gemini через функцию Vercel) учитывает расписание без ФИО и ID', 110);
  await wait(1500);
  const input = p.getByLabel('Вопрос ассистенту');
  await input.click();
  await input.pressSequentially('Где аудитория 702?', { delay: 80 });
  await wait(3500);

  await go('/admin', 'Демо-панель деканата: объявления, расписание групп, заявки', 5000);
  await go('/admin/monitoring', 'Мониторинг ИИ: запросы, ошибки, p50/p95, токены — из /api/stats', 4500);

  await p.setContent(card('Спасибо!', [n.links.app, n.links.release, 'Vercel · Gemini · Upstash Redis · HCP Terraform · GitHub Actions']));
  await wait(4000);
  const v = p.video();
  await ctx.close();
  const file = await v.path();
  fs.renameSync(file, path.join(OUT, 'demo.webm'));
  await b.close();
  console.log('ok');
})();
