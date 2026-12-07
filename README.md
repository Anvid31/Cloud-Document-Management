# Cloud Document Management

Microservices-based document management system with local AI integration (Ollama), JWT and OAuth authentication, and PDF export.

## Features

- Documents and nested folders, with favorites, colors and bulk actions
- Share links that can be revoked
- Sign-in with email, Google or GitHub
- Chat, search and summaries with a local LLM, so documents are not sent to an external AI provider
- Text editor with PDF export

## Architecture

```mermaid
flowchart LR
    W[web-client<br/>React] --> G[api-gateway<br/>Express]
    W --> AI[ai-service<br/>LangChain]
    G --> A[auth-service]
    G --> D[document-service]
    G --> S[storage-service]
    A --> M[(MongoDB)]
    D --> M
    S --> V[(Upload volume)]
    AI --> O[Ollama]
```

## Stack

| Layer | Tech |
|---|---|
| Frontend | React, TypeScript, jsPDF, html2canvas |
| Gateway and services | Node.js, Express, TypeScript |
| Auth | JWT, Passport (Google and GitHub OAuth) |
| AI | LangChain, Ollama (`llama3.2:1b`) |
| Database | MongoDB |
| Infrastructure | Docker Compose |

## Getting started

```bash
git clone https://github.com/Anvid31/Cloud-Document-Management.git && cd Cloud-Document-Management
cp .env.template .env                              # set JWT_SECRET; OAuth keys are optional
docker compose up -d --build
docker compose exec ollama ollama pull llama3.2:1b # first run only
```

Open `http://localhost:3004`. The API gateway listens on `http://localhost:3000`.

## Status

Portfolio project for local use. Before any public deployment, set a strong `JWT_SECRET`, close the MongoDB, Ollama and internal service ports, and restrict CORS.
