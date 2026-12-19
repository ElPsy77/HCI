# Инфраструктура Orbis (Vercel + Upstash + HCP Terraform)

```
terraform/
  modules/redis       база Upstash Redis (лимиты и статистика)
  modules/assistant   проект Vercel, переменные окружения, production-деплой из server/
  envs/shared         одна общая база Redis (бесплатный тариф Upstash — одна база)
  envs/dev, envs/prod отдельные проекты Vercel; ключи Redis разделены префиксом orbis:<env>
  run.sh              plan / apply / destroy для окружения
```

State хранится в HCP Terraform (workspaces `orbis-shared`, `orbis-dev`, `orbis-prod`,
execution mode `local`): в репозиторий state не попадает, токены провайдеров в HCP не передаются.

Развёртывание с нуля через GitHub Actions (основной способ):

1. Settings → Secrets and variables → Actions → New repository secret:
   `TF_API_TOKEN` (HCP Terraform), `VERCEL_API_TOKEN`, `UPSTASH_EMAIL`, `UPSTASH_API_KEY`, `GEMINI_API_KEY`.
2. Actions → «Infrastructure (Terraform)» → Run workflow → `shared+prod`, `apply`.
3. Дальше каждый push в `server/` или `terraform/` обновляет prod автоматически.

Локально то же самое:

```bash
export TF_TOKEN_app_terraform_io=... VERCEL_API_TOKEN=... VERCEL_TEAM_ID=team_... UPSTASH_EMAIL=... UPSTASH_API_KEY=... TF_VAR_gemini_api_key=...
./terraform/run.sh shared apply
./terraform/run.sh prod apply
curl https://orbis-iitu-assistant.vercel.app/healthz
```
