variable "tfc_organization" {
  type        = string
  description = "Организация HCP Terraform (та же, что в TF_CLOUD_ORGANIZATION)"
}
variable "vercel_team" {
  type        = string
  description = "ID команды Vercel"
}
variable "project_name" {
  type    = string
  default = "orbis-iitu-assistant-dev"
}
variable "gemini_model" {
  type    = string
  default = "gemini-3.5-flash-lite"
}
variable "allowed_origins" {
  type    = list(string)
  default = ["http://localhost:8081", "https://elpsy77.github.io"]
}
variable "rate_per_ip" {
  type    = number
  default = 60
}
variable "daily_cap" {
  type    = number
  default = 200
}
variable "redeploy_token" {
  type    = string
  default = ""
}
variable "gemini_api_key" {
  type        = string
  default     = ""
  sensitive   = true
  description = "Ключ Gemini API (из секрета GEMINI_API_KEY в GitHub Actions)"
}
