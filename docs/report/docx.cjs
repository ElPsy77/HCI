// Word-версия отчёта из того же HTML, что и PDF: node docs/report/docx.cjs
// Читает out/body.html (пишет build.mjs), картинки схем out/diagram-*.png и скриншоты shots/.
// Содержание статическое: номера страниц берутся из рендера LibreOffice (два прохода).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType,
  HeadingLevel, Footer, PageNumber, ShadingType, LevelFormat, TabStopType, PageBreak, VerticalAlign, LineRuleType,
} = require('docx');

const HERE = __dirname;
const ROOT = path.resolve(HERE, '../..');
// REPORT_LANG=en: английская версия из out/en в docs/CloudFP_Orbis_Report_EN.docx
const EN = process.env.REPORT_LANG === 'en';
const OUT = path.join(HERE, EN ? 'out/en' : 'out');
const data = JSON.parse(fs.readFileSync(path.join(HERE, 'data.json'), 'utf8'));
const FILE = path.join(ROOT, 'docs', EN ? 'CloudFP_Orbis_Report_EN.docx' : `CloudFP_Команда${data.team.number}_Report.docx`);
const SOFFICE = process.env.SOFFICE_PY;

// ---------- мини-парсер HTML (документ генерируем сами, разметка корректна) ----------
const VOID = new Set(['img', 'br', 'meta']);
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: '\u00a0' };
const decode = (s) => s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e) => ENT[e]);
function parse(html) {
  const root = { tag: 'root', attrs: {}, children: [] };
  const stack = [root];
  const re = /<\/?([a-zA-Z0-9]+)((?:\s+[a-zA-Z-:]+(?:="[^"]*")?)*)\s*\/?>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    const top = stack[stack.length - 1];
    if (m[3] != null) {
      top.children.push({ text: decode(m[3]) });
      continue;
    }
    const tag = m[1].toLowerCase();
    if (m[0].startsWith('</')) {
      while (stack.length > 1 && stack.pop().tag !== tag);
      continue;
    }
    const attrs = {};
    for (const a of m[2].matchAll(/([a-zA-Z-:]+)(?:="([^"]*)")?/g)) attrs[a[1]] = decode(a[2] ?? '');
    const node = { tag, attrs, children: [] };
    top.children.push(node);
    if (!VOID.has(tag) && !m[0].endsWith('/>')) stack.push(node);
  }
  return root;
}
const cls = (n, c) => (n.attrs?.class ?? '').split(/\s+/).includes(c);
const textOf = (n) => (n.text != null ? n.text : (n.children || []).map(textOf).join(''));
const kids = (n, tag) => (n.children || []).filter((c) => c.tag === tag);

// ---------- размеры ----------
const MM = 56.7; // twips
const TEXT_W = Math.round((210 - 30 - 15) * MM);
const PX_PER_MM = 96 / 25.4;
const pngSize = (f) => {
  const b = fs.readFileSync(f);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};
const fileOf = (src) => decodeURIComponent(src.replace(/^file:\/\//, ''));
function image(file, { wMm, hMm }) {
  const sz = pngSize(file);
  let w;
  let h;
  if (wMm && hMm) {
    w = wMm;
    h = (wMm * sz.h) / sz.w;
    if (h > hMm) {
      h = hMm;
      w = (hMm * sz.w) / sz.h;
    }
  } else if (wMm) {
    w = wMm;
    h = (wMm * sz.h) / sz.w;
  } else {
    h = hMm;
    w = (hMm * sz.w) / sz.h;
  }
  return new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: Math.round(w * PX_PER_MM), height: Math.round(h * PX_PER_MM) }, altText: { title: path.basename(file), description: path.basename(file), name: path.basename(file) } });
}

// ---------- инлайн ----------
function runs(nodes, st = {}) {
  const out = [];
  for (const n of nodes) {
    if (n.text != null) {
      const t = n.text.replace(/\s+/g, ' ');
      if (t) out.push(new TextRun({ text: t, bold: st.bold, italics: st.italic, font: st.code ? 'Courier New' : undefined, size: st.code ? (st.size ? st.size - 2 : 20) : st.size, shading: st.todo ? { type: ShadingType.CLEAR, fill: 'FDE68A', color: 'auto' } : undefined, color: st.color }));
    } else if (n.tag === 'br') out.push(new TextRun({ break: 1 }));
    else if (n.tag === 'b' || n.tag === 'strong') out.push(...runs(n.children, { ...st, bold: true }));
    else if (n.tag === 'i' || n.tag === 'em') out.push(...runs(n.children, { ...st, italic: true }));
    else if (n.tag === 'code') out.push(...runs(n.children, { ...st, code: true }));
    else if (n.tag === 'span' && cls(n, 'todo')) out.push(...runs(n.children, { ...st, todo: true }));
    else out.push(...runs(n.children || [], st));
  }
  // обрезать пробелы по краям абзаца
  return out;
}
const trimNodes = (nodes) => {
  const c = JSON.parse(JSON.stringify(nodes));
  const first = c.find((x) => x.text != null);
  if (first && c.indexOf(first) === 0) first.text = first.text.replace(/^\s+/, '');
  const last = [...c].reverse().find((x) => x.text != null);
  if (last && c.lastIndexOf(last) === c.length - 1) last.text = last.text.replace(/\s+$/, '');
  return c;
};

// ---------- блоки ----------
let numRef = 0;
const numberingConfigs = [];
function newNumbering() {
  const ref = `ol-${++numRef}`;
  numberingConfigs.push({ reference: ref, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: Math.round(12.5 * MM) + 360, hanging: 360 } } } }] });
  return ref;
}
const body = (children, o = {}) => new Paragraph({ children, alignment: AlignmentType.JUSTIFIED, indent: { firstLine: Math.round(12.5 * MM) }, spacing: { after: 120, line: 240, lineRule: LineRuleType.AUTO }, ...o });
const caption = (text, o = {}) => new Paragraph({ children: runs(text), spacing: { before: 120, after: 60 }, keepNext: true, keepLines: true, ...o });

const border = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const borders = { top: border, left: border, bottom: border, right: border };
function table(node) {
  const out = [];
  const cap = kids(node, 'caption')[0];
  if (cap) out.push(caption(cap.children));
  const size = cls(node, 'tight') ? 18 : cls(node, 'small') ? 19 : 22;
  const rows = [];
  for (const sec of node.children.filter((c) => c.tag === 'thead' || c.tag === 'tbody' || c.tag === 'tr')) {
    const trs = sec.tag === 'tr' ? [sec] : kids(sec, 'tr');
    for (const tr of trs) rows.push({ head: sec.tag === 'thead', cells: tr.children.filter((c) => c.tag === 'td' || c.tag === 'th') });
  }
  const ncol = Math.max(...rows.map((r) => r.cells.length));
  // ширины колонок пропорционально «весу» текста, с минимумом
  const weight = Array.from({ length: ncol }, (_, j) => {
    const lens = rows.map((r) => (r.cells[j] ? textOf(r.cells[j]).length : 0));
    const longest = Math.max(...rows.map((r) => (r.cells[j] ? Math.max(...textOf(r.cells[j]).split(/\s+/).map((w) => w.length)) : 0)));
    return Math.max(Math.sqrt(lens.reduce((a, b) => a + b, 0) / rows.length + 1) * 6, longest * 1.1, 6);
  });
  const total = weight.reduce((a, b) => a + b, 0);
  let widths = weight.map((w) => Math.round((w / total) * TEXT_W));
  widths[widths.length - 1] += TEXT_W - widths.reduce((a, b) => a + b, 0);
  out.push(
    new Table({
      width: { size: TEXT_W, type: WidthType.DXA },
      columnWidths: widths,
      rows: rows.map(
        (r) =>
          new TableRow({
            tableHeader: r.head,
            cantSplit: true,
            children: r.cells.map(
              (c, j) =>
                new TableCell({
                  width: { size: widths[j], type: WidthType.DXA },
                  borders,
                  margins: { top: 30, bottom: 30, left: 70, right: 70 },
                  shading: r.head ? { type: ShadingType.CLEAR, fill: 'EEEEEE', color: 'auto' } : undefined,
                  verticalAlign: VerticalAlign.TOP,
                  children: [new Paragraph({ children: runs(trimNodes(c.children), { size, bold: r.head || undefined }), spacing: { after: 0, line: 240 } })],
                }),
            ),
          }),
      ),
    }),
  );
  out.push(new Paragraph({ children: [], spacing: { after: 60 } }));
  return out;
}

const DIAG_H = { arch: 150, dfd: 140, seq: 150 };
function figure(node) {
  const out = [];
  const imgs = [];
  const walk = (n) => {
    if (n.tag === 'img') imgs.push(n);
    else if (n.tag === 'div' && n.attrs['data-k']) imgs.push(n);
    else if (n.tag === 'div' && cls(n, 'placeholder')) imgs.push(n);
    else (n.children || []).forEach(walk);
  };
  node.children.filter((c) => c.tag !== 'figcaption').forEach(walk);
  const runsOut = [];
  for (const im of imgs) {
    if (im.attrs['data-k']) runsOut.push(image(path.join(OUT, `diagram-${im.attrs['data-k']}.png`), { wMm: 165, hMm: DIAG_H[im.attrs['data-k']] }));
    else if (cls(im, 'placeholder')) {
      out.push(new Paragraph({ children: runs(im.children), alignment: AlignmentType.CENTER, shading: { type: ShadingType.CLEAR, fill: 'F3F4F6', color: 'auto' }, spacing: { before: 600, after: 600 } }));
    } else {
      const f = fileOf(im.attrs.src);
      const c = im.attrs.class;
      const opt = c === 'shot-row' ? { hMm: 56 } : c === 'shot-wide' ? { wMm: 165 } : { hMm: 105 };
      if (runsOut.length) runsOut.push(new TextRun({ text: '   ' }));
      runsOut.push(image(f, opt));
    }
  }
  if (runsOut.length) out.push(new Paragraph({ children: runsOut, alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 60, line: 240, lineRule: LineRuleType.AUTO } }));
  const fc = kids(node, 'figcaption')[0];
  if (fc) out.push(new Paragraph({ children: runs(fc.children), alignment: AlignmentType.CENTER, spacing: { after: 200 } }));
  return out;
}

function pre(node) {
  const isTree = cls(node, 'tree');
  const size = isTree ? 18 : cls(node, 'code') ? 16 : 20;
  const lines = textOf(node).replace(/\n$/, '').split('\n');
  return lines.map(
    (l, i) =>
      new Paragraph({
        children: [new TextRun({ text: l.length ? l : ' ', font: 'Courier New', size })],
        spacing: { after: i === lines.length - 1 ? 160 : 0, line: 220, lineRule: LineRuleType.AUTO },
        shading: isTree ? undefined : { type: ShadingType.CLEAR, fill: 'F6F6F6', color: 'auto' },
        keepLines: true,
      }),
  );
}

function list(node) {
  const ref = newNumbering();
  return kids(node, 'li').map((li) => new Paragraph({ children: runs(trimNodes(li.children)), numbering: { reference: ref, level: 0 }, alignment: cls(node, 'refs') ? AlignmentType.LEFT : AlignmentType.JUSTIFIED, spacing: { after: 40, line: 240 } }));
}

// ---------- титул ----------
function titlePage(sec) {
  const find = (c) => sec.children.find((x) => cls(x, c));
  const mid = find('t-mid');
  const part = (c) => mid.children.find((x) => cls(x, c));
  const center = (nodes, o = {}) => new Paragraph({ children: runs(nodes, o.run || {}), alignment: AlignmentType.CENTER, spacing: { after: o.after ?? 120 } });
  const out = [
    center(find('t-top').children, { run: { bold: true, size: 26 }, after: 1600 }),
    part('t-disc') && center(part('t-disc').children, { after: 800 }),
    center(part('t-name').children, { run: { bold: true, size: 32 }, after: 300 }),
    center(part('t-proj').children, { run: { bold: true, size: 28 }, after: part('t-team') ? 300 : 700 }),
    part('t-team') && center(part('t-team').children, { run: { size: 26 }, after: 700 }),
  ].filter(Boolean);
  const tt = find('t-tab');
  const w1 = Math.round(42 * MM);
  out.push(
    new Table({
      width: { size: TEXT_W, type: WidthType.DXA },
      columnWidths: [w1, TEXT_W - w1],
      rows: kids(tt, 'tr').concat(...kids(tt, 'tbody').map((b) => kids(b, 'tr'))).map(
        (tr) =>
          new TableRow({
            children: kids(tr, 'td').map(
              (td, j) =>
                new TableCell({
                  width: { size: j ? TEXT_W - w1 : w1, type: WidthType.DXA },
                  borders,
                  margins: { top: 40, bottom: 40, left: 80, right: 80 },
                  children: [new Paragraph({ children: runs(trimNodes(td.children), { size: 22, bold: j === 0 || undefined }), spacing: { after: 0 } })],
                }),
            ),
          }),
      ),
    }),
  );
  out.push(center(find('t-bottom').children, { after: 0 }));
  out[out.length - 1] = new Paragraph({ children: runs(find('t-bottom').children), alignment: AlignmentType.CENTER, spacing: { before: 1400 } });
  out.push(new Paragraph({ children: [new PageBreak()] }));
  return out;
}

// ---------- сборка ----------
function buildDoc(pages) {
  numRef = 0;
  numberingConfigs.length = 0;
  const tree = parse(fs.readFileSync(path.join(OUT, 'body.html'), 'utf8'));
  const children = [];
  const headings = [];
  for (const n of tree.children) {
    if (n.text != null) continue;
    if (n.tag === 'section' && cls(n, 'title')) children.push(...titlePage(n));
    else if (n.tag === 'section' && cls(n, 'toc')) {
      children.push(new Paragraph({ children: [new TextRun({ text: EN ? 'Contents' : 'Содержание', bold: true, size: 28 })], alignment: AlignmentType.CENTER, spacing: { after: 240 } }));
      const hs = tree.children.filter((x) => x.tag === 'h1').map((h) => ({ id: h.attrs.id, title: textOf(h) }));
      for (const h of hs)
        children.push(
          new Paragraph({
            children: [new TextRun({ text: h.title }), new TextRun({ text: `\t${pages?.[h.title] ?? '00'}` })],
            tabStops: [{ type: TabStopType.RIGHT, position: TEXT_W, leader: 'dot' }],
            indent: h.id.startsWith('app') ? { left: Math.round(8 * MM) } : undefined,
            spacing: { after: 60 },
          }),
        );
    } else if (n.tag === 'h1') {
      headings.push(textOf(n));
      children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: textOf(n) })], pageBreakBefore: !cls(n, 'cont') }));
    } else if (n.tag === 'p') children.push(body(runs(trimNodes(n.children))));
    else if (n.tag === 'ol' || n.tag === 'ul') children.push(...list(n));
    else if (n.tag === 'table') children.push(...table(n));
    else if (n.tag === 'figure') children.push(...figure(n));
    else if (n.tag === 'pre') children.push(...pre(n));
    else if (n.tag === 'div' && cls(n, 'placeholder')) children.push(body(runs(n.children)));
    else throw new Error('неизвестный блок: ' + n.tag);
  }
  const doc = new Document({
    creator: EN ? 'Orbis team' : 'Команда Orbis',
    title: EN ? 'CloudFP — Orbis: final project report' : 'CloudFP — Orbis: отчёт по финальному проекту',
    styles: {
      default: { document: { run: { font: 'Times New Roman', size: 24 }, paragraph: { spacing: { line: 240, lineRule: LineRuleType.AUTO } } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Times New Roman', size: 28, bold: true, color: '000000' }, paragraph: { spacing: { before: 0, after: 200 }, keepNext: true, indent: { firstLine: Math.round(12.5 * MM) }, outlineLevel: 0 } },
      ],
    },
    numbering: { config: numberingConfigs },
    sections: [
      {
        properties: {
          titlePage: true,
          page: { size: { width: Math.round(210 * MM), height: Math.round(297 * MM) }, margin: { top: Math.round(20 * MM), bottom: Math.round(20 * MM), left: Math.round(30 * MM), right: Math.round(15 * MM), footer: Math.round(8 * MM) } },
        },
        footers: {
          default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT] })] })] }),
          first: new Footer({ children: [new Paragraph({ children: [] })] }),
        },
        children,
      },
    ],
  });
  return { doc, headings };
}

async function render(pages, file) {
  const { doc, headings } = buildDoc(pages);
  fs.writeFileSync(file, await Packer.toBuffer(doc));
  return headings;
}
function pagesOf(docxFile) {
  const dir = path.join(OUT, 'docx-render');
  fs.mkdirSync(dir, { recursive: true });
  execFileSync('python3', [SOFFICE, '--headless', '--convert-to', 'pdf', '--outdir', dir, docxFile], { stdio: 'ignore' });
  const pdf = path.join(dir, path.basename(docxFile).replace(/\.docx$/, '.pdf'));
  return { pdf, ...JSON.parse(execFileSync('python3', [path.join(HERE, 'post.py'), 'find', pdf], { input: JSON.stringify(currentHeadings) }).toString()) };
}

let currentHeadings = [];
(async () => {
  const tmp = path.join(OUT, 'report-docx-pass.docx');
  currentHeadings = await render(null, tmp);
  let r = pagesOf(tmp);
  await render(r.headings, tmp);
  const r2 = pagesOf(tmp);
  if (JSON.stringify(r2.headings) !== JSON.stringify(r.headings)) {
    await render(r2.headings, tmp);
    r = pagesOf(tmp);
  } else r = r2;
  // без записей папок в ZIP: такие файлы не открываются через облачные сервисы
  execFileSync('python3', ['-c', "import sys,zipfile\nsrc,dst=sys.argv[1:]\nwith zipfile.ZipFile(src) as a, zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED) as b:\n  [b.writestr(i,a.read(i)) for i in a.infolist() if not i.filename.endswith('/')]", tmp, FILE]);
  const missing = Object.entries(r.headings).filter(([, v]) => v == null).map(([k]) => k);
  console.log(JSON.stringify({ file: path.relative(ROOT, FILE), pages: r.total, refs: r.headings[EN ? 'References' : 'Источники'], missing, pdf: r.pdf }));
})();
