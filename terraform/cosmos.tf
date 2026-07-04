resource "azurerm_cosmosdb_account" "cosmos" {
  name                = "expenseflow-cosmos"
  location            = azurerm_resource_group.expenseflow.location
  resource_group_name = azurerm_resource_group.expenseflow.name

  offer_type = "Standard"
  kind       = "MongoDB"

  automatic_failover_enabled = true

  capabilities {
    name = "EnableMongo"
  }

  capabilities {
    name = "EnableServerless"
  }

  mongo_server_version = "7.0"

  consistency_policy {
    consistency_level = "Session"
  }

  geo_location {
    location          = azurerm_resource_group.expenseflow.location
    failover_priority = 0
  }

  lifecycle {
    prevent_destroy = true
  }
}