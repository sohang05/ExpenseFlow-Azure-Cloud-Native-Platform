# ExpenseFlow - Cloud Native Expense Management Platform

<p align="center">

![Azure](https://img.shields.io/badge/Microsoft%20Azure-Cloud-blue?logo=microsoftazure)
![Kubernetes](https://img.shields.io/badge/Kubernetes-AKS-326CE5?logo=kubernetes)
![Terraform](https://img.shields.io/badge/IaC-Terraform-844FBA?logo=terraform)
![Docker](https://img.shields.io/badge/Container-Docker-2496ED?logo=docker)
![Azure DevOps](https://img.shields.io/badge/CI%2FCD-Azure%20DevOps-0078D7?logo=azuredevops)
![FastAPI](https://img.shields.io/badge/API-FastAPI-009688?logo=fastapi)
![React](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react)
![Grafana](https://img.shields.io/badge/Monitoring-Grafana-F46800?logo=grafana)
![Prometheus](https://img.shields.io/badge/Metrics-Prometheus-E6522C?logo=prometheus)
![License](https://img.shields.io/badge/License-MIT-green)

</p>

---

## Project Overview

ExpenseFlow is a **production-style Cloud Native Expense Management Platform** designed to simulate how modern organizations build, deploy and operate containerized applications on Microsoft Azure.

Unlike a typical CRUD application, this project focuses heavily on **DevOps Engineering**, **Cloud Infrastructure**, **Infrastructure as Code**, **Container Orchestration**, **CI/CD**, **Monitoring**, **Troubleshooting**, and **Production Deployment Practices**.

The primary objective was to gain real-world hands-on experience with enterprise-grade DevOps tools by designing and deploying an end-to-end application similar to what is commonly found in modern software companies.

The application enables users to securely manage expenses while the infrastructure demonstrates a complete cloud-native deployment lifecycle.

---

# Live Demonstration

## Application

📷 Login Page

```
docs/screenshots/login.png
```

📷 Dashboard

```
docs/screenshots/dashboard.png
```

📷 Expense Management

```
docs/screenshots/expenses.png
```

📷 Analytics

```
docs/screenshots/analytics.png
```

---

## Infrastructure Monitoring

Grafana Dashboards

```
docs/screenshots/grafana-dashboard.png
```

Prometheus Monitoring

```
docs/screenshots/prometheus.png
```

Azure Kubernetes Service

```
docs/screenshots/aks.png
```

---

## Demo Video

A complete walkthrough of the project is available below.

```
docs/videos/demo.mp4
```

The demo includes:

- User Authentication
- Expense CRUD Operations
- Dashboard
- Kubernetes Deployment
- Azure DevOps CI/CD
- Monitoring using Grafana
- Infrastructure Overview

---

# Objectives

The purpose of building this project was to gain practical experience with:

- Cloud Native Application Development
- Microsoft Azure Services
- Azure Kubernetes Service (AKS)
- Azure DevOps Pipelines
- Docker Containerization
- Kubernetes Deployments
- Infrastructure as Code using Terraform
- Container Registry
- CI/CD Automation
- Monitoring & Observability
- Production Deployment Practices
- Cloud Networking
- Kubernetes Ingress
- Secret Management
- Troubleshooting Production Issues

This project intentionally follows enterprise deployment patterns instead of a simple local Docker deployment.

---

# Key Features

## Application Features

- User Authentication using JWT
- Expense Management
- Category Management
- Dashboard
- Analytics
- Secure REST API
- Responsive React UI

---

## DevOps Features

- Dockerized Frontend & Backend
- Azure Container Registry (ACR)
- Azure Kubernetes Service (AKS)
- Kubernetes Deployments
- Kubernetes Services
- Kubernetes Secrets
- NGINX Ingress Controller
- Azure DevOps CI Pipeline
- Azure DevOps CD Pipeline
- Infrastructure as Code using Terraform
- Remote Terraform State
- Prometheus Monitoring
- Grafana Dashboards
- Health Probes
- Rolling Updates
- Resource Requests & Limits

---

# High Level Architecture

```mermaid
flowchart LR

Developer --> AzureDevOps

AzureDevOps --> CI

CI --> Docker

Docker --> ACR

ACR --> CD

CD --> AKS

AKS --> Frontend

AKS --> Backend

Backend --> CosmosDB

AKS --> Prometheus

Prometheus --> Grafana
```

---

# End-to-End Workflow

```mermaid
flowchart TD

A[Developer Pushes Code]

A --> B[Azure DevOps Repository]

B --> C[CI Pipeline]

C --> D[Install Dependencies]

D --> E[Run Tests]

E --> F[Build Docker Images]

F --> G[Push Images to Azure Container Registry]

G --> H[Release Pipeline]

H --> I[Deploy to AKS]

I --> J[Kubernetes Deployment]

J --> K[NGINX Ingress]

K --> L[Users Access Application]

L --> M[Prometheus Scrapes Metrics]

M --> N[Grafana Dashboards]
```

---

# Complete Infrastructure

```text
                    Internet
                        │
                        │
                Public Load Balancer
                        │
                NGINX Ingress Controller
                        │
        ┌───────────────┴────────────────┐
        │                                │
Frontend Service                  Backend Service
        │                                │
 React Pod 1                      FastAPI Pod 1
 React Pod 2                      FastAPI Pod 2
                                        │
                                        │
                             Azure Cosmos DB
                                   Mongo API

──────────────────────────────────────────────────

Container Images
        │
Azure Container Registry

──────────────────────────────────────────────────

Infrastructure

Terraform
Azure Resource Group
Azure Kubernetes Service
Azure Container Registry
Azure Cosmos DB

──────────────────────────────────────────────────

Monitoring

Prometheus

↓

Node Exporter

↓

kube-state-metrics

↓

Grafana
```

---

# Application Workflow

```mermaid
sequenceDiagram

participant User

participant React

participant FastAPI

participant CosmosDB

User->>React: Login

React->>FastAPI: POST /api/auth/login

FastAPI->>CosmosDB: Validate User

CosmosDB-->>FastAPI: User Data

FastAPI-->>React: JWT Token

React-->>User: Dashboard

User->>React: Create Expense

React->>FastAPI: POST /expenses

FastAPI->>CosmosDB: Save Expense

CosmosDB-->>FastAPI: Success

FastAPI-->>React: Response

React-->>User: Expense Added
```

---

# Project Highlights

✔ Production-style Kubernetes Deployment

✔ Enterprise CI/CD Pipeline

✔ Infrastructure as Code

✔ Cloud Native Architecture

✔ Azure Managed Services

✔ Kubernetes Ingress

✔ Rolling Deployments

✔ Monitoring & Observability

✔ Dockerized Microservice Architecture

✔ Remote Terraform State

✔ Production Health Checks

✔ Resource Management

✔ Secret Management

✔ End-to-End Deployment Automation

---

# Why This Project?

Most portfolio projects stop after building the application.

This project goes significantly further by demonstrating the responsibilities typically handled by a DevOps or Platform Engineer.

Instead of focusing only on application development, the project includes:

- Designing cloud infrastructure
- Deploying production-ready containers
- Building CI/CD pipelines
- Managing Kubernetes workloads
- Monitoring applications
- Managing infrastructure with Terraform
- Handling secrets securely
- Debugging production deployment issues
- Operating a cloud-native platform

The result is a project that closely resembles the architecture and deployment practices used by modern software organizations.

---

# Repository Structure

The repository is organized into separate components for application code, infrastructure, deployment manifests, and documentation.

A detailed explanation of the repository structure is provided in the next section of this documentation.

---

# ⚙️ Infrastructure as Code (Terraform)

The Azure infrastructure is provisioned using **Terraform**, making the entire cloud environment reproducible, version-controlled, and automated.

## Resources Provisioned

- Azure Resource Group
- Azure Container Registry (ACR)
- Azure Cosmos DB (MongoDB API)

Project Structure

```
terraform/
│
├── provider.tf
├── versions.tf
├── resource-group.tf
├── acr.tf
├── cosmos.tf
└── backend.tf
```

Terraform Workflow

```
Developer
     │
     ▼
Terraform Code
     │
terraform init
     │
terraform plan
     │
terraform apply
     │
     ▼
Azure Infrastructure
```

Terraform Remote State

```
Terraform
     │
     ▼
Azure Storage Account
        │
        ▼
tfstate Container
        │
        ▼
terraform.tfstate
```

Advantages

- Shared remote state
- State locking
- Prevents concurrent modifications
- Centralized infrastructure management
- Easy rollback

---

# ☸ Kubernetes Architecture

ExpenseFlow runs on **Azure Kubernetes Service (AKS)**.

```
                   Azure Kubernetes Service

             +-------------------------------+
             |         expenseflow           |
             +-------------------------------+

        +----------------+   +----------------+
        | Frontend Pods  |   | Backend Pods   |
        | React + Nginx  |   | FastAPI        |
        +----------------+   +----------------+
                │                   │
                └──────────┬────────┘
                           │
                     Kubernetes Service
                           │
                    Azure Load Balancer
                           │
                     Public IP Address
```

Monitoring namespace

```
monitoring

├── Prometheus
├── Grafana
├── AlertManager
├── kube-state-metrics
├── Node Exporter
└── Prometheus Operator
```

---

# 🚀 CI/CD Pipeline

The project follows a complete DevOps workflow using **Azure DevOps Pipelines**.

```
Developer Push

        │

        ▼

Azure DevOps Repository

        │

        ▼

CI Pipeline

    Build Backend
    Build Frontend
    Run Tests
    Build Docker Images
    Push Images to Azure Container Registry

        │

        ▼

CD Pipeline

    Update Kubernetes Deployment
    Rolling Update
    Verify Deployment
```

Pipeline Stages

### Continuous Integration

- Checkout Repository
- Install Dependencies
- Run Tests
- Build Docker Images
- Push Docker Images to Azure Container Registry

### Continuous Deployment

- Pull latest images
- Deploy to AKS
- Rolling Update
- Health Checks
- Application available without downtime

---

# 📊 Monitoring

The cluster is monitored using **Prometheus** and **Grafana**.

Collected Metrics

- CPU Usage
- Memory Usage
- Pod Health
- Node Health
- Container Restarts
- Kubernetes Objects
- Deployment Status
- Resource Utilization

Dashboard JSON files are available under

```
docs/
    grafana/
```

These dashboards can be imported into any Grafana instance.

---

# 📷 Screenshots

Place screenshots inside

```
docs/screenshots/
```

Suggested screenshots

```
Azure Portal

✔ Resource Group
✔ Azure Container Registry
✔ Cosmos DB
✔ AKS Cluster
✔ Public IP

Azure DevOps

✔ CI Pipeline Success
✔ CD Pipeline Success
✔ Pipeline History

Kubernetes

✔ kubectl get pods
✔ kubectl get svc
✔ kubectl get deployments

Application

✔ Login Page
✔ Dashboard
✔ Expenses
✔ Finance Page

Monitoring

✔ Grafana Dashboard
✔ Prometheus Targets
✔ Kubernetes Metrics

Terraform

✔ terraform plan
✔ terraform apply
```

Example

```
docs/
    screenshots/
        architecture.png
        azure-resources.png
        aks.png
        grafana-dashboard.png
        login-page.png
        dashboard.png
        pipeline-success.png
```

---

# 🎥 Demo Video

A complete walkthrough of the application is available here.

```
docs/demo/

ExpenseFlow-Demo.mp4
```

Suggested demo sequence

1. Application overview
2. Login
3. Dashboard
4. Create Expense
5. Finance Module
6. Azure Resources
7. Terraform
8. Azure DevOps Pipeline
9. Kubernetes Deployment
10. Grafana Monitoring

---

# ▶ Running the Project

## Clone Repository

```bash
git clone https://github.com/<username>/<repository>.git

cd repository
```

---

## Backend

```bash
cd backend

python -m venv .venv

source .venv/bin/activate
```

Windows

```powershell
.venv\Scripts\activate
```

Install packages

```bash
pip install -r requirements.txt
```

Start Backend

```bash
uvicorn app.main:app --reload
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

## Docker

Build Images

```bash
docker build -t backend .
```

```bash
docker build -t frontend .
```

Run

```bash
docker-compose up -d
```

---

## Kubernetes

Apply namespace

```bash
kubectl apply -f k8s/
```

Check pods

```bash
kubectl get pods
```

Check services

```bash
kubectl get svc
```

Restart deployment

```bash
kubectl rollout restart deployment backend
```

---

## Terraform

Initialize

```bash
terraform init
```

Validate

```bash
terraform validate
```

Plan

```bash
terraform plan
```

Apply

```bash
terraform apply
```

Destroy

```bash
terraform destroy
```

---

# 📖 Frequently Used Commands

Azure Login

```bash
az login
```

Connect AKS

```bash
az aks get-credentials \
--resource-group ExpenseFlow-RG \
--name expenseflow-aks
```

Pods

```bash
kubectl get pods
```

Services

```bash
kubectl get svc
```

Deployments

```bash
kubectl get deployments
```

Logs

```bash
kubectl logs deployment/backend -n expenseflow
```

Describe

```bash
kubectl describe deployment backend
```

Restart

```bash
kubectl rollout restart deployment backend
```

Terraform

```bash
terraform init
terraform fmt
terraform validate
terraform plan
terraform apply
terraform destroy
```

Docker

```bash
docker images

docker ps

docker build

docker push
```

---

# 🔐 Secrets Management

Sensitive values are **never hardcoded**.

Secrets are managed using Kubernetes Secrets.

```
backend-secret

├── MONGO_URL
├── JWT_SECRET
├── ADMIN_EMAIL
├── ADMIN_PASSWORD
├── DB_NAME
└── CORS_ORIGINS
```

This approach prevents sensitive credentials from being exposed in application code.

---

# 📈 Scalability

The architecture supports scaling through Kubernetes.

Possible improvements include

- Horizontal Pod Autoscaler
- Cluster Autoscaler
- Multi-node AKS Cluster
- Azure Key Vault integration
- Azure Application Gateway Ingress
- Azure Monitor
- Managed Identity
- GitOps with ArgoCD
- Helm Charts
- Canary Deployments

# 🤔 Design Decisions

Every technology in this project was selected intentionally based on scalability, maintainability, cost, and learning objectives.

---

# Why Azure?

Although AWS is the most widely used cloud platform, this project was intentionally built on Microsoft Azure.

Reasons:

- Gain hands-on experience with another major cloud provider.
- Learn Azure-native DevOps services.
- Understand differences between AWS and Azure.
- Build a portfolio demonstrating cloud platform versatility.
- Azure DevOps provides excellent CI/CD integration.
- Azure offers free student/startup credits suitable for learning.

Azure Services Used

| Service | Purpose |
|----------|----------|
| Azure Kubernetes Service | Kubernetes Cluster |
| Azure Container Registry | Docker Image Registry |
| Azure Cosmos DB | Managed MongoDB Database |
| Azure Resource Group | Infrastructure Organization |
| Azure Storage Account | Terraform Remote State |
| Azure DevOps | Source Control + CI/CD |

Equivalent AWS Services

| Azure | AWS |
|---------|------|
| AKS | Amazon EKS |
| Azure Container Registry | Amazon ECR |
| Cosmos DB | DocumentDB |
| Azure Storage | Amazon S3 |
| Azure DevOps | CodePipeline + CodeBuild |
| Resource Group | CloudFormation Stack |

---

# Why Kubernetes instead of Docker Compose?

Docker Compose is suitable for local development.

However, production systems require:

- High availability
- Rolling updates
- Automatic recovery
- Load balancing
- Horizontal scaling
- Health checks
- Self-healing

Kubernetes provides all these capabilities.

Example

Docker Compose

```
Frontend
Backend
Database
```

If Backend crashes

```
❌ Manual restart required
```

Kubernetes

```
Backend Pod

↓

Crash

↓

Automatically recreated
```

---

# Why AKS instead of Self-managed Kubernetes?

Managing Kubernetes manually involves

- Control Plane
- etcd
- Certificates
- Networking
- Upgrades
- Security patches

AKS manages these automatically.

Benefits

- Managed control plane
- Integrated Azure authentication
- Easy upgrades
- Lower operational overhead
- Production-ready networking

---

# Why Terraform?

Infrastructure should never be created manually.

Terraform provides

- Infrastructure as Code
- Version control
- Repeatability
- Easy rollback
- Collaboration
- Environment consistency

Instead of

```
Azure Portal

↓

Click

Click

Click

Click

Done
```

Everything is defined in code.

Example

```terraform
resource "azurerm_container_registry" "acr" {

}
```

---

# Why Remote Terraform State?

Initially the project used a local state file.

Problems

- Cannot collaborate
- Easy to lose state
- Pipeline cannot access state
- No locking

Solution

Azure Storage Backend

Benefits

- Centralized
- Locked during deployment
- Shared between local machine and Azure DevOps
- Production best practice

---

# Why Cosmos DB Mongo API?

Reasons

- Fully managed
- No VM management
- MongoDB compatible
- Global availability
- Easy Azure integration
- Scalable

---

# Why Azure Container Registry?

Instead of Docker Hub

Advantages

- Azure authentication
- Faster image pulls
- Private registry
- Integrated with AKS
- Better security

Deployment Flow

```
Docker Build

↓

Azure Container Registry

↓

AKS Pulls Image

↓

Deploy
```

---

# Why Prometheus + Grafana?

Applications without monitoring are difficult to troubleshoot.

Monitoring answers questions like

- Is CPU high?
- Is memory leaking?
- Which pod restarted?
- Is Kubernetes healthy?
- Which deployment failed?

Prometheus collects metrics.

Grafana visualizes them.

---

# 🛠 Problems Encountered During Development

This project was intentionally built from scratch without templates.

Several production-like issues were encountered and resolved.

---

## Issue 1

Terraform wanted to destroy Cosmos DB.

Reason

Terraform configuration no longer contained the Cosmos resource.

Solution

Re-added the resource to Terraform configuration.

---

## Issue 2

Terraform Pipeline could not find backend.

Error

```
ResourceGroupNotFound
```

Reason

Terraform backend Storage Account had not been created.

Solution

Created

- Storage Account
- tfstate container
- backend configuration

---

## Issue 3

Pipeline attempted to recreate existing Azure resources.

Reason

Pipeline was reading a different Terraform state file.

Solution

Configured both local Terraform and Azure DevOps pipeline to use the same remote backend.

---

## Issue 4

Terraform Import Confusion

Terraform reported

```
Resource already managed
```

Reason

Local state and remote state were different.

Solution

Verified backend configuration and migrated state.

---

## Issue 5

AKS Deployment Failed

Reason

Incorrect Kubernetes manifest configuration.

Solution

Validated manifests and deployment configuration.

---

## Issue 6

Backend returned HTTP 500

Reason

Application could not connect to Cosmos DB.

Logs showed

```
Invalid key

Authentication Failed
```

Cause

Cosmos DB access keys had been regenerated after secrets were accidentally committed.

Solution

- Generated new connection string
- Updated Kubernetes Secret
- Restarted backend deployment

---

## Issue 7

Pipeline did not trigger automatically.

Reason

Incorrect trigger configuration.

Solution

Updated Azure DevOps YAML pipeline trigger.

---

## Issue 8

Terraform wanted to recreate infrastructure.

Reason

Pipeline used a different tfstate key.

Solution

Unified backend state configuration.

---

## Issue 9

Frontend received 401 Unauthorized

Reason

Backend authentication failed because database connection was broken.

Fixing Cosmos DB credentials resolved the issue.

---

# 📚 Lessons Learned

This project provided practical experience with cloud-native application deployment.

Key takeaways include:

- Infrastructure should always be managed as code.
- Remote Terraform state is essential for team collaboration.
- Kubernetes Secrets should be used for sensitive configuration.
- CI/CD pipelines should be repeatable and fully automated.
- Monitoring should be implemented from the beginning.
- Containerization simplifies deployment across environments.
- Version control should never include secrets or credentials.
- Terraform state consistency is critical.
- Logs are the first source of truth when debugging deployments.
- Managed cloud services reduce operational complexity.

---

# 🚀 Future Improvements

Potential enhancements include:

Infrastructure

- Azure Key Vault integration
- Managed Identity
- Virtual Network (VNet)
- Private Endpoints
- Azure Application Gateway
- Azure Front Door

Kubernetes

- Horizontal Pod Autoscaler
- Cluster Autoscaler
- Multiple Node Pools
- Ingress Controller
- Helm Charts
- Network Policies

CI/CD

- GitHub Actions support
- GitOps using ArgoCD
- Canary Deployments
- Blue-Green Deployments
- Automatic Rollbacks

Monitoring

- Azure Monitor
- Loki for centralized logs
- Jaeger distributed tracing
- OpenTelemetry
- Alert notifications

Security

- Trivy image scanning
- Azure Defender
- Secret scanning
- RBAC improvements
- Pod Security Standards

---

# 💡 What I Would Do Differently

If rebuilding this project today, I would:

- Provision the AKS cluster entirely with Terraform.
- Separate infrastructure into reusable Terraform modules.
- Use Helm instead of raw Kubernetes manifests.
- Store secrets in Azure Key Vault instead of Kubernetes Secrets.
- Use ArgoCD for GitOps-based deployments.
- Implement multiple deployment environments (Dev, QA, Production).
- Introduce automated integration and end-to-end tests.
- Configure Horizontal Pod Autoscaler based on CPU and memory metrics.
- Add centralized log aggregation with Loki and Grafana.

---

# 🎯 Interview Talking Points

This project demonstrates experience with:

- Azure Cloud Infrastructure
- Infrastructure as Code (Terraform)
- Kubernetes (AKS)
- Docker
- Azure DevOps Pipelines
- CI/CD Automation
- Azure Container Registry
- Cosmos DB
- Monitoring with Prometheus & Grafana
- Kubernetes Secrets
- Troubleshooting Production Deployments
- Remote Terraform State
- Cloud Networking Basics
- Rolling Updates
- Cloud-native Application Deployment

---

# 🏆 Key Achievements

- Provisioned Azure infrastructure using Terraform.
- Configured remote Terraform state with Azure Storage.
- Built automated CI/CD pipelines using Azure DevOps.
- Containerized frontend and backend applications.
- Deployed workloads to Azure Kubernetes Service.
- Integrated Azure Container Registry for image management.
- Configured Kubernetes Secrets for secure configuration.
- Implemented Prometheus and Grafana monitoring.
- Diagnosed and resolved real-world deployment and infrastructure issues.
- Produced a reusable cloud-native deployment architecture.

---

# 📄 License

This project is intended for educational and portfolio purposes.

Feel free to fork, learn from, and adapt the implementation.

---

# 👨‍💻 Author

**Sohan Gurav**

If you found this repository useful or have suggestions for improvement, feel free to open an issue or connect with me on LinkedIn.

⭐ If you found this project helpful, consider giving it a star.