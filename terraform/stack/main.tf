# Полное окружение Orbis. envs/dev и envs/prod вызывают этот модуль с разными параметрами.

module "platform" {
  source             = "../modules/platform"
  project_id         = var.project_id
  region             = var.region
  env                = var.env
  firestore_database = var.firestore_database
}

# Первый проход (deploy_service = false) создаёт платформу; scripts/deploy.sh
# кладёт ключ в Secret Manager и собирает образ, затем второй проход поднимает сервис.
module "service" {
  count                 = var.deploy_service ? 1 : 0
  source                = "../modules/service"
  project_id            = var.project_id
  region                = var.region
  env                   = var.env
  image                 = var.image
  service_account_email = module.platform.service_account_email
  secret_id             = module.platform.secret_id
  firestore_database    = module.platform.firestore_database
  gemini_model          = var.gemini_model
  allowed_origins       = var.allowed_origins
  rate_per_ip           = var.rate_per_ip
  daily_cap             = var.daily_cap
  max_instances         = var.max_instances
}

module "monitoring" {
  count            = var.deploy_service ? 1 : 0
  source           = "../modules/monitoring"
  project_id       = var.project_id
  env              = var.env
  service_name     = module.service[0].name
  service_url      = module.service[0].url
  alert_email      = var.alert_email
  latency_alert_ms = var.latency_alert_ms
}

module "budget" {
  count                 = var.billing_account == "" ? 0 : 1
  source                = "../modules/budget"
  project_id            = var.project_id
  billing_account       = var.billing_account
  amount                = var.budget_amount
  currency              = var.budget_currency
  notification_channels = var.deploy_service && var.alert_email != "" ? [module.monitoring[0].notification_channel] : []
}
