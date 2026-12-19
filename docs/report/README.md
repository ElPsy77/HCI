# Отчёт, слайды и видео CloudFP

Все числа берутся из `data.json` и `eval/results/*.json`, поэтому отчёт и слайды совпадают.

```bash
node docs/report/shots.cjs                 # скриншоты живой веб-версии → shots/
node docs/report/build.mjs                 # PDF отчёта → docs/CloudFP_Команда<N>_Report.pdf и out/numbers.json
SOFFICE_PY=<путь к soffice.py> node docs/report/docx.cjs   # Word-версия (после build.mjs)
NODE_PATH=<node_modules с pptxgenjs> APPLY_THEME=<apply_theme.js> node docs/report/slides.cjs   # PPTX
node docs/report/video.cjs && ffmpeg -i docs/report/out/demo.webm -c:v libx264 -pix_fmt yuv420p docs/demo.mp4
```

После развёртывания сервиса:

```bash
node eval/run.mjs                                               # 26 запросов → eval/results/eval-latest.json, eval/scores.csv
node eval/load.mjs remote                                       # ≥ 60 запросов → eval/results/load-remote.json
curl -s https://orbis-iitu-assistant.vercel.app/api/stats > eval/results/stats.json
```

Затем заполнить столбец `reviewer2_human` в `eval/scores.csv`, положить `shots/billing.png` и `eval/results/plan-*.txt`
(артефакт workflow «Infrastructure (Terraform)») и пересобрать отчёт и слайды.
Поля `[ЗАПОЛНИТЬ]` в `data.json` подсвечиваются в PDF жёлтым.
