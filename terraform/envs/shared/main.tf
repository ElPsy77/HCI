# Общий слой данных: одна бесплатная база Upstash Redis на все окружения.
# Окружения изолированы префиксом ключей orbis:<env>:*.
terraform {
  required_version = ">= 1.5"
  cloud {
    # организация берётся из TF_CLOUD_ORGANIZATION
    workspaces { name = "orbis-shared" }
  }
  required_providers {
    upstash = {
      source  = "upstash/upstash"
      version = "~> 2.1"
    }
  }
}

# Учётные данные: UPSTASH_EMAIL и UPSTASH_API_KEY из окружения.
provider "upstash" {}

module "redis" {
  source = "../../modules/redis"
  name   = "orbis"
}

output "redis_rest_url" { value = module.redis.rest_url }
output "redis_rest_token" {
  value     = module.redis.rest_token
  sensitive = true
}
output "redis_database_id" { value = module.redis.database_id }
