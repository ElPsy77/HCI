# Сервис ассистента на Vercel: проект, переменные окружения и production-деплой
# из каталога server/ (файлы загружает сам Terraform).
terraform {
  required_providers {
    vercel = { source = "vercel/vercel" }
  }
}

resource "vercel_project" "this" {
  name                       = var.name
  framework                  = null
  serverless_function_region = var.region
}

# Ключ Gemini Terraform не создаёт: его добавляют в Vercel вручную (Settings →
# Environment Variables → GEMINI_API_KEY, тип Sensitive), поэтому в state и в git он не попадает.
resource "vercel_project_environment_variables" "config" {
  project_id = vercel_project.this.id
  variables = [
    { key = "APP_ENV", value = var.env, target = ["production", "preview"], sensitive = false },
    { key = "GEMINI_MODEL", value = var.gemini_model, target = ["production", "preview"], sensitive = false },
    { key = "ALLOWED_ORIGINS", value = join(",", var.allowed_origins), target = ["production", "preview"], sensitive = false },
    { key = "RATE_PER_IP", value = tostring(var.rate_per_ip), target = ["production", "preview"], sensitive = false },
    { key = "DAILY_CAP", value = tostring(var.daily_cap), target = ["production", "preview"], sensitive = false },
    { key = "UPSTASH_REDIS_REST_URL", value = var.redis_url, target = ["production", "preview"], sensitive = false },
    { key = "UPSTASH_REDIS_REST_TOKEN", value = var.redis_token, target = ["production"], sensitive = true },
  ]
}

data "vercel_project_directory" "src" {
  path = var.source_dir
}

resource "vercel_deployment" "production" {
  project_id  = vercel_project.this.id
  files       = data.vercel_project_directory.src.files
  path_prefix = data.vercel_project_directory.src.path
  production  = true
  # Новый деплой при смене конфигурации, чтобы функция получила свежие переменные.
  meta       = { config_hash = sha1(jsonencode([var.env, var.gemini_model, var.allowed_origins, var.rate_per_ip, var.daily_cap, var.redeploy_token])) }
  depends_on = [vercel_project_environment_variables.config]
}

output "project_id" { value = vercel_project.this.id }
output "url" { value = "https://${var.name}.vercel.app" }
output "deployment_url" { value = "https://${vercel_deployment.production.url}" }
