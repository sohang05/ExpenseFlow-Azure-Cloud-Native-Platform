terraform {
  backend "azurerm" {
    resource_group_name  = "ExpenseFlow-TFState-RG"
    storage_account_name = "expenseflowtfstate01"
    container_name       = "tfstate"
    key                  = "expenseflow-prod.tfstate"
  }
}