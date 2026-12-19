# Базовая платформа окружения: API, реестр образов, секрет, Firestore,
# сервисный аккаунт Cloud Run и его минимальные права.

locals {
  apis = [
    "run.googleapis.com",
    "artifactregistry.googleapis.com",
    "cloudbuild.googleapis.com",
    "secretmanager.googleapis.com",
    "firestore.googleapis.com",
    "monitoring.googleapis.com",
    "logging.googleapis.com",
    "billingbudgets.googleapis.com",
    "iam.googleapis.com",
  ]
  collections = ["orbis_${var.env}_ratelimits", "orbis_${var.env}_usage"]
}

resource "google_project_service" "apis" {
  for_each           = toset(local.apis)
  project            = var.project_id
  service            = each.value
  disable_on_destroy = false
}

resource "google_artifact_registry_repository" "images" {
  project       = var.project_id
  location      = var.region
  repository_id = "orbis-${var.env}"
  format        = "DOCKER"
  description   = "Образы сервиса ассистента Orbis (${var.env})"

  cleanup_policies {
    id     = "keep-last-5"
    action = "KEEP"
    most_recent_versions {
      keep_count = 5
    }
  }
  cleanup_policies {
    id     = "delete-old"
    action = "DELETE"
    condition {
      older_than = "2592000s"
    }
  }

  depends_on = [google_project_service.apis]
}

# Значение ключа в Terraform не передаётся и в state не попадает:
# версию секрета добавляет scripts/deploy.sh через gcloud.
resource "google_secret_manager_secret" "gemini_key" {
  project   = var.project_id
  secret_id = "orbis-${var.env}-gemini-api-key"
  replication {
    auto {}
  }
  labels     = { app = "orbis", env = var.env }
  depends_on = [google_project_service.apis]
}

resource "google_firestore_database" "db" {
  project                 = var.project_id
  name                    = var.firestore_database
  location_id             = var.region
  type                    = "FIRESTORE_NATIVE"
  delete_protection_state = var.env == "prod" ? "DELETE_PROTECTION_ENABLED" : "DELETE_PROTECTION_DISABLED"
  deletion_policy         = var.env == "prod" ? "ABANDON" : "DELETE"
  depends_on              = [google_project_service.apis]
}

# TTL: окна лимитов и суточные счётчики удаляются Firestore автоматически по полю expireAt.
resource "google_firestore_field" "ttl" {
  for_each   = toset(local.collections)
  project    = var.project_id
  database   = google_firestore_database.db.name
  collection = each.value
  field      = "expireAt"
  ttl_config {}
  index_config {}
}

resource "google_service_account" "run" {
  project      = var.project_id
  account_id   = "orbis-${var.env}-run"
  display_name = "Orbis assistant (${var.env}) — Cloud Run runtime"
}

# Чтение только своего секрета.
resource "google_secret_manager_secret_iam_member" "run_reads_key" {
  project   = var.project_id
  secret_id = google_secret_manager_secret.gemini_key.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.run.email}"
}

# Чтение и запись только в базу своего окружения (IAM condition по имени БД).
resource "google_project_iam_member" "run_uses_firestore" {
  project = var.project_id
  role    = "roles/datastore.user"
  member  = "serviceAccount:${google_service_account.run.email}"
  condition {
    title      = "only-${var.env}-database"
    expression = "resource.name.startsWith(\"projects/${var.project_id}/databases/${var.firestore_database}\")"
  }
}

# Отдельный аккаунт для Cloud Build: только запись образов, чтение исходников и запись логов.
resource "google_service_account" "build" {
  project      = var.project_id
  account_id   = "orbis-${var.env}-build"
  display_name = "Orbis assistant (${var.env}) — Cloud Build"
}

resource "google_artifact_registry_repository_iam_member" "build_pushes" {
  project    = var.project_id
  location   = var.region
  repository = google_artifact_registry_repository.images.name
  role       = "roles/artifactregistry.writer"
  member     = "serviceAccount:${google_service_account.build.email}"
}

resource "google_project_iam_member" "build_roles" {
  for_each = toset(["roles/logging.logWriter", "roles/storage.objectViewer"])
  project  = var.project_id
  role     = each.value
  member   = "serviceAccount:${google_service_account.build.email}"
}
