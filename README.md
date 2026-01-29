# AMAGGI Dashboard (Railway)

Este repositório serve o arquivo `dashboard_banco_dados.html` (e o CSS) via um servidor Node simples, compatível com o deploy no Railway.

## Rodar localmente

1. Instale o Node.js (18+)
2. Rode:

```bash
npm install
npm start
```

Abra `http://localhost:3000`.

## Deploy no Railway

- Crie um novo projeto a partir do repositório (GitHub/Upload)
- O Railway detecta Node pelo `package.json` e roda `npm start`
- O servidor escuta em `0.0.0.0` e usa a porta do Railway via `PORT` (variável de ambiente)

Healthcheck: `GET /healthz`
