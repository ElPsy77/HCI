#!/usr/bin/env bash
# Развёртывание сервиса ассистента Orbis в GCP «с нуля».
# Запуск в Google Cloud Shell из корня репозитория:
#   ./terraform/deploy.sh          # prod
#   ./terraform/deploy.sh dev      # dev
# Переменные (необязательно): PROJECT_ID, REGION, GEMINI_MODEL, ALERT_EMAIL.
set -euo pipefail

ENV="${1:-prod}"
[[ "$ENV" == "dev" || "$ENV" == "prod" ]] || { echo "Окружение: dev или prod"; exit 1; }

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TFDIR="$ROOT/terraform/envs/$ENV"
OUT="$ROOT/deploy-out"
mkdir -p "$OUT"
log() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }

command -v terraform >/dev/null || { echo "Нужен terraform >= 1.5 (в Cloud Shell он уже установлен)"; exit 1; }

PROJECT_ID="${PROJECT_ID:-$(gcloud config get-value project 2>/dev/null || true)}"
if [[ -z "$PROJECT_ID" || "$PROJECT_ID" == "(unset)" ]]; then
  read -rp "ID проекта GCP: " PROJECT_ID
fi
REGION="${REGION:-europe-west1}"
gcloud config set project "$PROJECT_ID" >/dev/null

log "1/7 Проверка биллинга"
gcloud services enable cloudbilling.googleapis.com serviceusage.googleapis.com cloudresourcemanager.googleapis.com
BILLING="$(gcloud billing projects describe "$PROJECT_ID" --format='value(billingAccountName)' 2>/dev/null | sed 's#billingAccounts/##' || true)"
if [[ -z "$BILLING" ]]; then
  echo "К проекту $PROJECT_ID не привязан платёжный аккаунт. Привяжите его в консоли (Billing) и запустите скрипт снова."
  exit 1
fi
echo "Платёжный аккаунт: $BILLING"

log "2/7 Включение базовых API"
gcloud services enable storage.googleapis.com \
  billingbudgets.googleapis.com run.googleapis.com artifactregistry.googleapis.com \
  cloudbuild.googleapis.com secretmanager.googleapis.com firestore.googleapis.com iam.googleapis.com \
  monitoring.googleapis.com logging.googleapis.com

log "3/7 Бакет для Terraform state"
BUCKET="${PROJECT_ID}-tfstate"
if ! gcloud storage buckets describe "gs://$BUCKET" >/dev/null 2>&1; then
  gcloud storage buckets create "gs://$BUCKET" --location="$REGION" --uniform-bucket-level-access --public-access-prevention
fi
gcloud storage buckets update "gs://$BUCKET" --versioning >/dev/null

cd "$TFDIR"
if [[ ! -f terraform.tfvars ]]; then
  ALERT_EMAIL="${ALERT_EMAIL:-}"
  if [[ -z "$ALERT_EMAIL" ]]; then read -rp "Почта для алертов и бюджета (Enter — без почты): " ALERT_EMAIL; fi
  ORIGINS='["https://elpsy77.github.io"]'
  [[ "$ENV" == "dev" ]] && ORIGINS='["http://localhost:8081", "https://elpsy77.github.io"]'
  cat > terraform.tfvars <<EOF
project_id      = "$PROJECT_ID"
region          = "$REGION"
allowed_origins = $ORIGINS
alert_email     = "$ALERT_EMAIL"
billing_account = "$([[ "$ENV" == "prod" ]] && echo "$BILLING")"
budget_amount   = 5
budget_currency = "$(gcloud billing accounts describe "$BILLING" --format='value(currencyCode)' 2>/dev/null || echo USD)"
max_instances   = $([[ "$ENV" == "prod" ]] && echo 3 || echo 1)
daily_cap       = $([[ "$ENV" == "prod" ]] && echo 1000 || echo 200)
EOF
  echo "Создан $TFDIR/terraform.tfvars (в git не попадает)."
fi

log "4/7 Terraform: платформа (API, реестр, секрет, Firestore, сервисные аккаунты)"
terraform init -input=false -reconfigure -backend-config="bucket=$BUCKET" >/dev/null
DB_ADDR='module.orbis.module.platform.google_firestore_database.db'
DB_NAME="$([[ "$ENV" == "prod" ]] && echo '(default)' || echo 'orbis-dev')"
if ! terraform state list 2>/dev/null | grep -q "$DB_ADDR"; then
  if gcloud firestore databases describe --database="$DB_NAME" >/dev/null 2>&1; then
    echo "База Firestore $DB_NAME уже есть — импортирую в state."
    terraform import -input=false -var deploy_service=false "$DB_ADDR" "projects/$PROJECT_ID/databases/$DB_NAME"
  fi
fi
terraform apply -input=false -auto-approve -var deploy_service=false

log "5/7 Ключ Gemini в Secret Manager"
SECRET="$(terraform output -raw secret_id)"
if [[ -z "$(gcloud secrets versions list "$SECRET" --filter='state=ENABLED' --format='value(name)' --limit=1)" ]]; then
  echo "Создайте ключ в https://aistudio.google.com/apikey и вставьте его (ввод скрыт):"
  read -rsp "GEMINI_API_KEY: " KEY; echo
  printf '%s' "$KEY" | gcloud secrets versions add "$SECRET" --data-file=- >/dev/null
  unset KEY
fi

# Проверка, что выбранная модель доступна этому ключу.
MODEL="${GEMINI_MODEL:-gemini-2.5-flash-lite}"
MODELS="$(curl -s -H "x-goog-api-key: $(gcloud secrets versions access latest --secret="$SECRET")" \
  'https://generativelanguage.googleapis.com/v1beta/models?pageSize=200' | grep -o '"name": "models/[^"]*' | sed 's#.*models/##' || true)"
printf '%s\n' "$MODELS" > "$OUT/models-$ENV.txt"
if ! grep -qx "$MODEL" <<<"$MODELS"; then
  for m in gemini-2.5-flash-lite gemini-flash-lite-latest gemini-2.5-flash gemini-flash-latest; do
    if grep -qx "$m" <<<"$MODELS"; then MODEL="$m"; break; fi
  done
fi
echo "Модель: $MODEL (список доступных — deploy-out/models-$ENV.txt)"

log "6/7 Сборка образа в Cloud Build"
REPO="$(terraform output -raw image_repo)"
TAG="$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo manual)-$(date +%Y%m%d%H%M%S)"
IMAGE="$REPO/assistant:$TAG"
gcloud builds submit "$ROOT/server" --config "$ROOT/server/cloudbuild.yaml" --region "$REGION" \
  --substitutions "_IMAGE=$IMAGE" \
  --service-account "projects/$PROJECT_ID/serviceAccounts/$(terraform output -raw build_service_account)"

log "7/7 Terraform: сервис Cloud Run, мониторинг, бюджет"
terraform plan -input=false -no-color -var deploy_service=true -var image="$IMAGE" -var gemini_model="$MODEL" -out=tfplan | tee "$OUT/plan-$ENV.txt"
terraform apply -input=false tfplan
rm -f tfplan

URL="$(terraform output -raw service_url)"
echo "$URL" > "$OUT/url-$ENV.txt"
log "Проверка $URL/healthz"
for i in 1 2 3 4 5; do
  if curl -fsS "$URL/healthz"; then echo; break; fi
  sleep 5
done

cat <<EOF

Готово. Окружение: $ENV
  URL сервиса:   $URL
  Образ:         $IMAGE
  Модель:        $MODEL
  План:          deploy-out/plan-$ENV.txt
Пришлите URL сервиса, чтобы подключить его к приложению.
EOF
