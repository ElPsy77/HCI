#!/usr/bin/env bash
# Запуск Terraform для окружения Orbis.
#   ./terraform/run.sh shared plan|apply
#   ./terraform/run.sh prod   plan|apply
#   ./terraform/run.sh dev    plan|apply|destroy
#
# Нужны переменные окружения (значения — только в окружении, не в файлах):
#   TF_CLOUD_ORGANIZATION      организация HCP Terraform (state)
#   TF_TOKEN_app_terraform_io  токен HCP Terraform
#   VERCEL_API_TOKEN           токен Vercel с доступом к команде
#   VERCEL_TEAM_ID             ID команды Vercel (team_...)
#   UPSTASH_EMAIL, UPSTASH_API_KEY   ключ Management API Upstash (для shared)
set -euo pipefail

ENV="${1:?окружение: shared | dev | prod}"
ACTION="${2:-plan}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/deploy-out"
mkdir -p "$OUT"
: "${TF_CLOUD_ORGANIZATION:?задайте TF_CLOUD_ORGANIZATION}"
export CHECKPOINT_DISABLE=1

# Workspace в HCP Terraform хранит только state; план и apply выполняются локально,
# чтобы токены Vercel и Upstash не передавались в HCP.
WS="orbis-$ENV"
API="https://app.terraform.io/api/v2"
AUTH=(-H "Authorization: Bearer ${TF_TOKEN_app_terraform_io:?задайте TF_TOKEN_app_terraform_io}" -H "Content-Type: application/vnd.api+json")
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
