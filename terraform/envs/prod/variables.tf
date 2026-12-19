variable "project_id" {
  type        = string
  description = "ID проекта GCP"
}
variable "region" {
  type    = string
  default = "europe-west1"
}
variable "deploy_service" {
  type    = bool
  default = true
}
variable "image" {
  type        = string
  default     = ""
  description = "Полный путь образа в Artifact Registry"
}
variable "gemini_model" {
  type    = string
  default = "gemini-2.5-flash-lite"
}
variable "allowed_origins" {
  type    = list(string)
  default = ["https://elpsy77.github.io"]
}
variable "rate_per_ip" {
  type    = number
  default = 30
}
variable "daily_cap" {
  type    = number
  default = 1000
}
variable "max_instances" {
  type    = number
  default = 3
}
variable "alert_email" {
  type    = string
  default = ""
}
variable "billing_account" {
  type        = string
  default     = ""
  description = "ID платёжного аккаунта для бюджета; пусто — бюджет не создаётся"
}
variable "budget_amount" {
  type    = number
  default = 5
}
variable "budget_currency" {
  type    = string
  default = "USD"
}
