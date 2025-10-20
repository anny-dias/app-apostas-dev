# Registros das Atividades de Tratamento (ROPA)
**Versão:** 1.0
**Data:** 20/10/2025
**Controlador:**  Contato (DPO): appapostas@gmail.com

> Documento para conformidade com a LGPD, descrevendo **operações**, **categorias de dados**, **bases legais**, **retensão** e **medidas de segurança**.

---

## 1) Tabela resumida das operações

| ID | Operação | Finalidade | Base Legal | Categorias de Dados | Titulares | Compartilhamentos | Retenção | Medidas |
|----|----------|------------|-----------|---------------------|-----------|-------------------|----------|---------|
| OP-01 | Cadastro/Autenticação | Criar conta e acesso | Execução de contrato | Email (PII mínima) | Usuários | Interno (API/DB) | Enquanto mantida a conta | TLS, segregação PII, logs |
| OP-02 | Coleta comportamental | Alimentar o modelo de risco | **Consentimento** | Sessões/semana, min/sessão, valor médio, “perseguir perdas” (sem PII) | Usuários | Interno (API→ML) | 180 dias | Validação Zod, RLS/segregação |
| OP-03 | Scoring de risco (ML) | Classificar LOW/MED/HIGH | **Consentimento** | Score (0..1) e nível | Usuários | Interno | 180 dias | ML isolado, sem PII |
| OP-04 | Intervenções | Alertas/bloqueios/alternativas | **Consentimento** | Nível de risco e timestamp | Usuários | Interno | Log funcional por 180 dias | RBAC, trilhas |
| OP-05 | Encaminhamento a suporte | Conectar a rede de apoio | **Consentimento** (opcional) | Contato (email) e histórico mínimo | Usuários que optarem | Prof./serviços de apoio indicados pelo titular | Até 180 dias ou revogação | Criptografia em trânsito |
| OP-06 | Logs de consentimento | Auditoria e prova | Obrigação legal/legítimo interesse | Versão, IP, UA, data/hora | Usuários | Interno | Até 5 anos | Trilha de auditoria |
| OP-07 | Segurança/telemetria | Integridade, antifraude | Legítimo interesse | Logs técnicos sem PII | Usuários do app | Provedores de infraestrutura | 90 dias | Rate-limit, CSP, SAST/SCA/DAST |

---

## 2) Descrição detalhada por operação

### OP-01 – Cadastro/Autenticação
- **Dados:** e-mail.
- **Base:** Execução de contrato.
- **Medidas:** senha com hash (se aplicável), cookie HttpOnly (em prod), JWT com `iss/aud/exp`.
- **Riscos mitigados:** acesso indevido → rate limiting, helmet, logs.

### OP-02 – Coleta comportamental (sem PII)
- **Dados:** sessões/semana, min/sessão, valor médio, perseguir perdas.
- **Base:** **Consentimento explícito** (somente após aceite).
- **Medidas:** middleware `requireConsent`, validação Zod, segregação `core.*`.
- **Risco:** perfilhamento indevido → separação PII/CORE, controles de acesso.

### OP-03 – Scoring de risco (ML)
- **Dados:** features do OP-02 → **score (0..1)** e **nível**.
- **Base:** **Consentimento**.
- **Medidas:** ML sem PII, endpoint dedicado, logs mínimos.
- **Risco:** viés/erros → validação periódica do modelo e revisão humana.

### OP-04 – Intervenções
- **Dados:** nível de risco e timestamps.
- **Base:** **Consentimento**.
- **Medidas:** registro mínimo e **opção de contestação** (contato humano).
- **Risco:** sobrebloqueio → canais de revisão.

### OP-05 – Encaminhamento a suporte (opcional)
- **Dados:** e-mail, item de contato selecionado.
- **Base:** **Consentimento** do titular.
- **Medidas:** apenas sob demanda do usuário, comunicação segura.
- **Risco:** exposição de PII → minimização e expurgo.

### OP-06 – Logs de consentimento
- **Dados:** versão, IP, UA, data/hora, ação (ACCEPT/REVOKE).
- **Base:** obrigação de comprovação e **legítimo interesse**.
- **Medidas:** armazenado em `core.consent_log`, retenção até 5 anos.

### OP-07 – Segurança/telemetria
- **Dados:** logs de acesso/erros sem PII (headers sensíveis são redigidos).
- **Base:** **legítimo interesse**.
- **Medidas:** pino/helmet, CSP, pre-commit (gitleaks), **Semgrep**, **Trivy**, **ZAP**.

---

## 3) Transferências internacionais
Serviços de nuvem e CI podem envolver processamento fora do Brasil. Aplicamos **garantias contratuais e técnicas** compatíveis com a LGPD.

---

## 4) Direitos dos titulares
Canal: **SEU_EMAIL**.
Atendemos **acesso, correção, portabilidade, revogação, eliminação** e **contestação** de decisões automatizadas (art. 18 e 20).

---

## 5) Segurança e retenção
- **Segregação PII/CORE**, **TLS**, **privilégio mínimo**.
- **Retenção:** 180 dias (telemetria/risco), 90 dias (logs técnicos), até 5 anos (consentimento).
- **Expurgo automático:** função de limpeza agendada.

---

## 6) Anexos / Evidências técnicas
- Esquema SQL `api/sql/001_init.sql` (tabelas `core.*` e `pii.*`).
- Pipelines CI (Semgrep/Trivy/ZAP) e relatórios anexos em `docs/report/`.
- Arquivo `DATA-LICENSE` e `MANIFEST.csv` (dados sintéticos).
