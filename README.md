# web-angular-aql-query

![Angular 22](https://img.shields.io/badge/Angular-22-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Material UI](https://img.shields.io/badge/Material%20UI-007FFF?style=for-the-badge&logo=mui&logoColor=white)
![Python 3.12](https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Node.js 22](https://img.shields.io/badge/Node.js-22-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

## Description
A secured api/frontend for the AQL platform.
Features
- Ad hoc queries
- Query wizard
- System sources

---

## Screenshots

![Home](https://bearddaniel80-netizen.github.io/web-assets-lib/aql-query/angular/angular_app_00.png)
![Query](https://bearddaniel80-netizen.github.io/web-assets-lib/aql-query/angular/angular_app_01.png)
![Query Builder Wizard: source](https://bearddaniel80-netizen.github.io/web-assets-lib/aql-query/angular/angular_app_02.png)
![Query Builder Wizard: fields](https://bearddaniel80-netizen.github.io/web-assets-lib/aql-query/angular/angular_app_03.png)
![Query Builder Wizard: order by](https://bearddaniel80-netizen.github.io/web-assets-lib/aql-query/angular/angular_app_04.png)
![Query ready to run](https://bearddaniel80-netizen.github.io/web-assets-lib/aql-query/angular/angular_app_05.png)
![Query completed](https://bearddaniel80-netizen.github.io/web-assets-lib/aql-query/angular/angular_app_06.png)
![Full query dialog](https://bearddaniel80-netizen.github.io/web-assets-lib/aql-query/angular/angular_app_07.png)
![Query results](https://bearddaniel80-netizen.github.io/web-assets-lib/aql-query/angular/angular_app_08.png)
![System sources](https://bearddaniel80-netizen.github.io/web-assets-lib/aql-query/angular/angular_app_09.png)
![System source details](https://bearddaniel80-netizen.github.io/web-assets-lib/aql-query/angular/angular_app_10.png)
![System source details, scrolled](https://bearddaniel80-netizen.github.io/web-assets-lib/aql-query/angular/angular_app_11.png)

---

## Dependencies

- [Aegis Link](https://github.com/bearddaniel80-netizen/aegis-link.git)
- [Angular Component Library](https://github.com/bearddaniel80-netizen/typescript-angular-lib.git)
- [AQL Public](https://github.com/bearddaniel80-netizen/aql-public.git)

---

## Endpoints
These endpoint can also be reached with 
```bash
curl -ikL localhost
```
while services are running.

### /api/query/submit/{query}
Creates async job, to execute query

### /api/query/reaults/{jobId}
Returns results of query.

### /api/system/list
Displays all possible system sources.

### /api/system/fields/{source}
Returns names of fields in a given source

### /api/system/{source}
Shows individual sources.

### /api/index
Shows README from AQL.

---

## To run

### Kubernetes

```bash
# copy your real files over the placeholders first
cp ./minio/init-minio.sh stack/files/init-minio.sh
cp ./minio/policy.json   stack/files/policy.json

helm install myapp ./stack \
  --set minio.bucket=YOUR_BUCKET \
  --set secrets.fastapiInternalKey=... \
  --set secrets.minioAppUser=... --set secrets.minioAppPassword=... \
  --set secrets.minioRootUser=... --set secrets.minioRootPassword=...
```

### Start services
```bash
docker compose up --build
```

### View frontend
[localhost](https://localhost)

### Health check
```bash
curl -ikL localhost/health
```

### Call API
```bash
curl -ikL localhost/api/data
```

### Run playwrite tests
```bash
docker compose --profile test up
```

### Stop services
```bash
docker compose down
```

### Cleanup docker
```bash
docker volume prune && docker system prune
```
---

## Services

### Caddy
Reverse proxy with additional rate limit plugin. Manages self-signed ssl certificates.

### FastAPI
A python based api only gateway protected by docker secrets file. Being python based, can use `subprocess` function to make external calls to AQL platform applications.

### Frontend
A Typescript / Angular simple page that displays api data.

### Node
A nodejs express BFF (backend for frontend) gateway protected by docker secrets file.

### Playwrite
Tests browser and api.

---

## Creating docker secrets
```bash
openssl rand -hex 32
```

---

## How docker secrets are shared
```text
             Docker secret
                  │
          ┌───────┴────────┐
          ▼                ▼
       Node.js           FastAPI
          │                │
          └── same key ────┘
```

---
## Network Flow

```text
                  PUBLIC
        ┌───────────┼───────────┐
        │           │           │
      Caddy      frontend     MinIO
        │                       │
        │                       │
        └───────────────────────┘

                  BACKEND
        ┌───────────┼───────────┐
        │           │           │
       Node      FastAPI       MinIO
```
---

## System Flow

```mermaid
flowchart TB
    %% Application Architecture
    node_0["Browser"]
    node_1["Frontend"]
    node_0 --> node_1
    node_2["Caddy"]
    node_1 --> node_2
    node_3["Node"]
    node_2 --> node_3
    node_4["FastAPI"]
    node_3 --> node_4
```

## Reference
This is a web implementation of a [CLI tool](https://github.com/bearddaniel80-netizen/aql-public.git).