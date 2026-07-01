# LYNXNODE-TRUST — Trust Provider Portal

Compliance and regulatory management portal for the NEUROTOKEN tokenization platform.
LynxNode Trust acts as the Trust Provider under IEEE P1451.99 / Federated DLT architecture.

## Services

| Service | Port | Description |
|---|---|---|
| `trust-service` | 7000 | Fastify 4 REST API — KYC, Emissions, AML, Documents, Audit |
| `trust-portal` | 7010 | Next.js 14 compliance dashboard |

## Regulatory framework

- **Ley 19.913 UAF Chile** — AML reporting, UF 450 threshold, SAR filing, 20-year document retention
- **CMF Circular 57/2021** — Token-value emission registration
- **BCCH** — Cross-border capital flow reporting
- **W3C DID** — `did:neuron:cl:<uuid>` for all parties
- **KYC levels 1–3** — Level 1: secondary market; Level 2: primary market; Level 3: PEP / large investments

## Stack

- **Backend**: Fastify 4, TypeScript 5.4, Zod, PostgreSQL 16 (schema `lynxnode`), MinIO
- **Frontend**: Next.js 14 App Router, TailwindCSS, Lucide icons
- **Auth**: JWT + TOTP (speakeasy)

## Dev credentials

```
Email: trust@lynxnode.io
Password: LynxNode2026!
```

## Docker

```bash
docker compose up -d --build
```

## Integration in neurotoken-platform

Add as submodule at `apps/lynxnode-trust`:

```bash
git submodule add https://github.com/KristjanGeorge/LYNXNODE-TRUST.git apps/lynxnode-trust
```

Environment variables required:
- `DATABASE_URL` — PostgreSQL 16 connection string
- `JWT_SECRET` — 32+ char secret
- `MINIO_ENDPOINT`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`
- `SMARTLAB_SERVICE_URL`, `NEUROPAY_SERVICE_URL`, `NEURO_ID_SERVICE_URL`
