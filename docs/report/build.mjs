// Сборка отчёта: node docs/report/build.mjs  →  docs/CloudFP_Команда<N>_Report.pdf
// Также сохраняет PNG схем и docs/report/out/numbers.json для слайдов.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SOURCES, matrixScores, costModel } from './content.mjs';
import { systemPrompt } from '../../server/src/prompt.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
// REPORT_LANG=en собирает английскую версию в out/en и docs/CloudFP_Orbis_Report_EN.pdf
const EN = process.env.REPORT_LANG === 'en';
const { build } = await import(EN ? './content_en.mjs' : './content.mjs');
const { DIAGRAMS } = await import(EN ? './diagrams_en.mjs' : './diagrams.mjs');
const OUT = path.join(HERE, EN ? 'out/en' : 'out');
mkdirSync(OUT, { recursive: true });
const rd = (p) => readFileSync(path.join(ROOT, p), 'utf8');
const json = (p) => (existsSync(path.join(ROOT, p)) ? JSON.parse(rd(p)) : null);
const MERMAID = process.env.MERMAID_JS || '/tmp/claude-0/s/125472753892/scratchpad/rep/node_modules/mermaid/dist/mermaid.min.js';

const d = JSON.parse(readFileSync(path.join(HERE, 'data.json'), 'utf8'));
const git = (c) => execSync(`git ${c}`, { cwd: ROOT }).toString().trim();
d.repo = { commits: Number(git('rev-list --count HEAD')), date: new Date().toLocaleDateString(EN ? 'en-GB' : 'ru-RU') };
for (const m of [...d.team.members, ...(d.en?.team.members ?? [])]) m.commits = String(m.commits).replace('{all}', d.repo.commits);

// ---------- результаты замеров ----------
const withErr = (s) => {
  if (!s) return s;
  const e5 = Object.entries(s.codes || {}).filter(([k]) => Number(k) >= 500).reduce((a, [, v]) => a + v, 0);
  return { ...s, err5xx: s.n ? e5 / s.n : 0 };
};
const local = json('eval/results/load-local-stub.json');
const remoteRaw = json('eval/results/load-remote.json');
const remote = remoteRaw ? { ...remoteRaw, assistant: withErr(remoteRaw.assistant), healthz: withErr(remoteRaw.healthz) } : null;

const cases = JSON.parse(rd('eval/cases.json'));
const caseCounts = cases.reduce((a, c) => ((a[c.category] = (a[c.category] || 0) + 1), a), {});
let ev = json('eval/results/eval-latest.json');
if (ev) {
  // оценки проверяющего 2 — столбец reviewer2_human в eval/scores.csv
  const csvPath = path.join(ROOT, 'eval/scores.csv');
  if (existsSync(csvPath)) {
    const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/).slice(1);
    for (const line of lines) {
      const cells = line.match(/("([^"]|"")*"|[^;]*)(;|$)/g).map((x) => x.replace(/;$/, '').replace(/^"|"$/g, '').replace(/""/g, '"'));
      const r = ev.rows.find((x) => x.id === cells[0]);
      if (r && cells[6] !== '' && cells[6] != null && !Number.isNaN(Number(cells[6]))) r.human = Number(cells[6]);
    }
  }
  const fin = ev.rows.map((r) => r.human ?? r.auto);
  const n = fin.length;
  const h = ev.rows.filter((r) => r.human != null);
  let agree = null;
  let kappa = null;
  if (h.length === n && n) {
    agree = h.filter((r) => r.human === r.auto).length / n;
    const pe = [0, 1, 2].reduce((a, k) => a + (h.filter((r) => r.auto === k).length / n) * (h.filter((r) => r.human === k).length / n), 0);
    kappa = pe === 1 ? 1 : (agree - pe) / (1 - pe);
  }
  ev.quality = {
    share2: fin.filter((x) => x === 2).length / n,
    share1: fin.filter((x) => x >= 1).length / n,
    mean: fin.reduce((a, x) => a + x, 0) / n,
    agree,
    kappa,
    humanDone: h.length === n,
  };
}
const stats = json('eval/results/stats.json');
const statsSum = stats
  ? {
      requests: stats.days.reduce((a, x) => a + (x.requests || 0), 0),
      tokens: stats.days.reduce((a, x) => a + (x.promptTokens || 0) + (x.outputTokens || 0), 0),
    }
  : null;
const plans = readdirSync(path.join(ROOT, 'eval/results'))
  .filter((f) => /^plan-.*\.txt$/.test(f))
  .map((f) => ({ name: f, text: rd(`eval/results/${f}`).replace(/\x1b\[[0-9;]*m/g, '') }));

const R = {
  local,
  remote,
  eval: ev,
  stats: statsSum,
  caseCounts,
  cases,
  plans,
  node: process.version.slice(1),
  prompt: systemPrompt('<метка>'),
  tfValidate: rd('eval/results/terraform-validate.txt'),
  unit: rd('eval/results/unit-tests.txt'),
  gitleaks: rd('eval/results/gitleaks.txt'),
};

// ---------- схемы ----------
const browser = await chromium.launch();
async function renderDiagrams() {
  const page = await browser.newPage({ deviceScaleFactor: 3, viewport: { width: 1400, height: 1000 } });
  await page.setContent(`<html><head><style>body{margin:0;background:#fff}</style></head><body></body></html>`);
  await page.addScriptTag({ path: MERMAID });
  await page.evaluate(() => document.fonts.load('15px "Times New Roman"'));
  const out = {};
  for (const [k, src] of Object.entries(DIAGRAMS)) {
    const svg = await page.evaluate(
      async ({ k, src }) => {
        mermaid.initialize({
          startOnLoad: false,
          theme: 'base',
          fontFamily: 'Times New Roman',
          themeVariables: { fontFamily: 'Times New Roman', fontSize: '15px', primaryColor: '#eef2ff', primaryBorderColor: '#4f46e5', lineColor: '#334155', clusterBkg: '#f8fafc', clusterBorder: '#94a3b8' },
          htmlLabels: false,
          flowchart: { htmlLabels: false, curve: 'basis', padding: 12, wrappingWidth: 260 },
          sequence: { useMaxWidth: true, mirrorActors: false },
        });
        const { svg } = await mermaid.render('d_' + k, src);
        return svg;
      },
      { k, src },
    );
    out[k] = svg;
    await page.setContent(`<html><body style="margin:0;background:#fff"><div id="w" style="display:inline-block;padding:16px">${svg}</div></body></html>`);
    await page.locator('#w').screenshot({ path: path.join(OUT, `diagram-${k}.png`) });
  }
  await page.close();
  return out;
}
const svgs = await renderDiagrams();
const diagrams = Object.fromEntries(Object.entries(svgs).map(([k, s]) => [k, `<div class="diagram diagram-${k}">${s}</div>`]));

const shotDir = path.join(HERE, 'shots');
const shot = (n) => pathToFileURL(path.join(shotDir, n)).href;
const shots = {
  billing: existsSync(path.join(shotDir, 'billing.png')) ? shot('billing.png') : null,
  app: (EN ? [
    ['home.png', 'Home screen: next class, tasks, entry to the assistant'],
    ['assistant.png', 'AI assistant screen: suggestions and the timetable sharing switch'],
    ['schedule.png', 'Group timetable'],
    ['tasks.png', 'Deadlines with subtasks'],
    ['map.png', 'Floor plan of the main building'],
    ['free.png', 'Free rooms'],
    ['request.png', 'New request to the dean’s office'],
    ['admin.png', 'Dean’s office panel (desktop)'],
  ] : [
    ['home.png', 'Главный экран: следующее занятие, задачи, вход к ассистенту'],
    ['assistant.png', 'Экран ИИ-ассистента: подсказки и переключатель передачи расписания'],
    ['schedule.png', 'Расписание группы'],
    ['tasks.png', 'Дедлайны с подзадачами'],
    ['map.png', 'План этажа главного корпуса'],
    ['free.png', 'Свободные аудитории'],
    ['request.png', 'Новое обращение в деканат'],
    ['admin.png', 'Панель деканата (десктоп)'],
  ]).map(([f, caption]) => ({ src: shot(f), caption, cls: f === 'admin.png' ? 'shot-wide' : 'shot' })),
};

const CSS = `
@page { size: A4; margin: 20mm 15mm 20mm 30mm; }
* { box-sizing: border-box; }
html { font-family: 'Times New Roman', Times, serif; font-size: 12pt; line-height: 1.15; color: #000; }
body { margin: 0; }
p { margin: 0 0 6pt; text-align: justify; text-indent: 12.5mm; hyphens: auto; }
h1 { font-size: 14pt; font-weight: bold; margin: 0 0 10pt; page-break-before: always; break-before: page; text-indent: 12.5mm; }
code, pre, .tree { font-family: 'Courier New', monospace; font-size: 10pt; }
pre { white-space: pre-wrap; word-break: break-word; margin: 4pt 0 8pt; padding: 6pt 8pt; border: 0.5pt solid #999; background: #f6f6f6; line-height: 1.1; }
pre.code { font-size: 8.5pt; }
pre.tree { font-size: 9pt; background: none; }
table { width: 100%; border-collapse: collapse; margin: 6pt 0 10pt; font-size: 11pt; page-break-inside: auto; }
table.small { font-size: 9.5pt; }
table.tight { font-size: 9pt; }
table.tight td { padding: 1pt 3pt; }
thead { display: table-header-group; }
caption, thead { break-after: avoid; }
caption { caption-side: top; text-align: left; font-size: 12pt; padding-bottom: 3pt; }
td code { overflow-wrap: anywhere; }
th, td { overflow-wrap: break-word; border: 0.5pt solid #000; padding: 2pt 4pt; vertical-align: top; text-align: left; }
th { font-weight: bold; background: #eee; }
tr { page-break-inside: avoid; }
ol, ul { margin: 0 0 6pt; padding-left: 20mm; }
li { margin-bottom: 2pt; text-align: justify; }
ol.refs { padding-left: 10mm; }
ol.refs li { word-break: break-word; text-align: left; }
h1.cont { page-break-before: auto; break-before: auto; margin-top: 14pt; }
figure { margin: 8pt 0 10pt; text-align: center; page-break-inside: avoid; }
figcaption { font-size: 12pt; margin-top: 4pt; }
.diagram svg { max-width: 100% !important; height: auto; }
.diagram-arch svg { max-height: 150mm; }
.diagram-dfd svg { max-height: 140mm; }
.diagram-seq svg { max-height: 150mm; }
img.shot-row { height: 56mm; margin: 0 2mm; border: 0.5pt solid #999; }
img.shot { height: 105mm; border: 0.5pt solid #999; }
img.shot-wide { width: 100%; border: 0.5pt solid #999; }
.placeholder { border: 1pt dashed #b45309; padding: 30mm 10mm; }
.todo { background: #fde68a; }
.nw { white-space: nowrap; }
.title { height: 257mm; display: flex; flex-direction: column; justify-content: space-between; text-align: center; page-break-after: always; }
.t-top { font-size: 13pt; font-weight: bold; }
.t-mid { margin-top: 10mm; }
.t-disc { font-size: 12pt; margin-bottom: 14mm; }
.t-name { font-size: 16pt; font-weight: bold; margin-bottom: 6mm; }
.t-proj { font-size: 14pt; font-weight: bold; margin-bottom: 6mm; }
.t-team { font-size: 13pt; }
.t-tab { font-size: 11pt; margin-top: 8mm; }
.t-tab td:first-child { width: 42mm; font-weight: bold; }
.t-tab td { word-break: break-word; }
.toc-title { font-size: 14pt; font-weight: bold; text-align: center; margin-bottom: 10pt; }
.toc-row { display: flex; align-items: baseline; margin-bottom: 3pt; }
.toc-row .n { flex: none; }
.toc-row .dots { flex: 1; border-bottom: 1pt dotted #000; margin: 0 4pt; transform: translateY(-3pt); }
.toc-row .pg { flex: none; width: 10mm; text-align: right; }
.toc-row.sub { padding-left: 8mm; }
`;

const body = build(d, R, diagrams, shots);
// для Word-версии: тот же текст, вместо SVG — ссылки на PNG схем
writeFileSync(path.join(OUT, 'body.html'), build(d, R, Object.fromEntries(Object.keys(DIAGRAMS).map((k) => [k, `<div class="diagram" data-k="${k}"></div>`])), shots));
const tocItems = [...body.matchAll(/<h1 id="([^"]+)">(.*?)<\/h1>/g)].map((m) => ({ id: m[1], title: m[2].replace(/<[^>]+>/g, '') }));
const tocHtml = (pages) =>
  tocItems
    .map((t) => `<div class="toc-row${t.id.startsWith('app') ? ' sub' : ''}"><span class="n">${t.title}</span><span class="dots"></span><span class="pg">${pages?.[t.title] ?? '00'}</span></div>`)
    .join('');
const page = (pages) =>
  `<!doctype html><html lang="${EN ? 'en' : 'ru'}"><head><meta charset="utf-8"><title>CloudFP Orbis</title><style>${CSS}</style></head><body>${body.replace('<div id="toc"></div>', `<div id="toc">${tocHtml(pages)}</div>`)}</body></html>`;

async function pdf(html, file) {
  const htmlFile = path.join(OUT, 'report.html');
  writeFileSync(htmlFile, html);
  const p = await browser.newPage();
  await p.goto(pathToFileURL(htmlFile).href, { waitUntil: 'networkidle' });
  await p.pdf({ path: file, format: 'A4', preferCSSPageSize: true, printBackground: true });
  await p.close();
}

const teamN = d.team.number;
const finalPdf = path.join(ROOT, 'docs', EN ? 'CloudFP_Orbis_Report_EN.pdf' : `CloudFP_Команда${teamN}_Report.pdf`);
const raw1 = path.join(OUT, 'pass1.pdf');
await pdf(page(null), raw1);
const find = (file) => JSON.parse(execSync(`python3 ${JSON.stringify(path.join(HERE, 'post.py'))} find ${JSON.stringify(file)}`, { input: JSON.stringify(tocItems.map((t) => t.title)) }).toString());
let pages = find(raw1);
const raw2 = path.join(OUT, 'pass2.pdf');
await pdf(page(pages.headings), raw2);
const pages2 = find(raw2);
if (JSON.stringify(pages2.headings) !== JSON.stringify(pages.headings)) {
  await pdf(page(pages2.headings), raw2);
  pages = find(raw2);
} else pages = pages2;
execSync(`python3 ${JSON.stringify(path.join(HERE, 'post.py'))} number ${JSON.stringify(raw2)} ${JSON.stringify(finalPdf)}`, { env: { ...process.env, REPORT_LANG: EN ? 'en' : 'ru' } });
await browser.close();

const firstApp = pages.headings[EN ? 'Appendix A. System Prompt' : 'Приложение А. Системный промпт'];
const refsPage = pages.headings[EN ? 'References' : 'Источники'];
const mainPages = refsPage - 1; // титул и содержание входят, источники и приложения — нет
const missing = Object.entries(pages.headings).filter(([, v]) => v == null);

// числа для слайдов — те же, что в отчёте
const numbers = {
  team: d.team,
  links: d.links,
  model: d.model,
  limits: d.limits,
  unit: d.measured.unitTests,
  local: local && { assistant: local.assistant, healthz: local.healthz, at: local.at, n: local.params.N, conc: local.params.CONC },
  remote,
  quality: ev?.quality ?? null,
  evalCases: cases.length,
  caseCounts,
  repo: d.repo,
  prompt: d.prompt,
  sources: SOURCES.length,
  matrix: matrixScores(),
  cost: costModel(d),
  pdf: { total: pages.total, mainPages, firstApp, refsPage },
};
if (!EN) writeFileSync(path.join(OUT, 'numbers.json'), JSON.stringify(numbers, null, 2));
console.log(JSON.stringify({ file: path.relative(ROOT, finalPdf), total: pages.total, beforeSources: mainPages, refsPage, firstApp, missing }, null, 1));
