# Cloud Document Management

Microservices-based document management system with local AI integration (Ollama), JWT authentication, and PDF export.

## Architecture

```
web-client (React) → api-gateway (Express + JWT) → services
                                                    ├── auth-service
                                                    ├── document-service
                                                    ├── storage-service
                                                    └── ai-service (Ollama)
```

## Stack

| Layer | Tech |
|---|---|
| Frontend | React, React Router, Axios, jsPDF, html2canvas |
| API Gateway | Node.js, Express, JWT, http-proxy-middleware |
| Backend services | TypeScript, Node.js |
| AI | Ollama (local LLM) |
| Database | MongoDB |
| Infrastructure | Docker, Docker Compose |

## Getting started

```bash
cp .env.template .env   # configure environment variables
docker-compose up -d    # spin up all services
```

The web client is available at `http://localhost:3000` by default.