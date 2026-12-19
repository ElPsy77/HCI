variable "name" { type = string }
variable "env" { type = string }
variable "region" { type = string }
variable "source_dir" { type = string }
variable "gemini_model" { type = string }
variable "allowed_origins" { type = list(string) }
variable "rate_per_ip" { type = number }
variable "daily_cap" { type = number }
variable "redis_url" { type = string }
variable "redis_token" {
  type      = string
  sensitive = true
}
variable "redeploy_token" {
  type        = string
  default     = ""
  description = "Любое новое значение принудительно пересоздаёт деплой (например, после смены ключа Gemini)"
}
variable "gemini_api_key" {
  type      = string
  default   = ""
  sensitive = true
}
