# Сервис ассистента в Cloud Run: масштаб 0..N, секрет из Secret Manager, публичный доступ.

resource "google_cloud_run_v2_service" "assistant" {
  project             = var.project_id
  name                = "orbis-assistant-${var.env}"
  location            = var.region
  ingress             = "INGRESS_TRAFFIC_ALL"
  deletion_protection = false
  labels              = { app = "orbis", env = var.env }

  template {
    service_account                  = var.service_account_email
    timeout                          = "30s"
    max_instance_request_concurrency = 40

    scaling {
      min_instance_count = 0
      max_instance_count = var.max_instances
    }

    containers {
      image = var.image
      ports {
        container_port = 8080
      }
      resources {
        limits            = { cpu = "1", memory = "512Mi" }
        cpu_idle          = true
        startup_cpu_boost = true
      }

      env {
        name  = "APP_ENV"
        value = var.env
      }
      env {
        name  = "GEMINI_MODEL"
        value = var.gemini_model
      }
      env {
        name  = "ALLOWED_ORIGINS"
        value = join(",", var.allowed_origins)
      }
      env {
        name  = "USE_FIRESTORE"
        value = "true"
      }
      env {
        name  = "FIRESTORE_DATABASE"
        value = var.firestore_database
      }
      env {
        name  = "RATE_PER_IP"
        value = tostring(var.rate_per_ip)
      }
      env {
        name  = "DAILY_CAP"
        value = tostring(var.daily_cap)
      }
      env {
        name = "GEMINI_API_KEY"
        value_source {
          secret_key_ref {
            secret  = var.secret_id
            version = "latest"
          }
        }
      }

      startup_probe {
        http_get {
          path = "/healthz"
        }
        period_seconds    = 3
        failure_threshold = 5
      }
    }
  }
}

# Приложение открывается в браузере без входа, поэтому сервис публичный;
# защита — CORS, лимиты и дневной потолок запросов внутри сервиса.
resource "google_cloud_run_v2_service_iam_member" "public" {
  project  = var.project_id
  location = var.region
  name     = google_cloud_run_v2_service.assistant.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}
