- task: Docker@2
  displayName: Build and Push Frontend

  inputs:
    command: buildAndPush
    repository: expenseflow/frontend
    dockerfile: frontend/Dockerfile
    containerRegistry: $(dockerRegistryServiceConnection)
    tags: |
      $(tag)
      latest