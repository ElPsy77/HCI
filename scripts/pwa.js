// После `expo export --platform web`: превращает dist/index.html в страницу,
// которую можно поставить на телефон («На экран Домой» в Safari / «Установить» в Chrome).
const fs = require('fs');
const path = require('path');

const dist = path.join(__dirname, '..', 'dist');
const base = require('../app.json').expo.experiments.baseUrl || '';

const tags = [
  '<meta name="apple-mobile-web-app-capable" content="yes" />',
  '<meta name="mobile-web-app-capable" content="yes" />',
  '<meta name="apple-mobile-web-app-status-bar-style" content="default" />',
  '<meta name="apple-mobile-web-app-title" content="Orbis" />',
  '<meta name="application-name" content="Orbis" />',
  '<meta name="format-detection" content="telephone=no" />',
  `<link rel="apple-touch-icon" href="${base}/apple-touch-icon.png" />`,
  `<link rel="manifest" href="${base}/manifest.webmanifest" />`,
].join('\n    ');

let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
html = html
  .replace('<html lang="en">', '<html lang="ru">')
  // viewport-fit=cover — отступы под «чёлку» и полоску «Домой»;
  // maximum-scale=1 — iOS не увеличивает страницу при фокусе на поле ввода.
  .replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />')
  .replace(/<meta name="theme-color"[^>]*>/, '<meta name="theme-color" content="#F5F7FB">')
  .replace('</head>', `    ${tags}\n  </head>`)
  .replace('</style>', '  body { background: #F5F7FB; overscroll-behavior: none; -webkit-tap-highlight-color: transparent; }\n    </style>');

for (const f of ['index.html', '404.html']) fs.writeFileSync(path.join(dist, f), html);
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
console.log('PWA tags added');
