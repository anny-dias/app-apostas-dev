



# App de Apostas Responsáveis — DevSecOps + LGPD

MVP que **detecta risco de aposta compulsiva** (ML), **inibe** comportamentos nocivos (intervenções) e **oferece suporte**.
O projeto aplica **SSDLC automatizado**, **gestão contínua de vulnerabilidades** e **LGPD por padrão** (consent gate, segregação PII/CORE).


## Colaboradores
- **ANNY CAROLINA ANDRADE DIAS** - RM:98295
- **HENRIQUE LIMA** - RM:551528
- **FERNANDA KAORY SAITO** - RM:551104
- **PEDRO EMERICI GAVA** - RM:551043
- **PEDRO HENRIQUE MENEZES** - RM:97432


---

## Conteúdo
- [Arquitetura](#arquitetura)
- [Pré-requisitos](#pré-requisitos)
- [Subir com Docker (modo desenvolvimento)](#subir-com-docker-modo-desenvolvimento)
- [Desenvolvimento local (API/ML)](#desenvolvimento-local-apiml)
- [Banco de dados](#banco-de-dados)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Fluxo de uso (Postman/Insomnia)](#fluxo-de-uso-postmaninsomnia)
- [Segurança (SSDLC)](#segurança-ssdlc)
- [CI/CD (GitHub Actions)](#cicd-github-actions)
- [LGPD: Documentos e Conformidade](#lgpd-documentos-e-conformidade)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Solução de problemas](#solução-de-problemas)
- [Licenças](#licenças)
- [Contribuição](#contribuição)

---

## Arquitetura

```

app-apostas/
├─ api/ (Node/Express) → gateway, JWT, consent gate, validações Zod
├─ ml/  (Flask)        → endpoint /score (risco LOW/MED/HIGH) sem PII
├─ db   (PostgreSQL)   → schemas core.* e pii.* (segregação)
└─ CI   (GitHub Actions)→ testes + SAST (Semgrep) + SCA (Trivy) + DAST (ZAP)

````

**Segregação de dados**
- `pii.users_pii` (apenas e-mail/identificadores pessoais).
- `core.users`, `core.behaviors`, `core.risk_scores`, `core.consent_log` (sem PII).
- **Consent gate** obrigatório **antes** de `/behavior/ingest`.

---

## Pré-requisitos

- **Docker Desktop**
- **Git**
- (Opcional) **Node.js 20 LTS**, **Python 3.11**, **Postman/Insomnia**

---

## Subir com Docker (modo desenvolvimento)

Na **raiz** do repositório:

```bash
docker compose up -d

# criar schemas e tabelas (ajuste o nome do container se necessário)
docker exec -i rb-db psql -U app -d rb < ./api/sql/001_init.sql

# checagens de saúde
curl http://localhost:8080/health   # API -> {"ok":true}
curl http://localhost:8000/health   # ML  -> {"ok":true}
````

**Portas expostas**

* API: `http://localhost:8080`
* ML: `http://localhost:8000`
* DB: `localhost:5432` (user/pass: `app` / `app`, db: `rb`)

---

## Desenvolvimento local (API/ML)

### API (Node/Express)

```bash
cd api
npm ci || npm i
npm start          # http://localhost:8080
npm test           # Jest
```

### ML (Flask)

```bash
cd ml
python -m pip install -r requirements.txt
python app.py      # http://localhost:8000
python -m pytest -q
```

---

## Banco de dados

* Script de criação: `api/sql/001_init.sql`
* Schemas: `core` (sem PII) e `pii` (PII mínima)
* Índices e função de expurgo (ex.: `core.purge_old_behavior`) para retenção

**Conectar no container**

```bash
docker exec -it rb-db psql -U app -d rb
```

---

## Variáveis de ambiente

A API usa `.env` (veja `api/.env.example`) ou as variáveis definidas no `docker-compose.yml`.

```ini
PORT=8080
DB_HOST=db
DB_PORT=5432
DB_USER=app
DB_PASS=app
DB_NAME=rb

JWT_SECRET=change_me
JWT_ISS=rb-app
JWT_AUD=rb-users
JWT_EXP=15m

ML_URL=http://ml:8000

NODE_ENV=development
COOKIE_SECURE=false
# COOKIE_DOMAIN=seu-dominio (defina apenas em produção)
```

**Produção**: use `NODE_ENV=production`, `COOKIE_SECURE=true`, defina `COOKIE_DOMAIN` (se aplicável) e habilite HTTPS/TLS no reverso.

---

## Fluxo de uso (Postman/Insomnia)

Em dev, o login retorna token no corpo (além do cookie).
Envie `Authorization: Bearer <token>` nas rotas autenticadas.

### Registrar

```http
POST http://localhost:8080/auth/register
Content-Type: application/json

{ "email": "a@a.com", "password": "12345678" }
```

### Login

```http
POST http://localhost:8080/auth/login
Content-Type: application/json

# resposta (dev):
{ "ok": true, "token": "<JWT>" }
```

### Aceitar consentimento

```http
POST http://localhost:8080/consent/accept
Authorization: Bearer <JWT>
Content-Type: application/json

{ "version": "v1.0" }
```

> Observação: após aceitar o consentimento, faça login novamente se a aplicação emitir um novo token com o claim de consent.

### Ingerir comportamento

```http
POST http://localhost:8080/behavior/ingest
Authorization: Bearer <JWT>
Content-Type: application/json

{
  "sessions_per_week": 5,
  "avg_bet": 30,
  "session_minutes": 60,
  "chase_losses": false
}
```

**Resposta**

```json
{ "ok": true, "score": { "score": 0.123, "level": "LOW|MED|HIGH" } }
```

**Erros esperados**

* **401 UNAUTHENTICATED** → faça login / envie Bearer.
* **403 CONSENT_REQUIRED** → aceite `/consent/accept` e refaça login (se necessário).

---

## Segurança (SSDLC)

**Pre-commit**: gitleaks, end-of-file-fixer, trailing-whitespace.

```bash
python -m pip install pre-commit
python -m pre_commit install
python -m pre_commit run -a
```

**SAST (CI)**: Semgrep

* Regras OWASP Top 10
* `.semgrep/lgpd.yml` (impede remover `requireConsent`)
* `.semgrep/jwt.yml` (garante claims `exp/iss/aud`)

**SCA (CI)**: Trivy (filesystem) com gate em `CRITICAL,HIGH`.

**DAST (CI)**: ZAP Baseline contra a API (relatório HTML como artefato).

**Dependabot**: atualizações diárias (`npm`, `pip`, `docker`).

**Políticas**: `SECURITY.md` com SLAs e processo de triagem.

---

## CI/CD (GitHub Actions)

Arquivo: `.github/workflows/ci.yml`

**Jobs**

1. `unit-sast-sca`

   * Testes: API (Jest) e ML (Pytest)
   * Semgrep (OWASP + LGPD/JWT) — gera SARIF
   * Trivy FS — gate em severidades `CRITICAL,HIGH`
2. `build-and-dast` (depende do 1)

   * Build das imagens
   * Sobe stack efêmera (DB/ML/API)
   * ZAP Baseline — relatório publicado como artefato

**Demonstração de gate**
Em uma branch de teste, remova `requireConsent` na rota `/behavior/ingest` e abra PR → o job de Semgrep falhará com a regra `lgpd-consent-bypass`.

---

## LGPD: Documentos e Conformidade

* `docs/lgpd/privacy-notice.md` — Aviso de Privacidade (versão/data).
* `docs/lgpd/records.md` — ROPA (operações, base legal, retenção).
* `docs/lgpd/dpia.md` — RIPD/DPIA (riscos, salvaguardas, evidências).
* `data/DATA-LICENSE` — Licença dos dados (CC0) e instruções para dados de terceiros.

**Controles implementados**

* Consentimento obrigatório antes da coleta.
* Segregação PII/CORE no banco.
* Logs de consentimento (`core.consent_log`).
* Retenção/expurgo (ex.: 180 dias para telemetria/scores).

---

## Estrutura do repositório

```
.
├─ LICENSE
├─ SECURITY.md
├─ .pre-commit-config.yaml
├─ .semgrep/
│  ├─ lgpd.yml
│  └─ jwt.yml
├─ .github/workflows/ci.yml
├─ docker-compose.yml
├─ data/
│  ├─ synthetic/
│  └─ DATA-LICENSE
├─ docs/
│  ├─ lgpd/
│  │  ├─ privacy-notice.md
│  │  ├─ records.md
│  │  └─ dpia.md
│  └─ report/
├─ api/
│  ├─ Dockerfile
│  ├─ .env.example
│  ├─ index.js
│  ├─ app.js
│  ├─ db.js
│  ├─ routes/
│  ├─ middlewares/
│  ├─ tests/
│  └─ sql/001_init.sql
└─ ml/
   ├─ Dockerfile
   ├─ app.py
   ├─ requirements.txt
   └─ tests/
```

---

## Solução de problemas

**`docker compose up -d` acusa erro de rede**

```bash
docker system prune -f
docker builder prune -f
docker pull postgres:16-alpine
```

**API não conecta ao DB**

* Garanta `DB_HOST=db` (em Docker) e rode o `001_init.sql`.

**401/403 nas rotas**

* Envie `Authorization: Bearer <token>` do `/auth/login`.
* Aceite `/consent/accept` e refaça login se a aplicação exigir novo token.

**`pre-commit` não encontrado**

```bash
python -m pip install pre-commit
python -m pre_commit install
python -m pre_commit run -a
```

---

## Licenças

* **Código**: MIT (`LICENSE`)
* **Dados**: CC0 por padrão (`data/DATA-LICENSE`).
  Dados de terceiros devem manter a licença original (ex.: CC BY).

---

## Contribuição

* Leia `CODE_OF_CONDUCT.md` e `SECURITY.md`.
* Use feature branches + PRs.
* Commits assinados (**Verified**) são recomendados.

```
```
