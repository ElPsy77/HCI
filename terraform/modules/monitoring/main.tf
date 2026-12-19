# Мониторинг: проверка доступности, лог-метрики, алерты на почту и дашборд.

locals {
  host     = trimsuffix(trimprefix(var.service_url, "https://"), "/")
  channels = var.alert_email == "" ? [] : [google_monitoring_notification_channel.email[0].id]
  svc      = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=\"${var.service_name}\""
}

resource "google_monitoring_notification_channel" "email" {
  count        = var.alert_email == "" ? 0 : 1
  project      = var.project_id
  display_name = "Orbis ${var.env} alerts"
  type         = "email"
  labels       = { email_address = var.alert_email }
}

resource "google_monitoring_uptime_check_config" "health" {
  project      = var.project_id
  display_name = "orbis-${var.env}-healthz"
  timeout      = "10s"
  period       = "300s"

  http_check {
    path         = "/healthz"
    port         = 443
    use_ssl      = true
    validate_ssl = true
  }
  monitored_resource {
    type   = "uptime_url"
    labels = { project_id = var.project_id, host = local.host }
  }
  content_matchers {
    content = "\"ok\":true"
  }
}

# Лог-метрики из структурированных логов сервиса (jsonPayload).
resource "google_logging_metric" "upstream_errors" {
  project = var.project_id
  name    = "orbis_${var.env}_upstream_errors"
  filter  = "${local.svc} AND jsonPayload.component=\"assistant\" AND jsonPayload.status=502"
  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
  }
}

resource "google_logging_metric" "rate_limited" {
  project = var.project_id
  name    = "orbis_${var.env}_rate_limited"
  filter  = "${local.svc} AND jsonPayload.component=\"assistant\" AND jsonPayload.status=429"
  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    labels {
      key        = "reason"
      value_type = "STRING"
    }
  }
  label_extractors = { reason = "EXTRACT(jsonPayload.limit)" }
}

resource "google_logging_metric" "prompt_guard" {
  project = var.project_id
  name    = "orbis_${var.env}_prompt_guard"
  filter  = "${local.svc} AND jsonPayload.guard=\"leak\""
  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
  }
}

resource "google_monitoring_alert_policy" "uptime" {
  project               = var.project_id
  display_name          = "Orbis ${var.env}: сервис недоступен"
  combiner              = "OR"
  notification_channels = local.channels
  conditions {
    display_name = "uptime check failed"
    condition_threshold {
      filter          = "metric.type=\"monitoring.googleapis.com/uptime_check/check_passed\" AND resource.type=\"uptime_url\" AND metric.label.check_id=\"${google_monitoring_uptime_check_config.health.uptime_check_id}\""
      comparison      = "COMPARISON_GT"
      threshold_value = 1
      duration        = "600s"
      aggregations {
        alignment_period     = "1200s"
        per_series_aligner   = "ALIGN_NEXT_OLDER"
        cross_series_reducer = "REDUCE_COUNT_FALSE"
        group_by_fields      = ["resource.label.*"]
      }
    }
  }
}

resource "google_monitoring_alert_policy" "latency" {
  project               = var.project_id
  display_name          = "Orbis ${var.env}: p95 задержки выше ${var.latency_alert_ms} мс"
  combiner              = "OR"
  notification_channels = local.channels
  conditions {
    display_name = "p95 request latency"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_latencies\" AND ${local.svc}"
      comparison      = "COMPARISON_GT"
      threshold_value = var.latency_alert_ms
      duration        = "300s"
      aggregations {
        alignment_period     = "300s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
    }
  }
}

resource "google_monitoring_alert_policy" "errors" {
  project               = var.project_id
  display_name          = "Orbis ${var.env}: ошибки модели или 5xx"
  combiner              = "OR"
  notification_channels = local.channels
  conditions {
    display_name = "5xx responses"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" AND ${local.svc} AND metric.label.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 5
      duration        = "0s"
      aggregations {
        alignment_period     = "600s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
    }
  }
  conditions {
    display_name = "Gemini upstream errors"
    condition_threshold {
      filter          = "metric.type=\"logging.googleapis.com/user/${google_logging_metric.upstream_errors.name}\" AND resource.type=\"cloud_run_revision\""
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      aggregations {
        alignment_period     = "600s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
    }
  }
}

resource "google_monitoring_alert_policy" "quota" {
  project               = var.project_id
  display_name          = "Orbis ${var.env}: срабатывают лимиты запросов"
  combiner              = "OR"
  notification_channels = local.channels
  conditions {
    display_name = "rate-limited requests"
    condition_threshold {
      filter          = "metric.type=\"logging.googleapis.com/user/${google_logging_metric.rate_limited.name}\" AND resource.type=\"cloud_run_revision\""
      comparison      = "COMPARISON_GT"
      threshold_value = 20
      duration        = "0s"
      aggregations {
        alignment_period     = "3600s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
    }
  }
}

resource "google_monitoring_dashboard" "main" {
  project = var.project_id
  dashboard_json = jsonencode({
    displayName = "Orbis assistant (${var.env})"
    mosaicLayout = {
      columns = 12
      tiles = [
        for i, w in [
          { title = "Запросы по кодам ответа", filter = "metric.type=\"run.googleapis.com/request_count\" AND ${local.svc}", aligner = "ALIGN_RATE", reducer = "REDUCE_SUM", group = ["metric.label.response_code_class"] },
          { title = "Задержка p50, мс", filter = "metric.type=\"run.googleapis.com/request_latencies\" AND ${local.svc}", aligner = "ALIGN_PERCENTILE_50", reducer = "REDUCE_MAX", group = [] },
          { title = "Задержка p95, мс", filter = "metric.type=\"run.googleapis.com/request_latencies\" AND ${local.svc}", aligner = "ALIGN_PERCENTILE_95", reducer = "REDUCE_MAX", group = [] },
          { title = "Активные инстансы", filter = "metric.type=\"run.googleapis.com/container/instance_count\" AND ${local.svc}", aligner = "ALIGN_MAX", reducer = "REDUCE_SUM", group = [] },
          { title = "Ошибки Gemini", filter = "metric.type=\"logging.googleapis.com/user/${google_logging_metric.upstream_errors.name}\" AND resource.type=\"cloud_run_revision\"", aligner = "ALIGN_SUM", reducer = "REDUCE_SUM", group = [] },
          { title = "Отказы по лимитам", filter = "metric.type=\"logging.googleapis.com/user/${google_logging_metric.rate_limited.name}\" AND resource.type=\"cloud_run_revision\"", aligner = "ALIGN_SUM", reducer = "REDUCE_SUM", group = ["metric.label.reason"] },
          ] : {
          xPos   = (i % 2) * 6
          yPos   = floor(i / 2) * 4
          width  = 6
          height = 4
          widget = {
            title = w.title
            xyChart = {
              dataSets = [{
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = w.filter
                    aggregation = {
                      alignmentPeriod    = "300s"
                      perSeriesAligner   = w.aligner
                      crossSeriesReducer = w.reducer
                      groupByFields      = w.group
                    }
                  }
                }
              }]
            }
          }
        }
      ]
    }
  })
}
