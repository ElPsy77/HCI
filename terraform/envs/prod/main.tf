# Окружение prod: отдельный проект Vercel, свои переменные и лимиты.
terraform {
  required_version = ">= 1.5"
  cloud {
    # организация берётся из TF_CLOUD_ORGANIZATION
    workspaces { name = "orbis-prod" }
  }
  required_providers {
    vercel = {
      source  = "vercel/vercel"
      version = "~> 5.33"
    }
  }
}

# Учётные данные: VERCEL_API_TOKEN из окружения.
provider "vercel" {
  team = var.vercel_team
}

data "terraform_remote_state" "shared" {
  backend = "remote"
  config = {
    organization = var.tfc_organization
    workspaces   = { name = "orbis-shared" }
  }
}

module "assistant" {
  source          = "../../modules/assistant"
  name            = var.project_name
  env             = "prod"
  region          = "fra1"
  source_dir      = "${path.root}/../../../server"
  gemini_model    = var.gemini_model
  allowed_origins = var.allowed_origins
  rate_per_ip     = var.rate_per_ip
  daily_cap       = var.daily_cap
  redis_url       = data.terraform_remote_state.shared.outputs.redis_rest_url
  redis_token     = data.terraform_remote_state.shared.outputs.redis_rest_token
  redeploy_token  = var.redeploy_token
  gemini_api_key  = var.gemini_api_key
}

output "url" { value = module.assistant.url }
output "deployment_url" { value = module.assistant.deployment_url }
output "project_id" { value = module.assistant.project_id }
