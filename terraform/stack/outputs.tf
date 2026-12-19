output "image_repo" { value = module.platform.image_repo }
output "secret_id" { value = module.platform.secret_id }
output "service_account" { value = module.platform.service_account_email }
output "build_service_account" { value = module.platform.build_service_account_email }
output "service_url" { value = var.deploy_service ? module.service[0].url : null }
