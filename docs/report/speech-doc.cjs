// Документ с речью по слайдам: node docs/report/speech-doc.cjs → docs/CloudFP_Speech_RU_EN.docx
// Текст — из speech.cjs (он же в заметках докладчика в презентациях).
const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType, PageBreak, Footer, PageNumber } = require('docx');
const SPEECH = require('./speech.cjs');

const MM = 56.7;
const W = Math.round((210 - 25 - 20) * MM);
const border = { style: BorderStyle.SINGLE, size: 4, color: '999999' };
const borders = { top: border, bottom: border, left: border, right: border };
const total = SPEECH.reduce((a, s) => a + s.sec, 0);
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function part(L) {
  const i = L === 'ru' ? 0 : 1;
  const t = (ru, en) => (L === 'ru' ? ru : en);
  const out = [
    new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t('Речь для защиты: Orbis (CloudFP)', 'Defence speech: Orbis (CloudFP)'))] }),
    new Paragraph({
      spacing: { after: 160 },
      children: [new TextRun(t(
        `Человеко-компьютерное взаимодействие. ${SPEECH.length} слайдов, около ${Math.round(total / 60)} минут вместе с видео (79 с). Говорят: Макжан Каримбаев и Куспан Асылбек (слайды 3 и 5). Текст продублирован в заметках докладчика в презентации.`,
        `Human–Computer Interaction. ${SPEECH.length} slides, about ${Math.round(total / 60)} minutes including the video (79 s). Speakers: Makzhan Karimbaev and Kuspan Asylbek (slides 3 and 5). The text is also in the speaker notes of the presentation.`,
      ))],
    }),
  ];
  const cw = [Math.round(W * 0.1), Math.round(W * 0.55), Math.round(W * 0.2)];
  cw.push(W - cw[0] - cw[1] - cw[2]);
  const cell = (text, j, head) => new TableCell({ width: { size: cw[j], type: WidthType.DXA }, borders, shading: head ? { type: ShadingType.CLEAR, fill: 'EEF1FF', color: 'auto' } : undefined, margins: { top: 40, bottom: 40, left: 80, right: 80 }, children: [new Paragraph({ children: [new TextRun({ text, bold: head, size: 20 })] })] });
  let acc = 0;
  out.push(new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: cw,
    rows: [
      new TableRow({ tableHeader: true, children: [t('Слайд', 'Slide'), t('Тема', 'Topic'), t('Говорит', 'Speaker'), t('Время', 'Time')].map((x, j) => cell(x, j, true)) }),
      ...SPEECH.map((s, k) => {
        acc += s.sec;
        return new TableRow({ children: [String(k + 1), s.title[i], s.who[i], `~${s.sec} ${t('с', 's')} (${mmss(acc)})`].map((x, j) => cell(x, j)) });
      }),
    ],
  }));
  SPEECH.forEach((s, k) => {
    out.push(new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 60 }, keepNext: true, children: [new TextRun(`${t('Слайд', 'Slide')} ${k + 1}. ${s.title[i]}`)] }));
    out.push(new Paragraph({ spacing: { after: 80 }, keepNext: true, children: [new TextRun({ text: `${t('Говорит', 'Speaker')}: ${s.who[i]} · ~${s.sec} ${t('с', 's')}`, color: '3D5AFE', size: 20 })] }));
    out.push(new Paragraph({ spacing: { after: 100, line: 300 }, alignment: AlignmentType.JUSTIFIED, children: [new TextRun({ text: s[L], size: 26 })] }));
    if (s.tip) out.push(new Paragraph({ spacing: { after: 100 }, shading: { type: ShadingType.CLEAR, fill: 'F3F4F6', color: 'auto' }, children: [new TextRun({ text: `${t('Подсказка (не читать вслух)', 'Tip (not to be read aloud)')}: ${s.tip[i]}`, italics: true, size: 22 })] }));
  });
  return out;
}

const doc = new Document({
  creator: 'Orbis',
  title: 'CloudFP — Orbis: речь / speech',
  styles: {
    default: { document: { run: { font: 'Calibri', size: 24 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 34, bold: true, color: '1B1F3B', font: 'Cambria' }, paragraph: { spacing: { after: 160 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 28, bold: true, color: '1B1F3B', font: 'Cambria' }, paragraph: { outlineLevel: 1 } },
    ],
  },
  sections: [{
    properties: { page: { size: { width: Math.round(210 * MM), height: Math.round(297 * MM) }, margin: { top: Math.round(20 * MM), bottom: Math.round(20 * MM), left: Math.round(25 * MM), right: Math.round(20 * MM) } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 20 })] })] }) },
    children: [...part('ru'), new Paragraph({ children: [new PageBreak()] }), ...part('en')],
  }],
});

const FILE = path.join(__dirname, '..', 'CloudFP_Speech_RU_EN.docx');
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(FILE, buf);
  console.log(FILE, `total ${total} s`);
});
