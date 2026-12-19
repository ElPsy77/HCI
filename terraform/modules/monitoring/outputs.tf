output "notification_channel" { value = try(google_monitoring_notification_channel.email[0].id, null) }
output "uptime_check_id" { value = google_monitoring_uptime_check_config.health.uptime_check_id }
