# Инфраструктура Orbis (GCP, Terraform)

```
terraform/
  modules/platform    API, Artifact Registry, Secret Manager, Firestore + TTL, сервисные аккаунты и IAM
  modules/service     Cloud Run (сервис ассистента), публичный вызов
  modules/monitoring  uptime check, лог-метрики, алерты, дашборд
  modules/budget      месячный бюджет с порогами 50/90/100 %
  stack/              сборка модулей в одно окружение
  envs/dev, envs/prod корневые модули окружений (backend gcs, prefix orbis/<env>)
  deploy.sh           развёртывание с нуля (Cloud Shell)
  destroy.sh          удаление окружения
```

Развёртывание (Google Cloud Shell, в проекте с привязанным биллингом):

```bash
git clone https://github.com/ElPsy77/HCI.git && cd HCI
./terraform/deploy.sh prod
```

Скрипт создаёт бакет `<project>-tfstate` для state (версионирование включено),
применяет Terraform в два прохода, кладёт ключ Gemini в Secret Manager (ключ
вводится скрыто и в state не попадает), собирает образ в Cloud Build и печатает
URL сервиса. План второго прохода сохраняется в `deploy-out/plan-<env>.txt`.
