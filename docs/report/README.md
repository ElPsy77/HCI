# Отчёт, слайды и видео CloudFP

Все числа берутся из `data.json` и `eval/results/*.json`, поэтому отчёт и слайды совпадают.
Английская версия собирается теми же скриптами с переменной `REPORT_LANG=en` / `SLIDES_LANG=en` / `VIDEO_LANG=en`.
Макеты Figma для слайдов и видео лежат в `figma/`.

```bash
node docs/report/shots.cjs                 # скриншоты живой веб-версии → shots/
node docs/report/build.mjs                 # PDF отчёта → docs/CloudFP_Команда<N>_Report.pdf и out/numbers.json
REPORT_LANG=en node docs/report/build.mjs  # → docs/CloudFP_Orbis_Report_EN.pdf (out/en)
SOFFICE_PY=<путь к soffice.py> [REPORT_LANG=en] node docs/report/docx.cjs   # Word-версия (после build.mjs)
NODE_PATH=<node_modules с pptxgenjs> APPLY_THEME=<apply_theme.js> [SLIDES_LANG=en] node docs/report/slides.cjs   # PPTX (заметки докладчика — из speech.cjs)
NODE_PATH=$(npm root -g) node docs/report/speech-doc.cjs   # речь по слайдам RU+EN → docs/CloudFP_Speech_RU_EN.docx
[VIDEO_LANG=en] node docs/report/video.cjs  # out/demo.webm или out/demo-en.webm
ffmpeg -i docs/report/out/demo.webm -c:v libx264 -pix_fmt yuv420p -movflags +faststart docs/demo.mp4   # demo_en.mp4 для английской
ffmpeg -ss 7 -i docs/demo.mp4 -frames:v 1 docs/report/out/poster-demo.png   # обложка видео на слайде (poster-demo-en.png)
```

Облачные замеры и оценки качества ещё не проведены, поэтому в отчёт и слайды не входят. После развёртывания сервиса:

```bash
node eval/run.mjs                                               # 26 запросов → eval/results/eval-latest.json, eval/scores.csv
node eval/load.mjs remote                                       # ≥ 60 запросов → eval/results/load-remote.json
curl -s https://orbis-iitu-assistant.vercel.app/api/stats > eval/results/stats.json
```

Результаты нужно будет вернуть в главу 8 (`content.mjs`, `content_en.mjs`) и на слайд «Тестирование и замеры».
