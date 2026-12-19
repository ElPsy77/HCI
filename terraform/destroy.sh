#!/usr/bin/env bash
# Удаление окружения (бакет со state и секретные версии остаются).
#   ./terraform/destroy.sh dev
set -euo pipefail
ENV="${1:?dev или prod}"
PROJECT_ID="${PROJECT_ID:-$(gcloud config get-value project)}"
cd "$(dirname "$0")/envs/$ENV"
terraform init -input=false -reconfigure -backend-config="bucket=${PROJECT_ID}-tfstate" >/dev/null
terraform destroy -input=false -var deploy_service=true -var image=unused
