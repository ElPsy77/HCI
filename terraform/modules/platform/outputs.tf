output "image_repo" {
  description = "Путь реестра для docker push"
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.images.repository_id}"
}
output "secret_id" { value = google_secret_manager_secret.gemini_key.secret_id }
output "service_account_email" { value = google_service_account.run.email }
output "firestore_database" { value = google_firestore_database.db.name }
output "build_service_account_email" { value = google_service_account.build.email }
