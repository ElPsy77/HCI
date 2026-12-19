# Upstash Redis: счётчики лимитов и статистика ассистента.
terraform {
  required_providers {
    upstash = { source = "upstash/upstash" }
  }
}

resource "upstash_redis_database" "this" {
  database_name  = var.name
  region         = "global"
  primary_region = var.primary_region
  tls            = true
  eviction       = true
}

output "rest_url" {
  value = "https://${upstash_redis_database.this.endpoint}"
}
output "rest_token" {
  value     = upstash_redis_database.this.rest_token
  sensitive = true
}
output "database_id" {
  value = upstash_redis_database.this.database_id
}

variable "name" { type = string }
variable "primary_region" {
  type        = string
  description = "Регион AWS, где лежит основная копия базы"
  default     = "eu-central-1"
}
