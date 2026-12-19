variable "project_id" {
  type        = string
  description = "ID проекта GCP"
}
variable "region" {
  type    = string
  default = "europe-west1"
}
variable "env" {
  type = string
  validation {
    condition     = contains(["dev", "prod"], var.env)
    error_message = "env: dev или prod"
  }
}
variable "firestore_database" {
  type        = string
  description = "Имя базы Firestore: (default) для prod, отдельная для dev"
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
variable "latency_alert_ms" {
  type    = number
  default = 8000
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
