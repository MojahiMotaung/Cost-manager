# Cost Manager Microservices Platform

A comprehensive expense management platform built with TypeScript microservices architecture, React frontend, and Kubernetes deployment.

## Architecture

The platform consists of:

- **API Gateway**: JWT authentication, request routing, rate limiting
- **Expense Service**: CRUD operations for expenses and categories (PostgreSQL + Prisma)
- **OCR Service**: Receipt image processing and data extraction (Google Cloud Vision API)
- **Search/Reporting Service**: Full-text search and reporting (Elasticsearch + Redis)
- **Frontend**: React + TypeScript + Tailwind CSS

## Tech Stack

- **Language**: TypeScript (strict mode)
- **Backend**: Node.js + Express
- **Database**: PostgreSQL (Prisma ORM)
- **Search**: Elasticsearch
- **Cache**: Redis
- **Frontend**: React + TypeScript + Tailwind CSS
- **Containerization**: Docker
- **Orchestration**: Kubernetes
- **Monitoring**: Prometheus + Grafana
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)
- **CI/CD**: GitHub Actions

## Project Structure

```
/
├── services/              # Microservices
│   ├── api-gateway/
│   ├── expense-service/
│   ├── ocr-service/
│   └── search-service/
├── frontend/             # React frontend
├── infrastructure/       # K8s manifests and Helm charts
│   ├── k8s/
│   └── helm/
├── scripts/              # Deployment scripts
├── docs/                 # Documentation
└── .github/workflows/    # CI/CD pipelines
```

## Development Setup

See [docs/development-setup.md](docs/development-setup.md) for detailed setup instructions.

## Deployment

See [docs/deployment-guide.md](docs/deployment-guide.md) for deployment instructions.

## Contributing

See [docs/contributing.md](docs/contributing.md) for contributing guidelines.
