#!/usr/bin/env bash
# Запуск Terraform для окружения Orbis.
#   ./terraform/run.sh shared plan|apply
#   ./terraform/run.sh prod   plan|apply
#   ./terraform/run.sh dev    plan|apply|destroy
#
# Нужны переменные окружения (значения — только в окружении, не в файлах):
#   TF_CLOUD_ORGANIZATION      организация HCP Terraform (необязательно, если она одна)
#   TF_TOKEN_app_terraform_io  токен HCP Terraform
#   VERCEL_API_TOKEN           токен Vercel с доступом к команде
#   VERCEL_TEAM_ID             ID команды Vercel (team_...)
#   UPSTASH_EMAIL, UPSTASH_API_KEY   ключ Management API Upstash (для shared)
#   TF_VAR_gemini_api_key      ключ Gemini API (для dev/prod)
set -euo pipefail

ENV="${1:?окружение: shared | dev | prod}"
ACTION="${2:-plan}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/deploy-out"
mkdir -p "$OUT"
export CHECKPOINT_DISABLE=1
API="https://app.terraform.io/api/v2"
AUTH=(-H "Authorization: Bearer ${TF_TOKEN_app_terraform_io:?задайте TF_TOKEN_app_terraform_io}" -H "Content-Type: application/vnd.api+json")
# Если организация не задана, берём единственную организацию владельца токена.
if [[ -z "${TF_CLOUD_ORGANIZATION:-}" ]]; then
  TF_CLOUD_ORGANIZATION="$(curl -sf "${AUTH[@]}" "$API/organizations" | python3 -c 'import json,sys; d=json.load(sys.stdin)["data"]; print(d[0]["id"] if len(d)==1 else "")')"
  [[ -n "$TF_CLOUD_ORGANIZATION" ]] || { echo "Задайте TF_CLOUD_ORGANIZATION (организаций у токена не одна)"; exit 1; }
  export TF_CLOUD_ORGANIZATION
fi
echo "HCP Terraform: организация $TF_CLOUD_ORGANIZATION, workspace orbis-$ENV"

# Workspace в HCP Terraform хранит только state; план и apply выполняются локально,
# чтобы токены Vercel и Upstash не передавались в HCP.
WS="orbis-$ENV"
code=$(curl -s -o /dev/null -w '%{http_code}' "${AUTH[@]}" "$API/organizations/$TF_CLOUD_ORGANIZATION/workspaces/$WS")
if [[ "$code" == "404" ]]; then
  echo "Создаю workspace $WS (execution mode: local)"
  curl -sf "${AUTH[@]}" -X POST "$API/organizations/$TF_CLOUD_ORGANIZATION/workspaces" \
    -d "{\"data\":{\"type\":\"workspaces\",\"attributes\":{\"name\":\"$WS\",\"execution-mode\":\"local\",\"global-remote-state\":true}}}" >/dev/null
fi

export TF_VAR_tfc_organization="$TF_CLOUD_ORGANIZATION"
[[ "$ENV" != "shared" ]] && export TF_VAR_vercel_team="${VERCEL_TEAM_ID:?задайте VERCEL_TEAM_ID}"

cd "$ROOT/terraform/envs/$ENV"
terraform init -input=false -no-color >/dev/null
case "$ACTION" in
  plan)
    terraform plan -input=false -no-color | tee "$OUT/plan-$ENV.txt" ;;
  apply)
    terraform plan -input=false -no-color -out=tfplan | tee "$OUT/plan-$ENV.txt"
    terraform apply -input=false -no-color tfplan
    rm -f tfplan
    terraform output -no-color | tee "$OUT/outputs-$ENV.txt" ;;
  destroy)
    terraform destroy -input=false ;;
  *) echo "действие: plan | apply | destroy"; exit 1 ;;
esac
