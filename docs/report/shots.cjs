// Скриншоты приложения для приложения Д отчёта и слайдов (живая веб-версия).
const { chromium, devices } = require('playwright');
const path = require('path');
const B = process.env.B || 'https://elpsy77.github.io/HCI';
const out = (n) => path.join(__dirname, 'shots', n);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const vis = (t) => p.getByText(t).locator('visible=true').first();
  await p.goto(B + '/'); await p.waitForTimeout(3000);
  await p.getByPlaceholder('Имя').fill('Айдана');
  await p.getByPlaceholder('Например, SE-2201').fill('SE-2203');
  await vis('Начать с примером данных').click(); await p.waitForTimeout(2500);
  await p.screenshot({ path: out('home.png') });
  for (const [route, name] of [['/schedule', 'schedule'], ['/tasks', 'tasks'], ['/map', 'map'], ['/map/free', 'free'], ['/profile/request/new', 'request'], ['/home/assistant', 'assistant']]) {
    await p.goto(B + route); await p.waitForTimeout(2500);
    await p.screenshot({ path: out(name + '.png') });
  }
  const d = await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
  const a = await d.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(B + '/admin'); await a.waitForTimeout(3000);
  await a.screenshot({ path: out('admin.png') });
  console.log('errors', errs);
  await b.close();
})();
