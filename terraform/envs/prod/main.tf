# Окружение prod. State хранится в GCS: gs://<bucket>/orbis/prod/default.tfstate
terraform {
  required_version = ">= 1.5"
  backend "gcs" {
    prefix = "orbis/prod"
  }
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = ">= 6.0, < 9.0"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
  # Квота Billing Budgets API списывается с этого проекта, а не с проекта gcloud по умолчанию.
  billing_project       = var.project_id
  user_project_override = true
}

module "orbis" {
  source             = "../../stack"
  project_id         = var.project_id
  region             = var.region
  env                = "prod"
  firestore_database = "(default)"
  deploy_service     = var.deploy_service
  image              = var.image
  gemini_model       = var.gemini_model
  allowed_origins    = var.allowed_origins
  rate_per_ip        = var.rate_per_ip
  daily_cap          = var.daily_cap
  max_instances      = var.max_instances
  alert_email        = var.alert_email
  billing_account    = var.billing_account
  budget_amount      = var.budget_amount
  budget_currency    = var.budget_currency
}

output "service_url" { value = module.orbis.service_url }
output "image_repo" { value = module.orbis.image_repo }
output "secret_id" { value = module.orbis.secret_id }
output "service_account" { value = module.orbis.service_account }
output "build_service_account" { value = module.orbis.build_service_account }
