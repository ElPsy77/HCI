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

Порядок развёртывания с нуля:

```bash
export TF_CLOUD_ORGANIZATION=... TF_TOKEN_app_terraform_io=... VERCEL_API_TOKEN=... VERCEL_TEAM_ID=team_... UPSTASH_EMAIL=... UPSTASH_API_KEY=...
./terraform/run.sh shared apply
./terraform/run.sh prod apply
# в Vercel: Project orbis-iitu-assistant → Settings → Environment Variables → GEMINI_API_KEY (Sensitive, Production)
TF_VAR_redeploy_token=$(date +%s) ./terraform/run.sh prod apply
curl https://orbis-iitu-assistant.vercel.app/healthz
```
