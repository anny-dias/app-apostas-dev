# Security Policy

**Projeto:** app-apostas
**Versão do documento:** 1.0


Este documento descreve **como reportar vulnerabilidades**, o **escopo de testes**, os **SLAs**, o **processo de triagem/correção** e os **controles de segurança/privacidade** adotados neste repositório.

---

## 1) Como reportar uma vulnerabilidade

> Por favor **não abra issues públicas** para falhas de segurança.

Use **uma** das opções abaixo:

1. **GitHub — Private Security Advisory (recomendado)**
   Repositório → **Security** → **Advisories** → **Report a vulnerability**.
2. **E-mail**
   Envie para **appapostas@gmail.com** (e copie **appapostas@gmail.com** para temas de privacidade/LGPD).

Inclua no reporte:
- Título curto e severidade **proposta** (ex.: `[HIGH] SQL Injection em /X`).
- Versões afetadas / commit SHA / branch.
- Passos de reprodução (PoC), impacto esperado e escopo.
- Se possível, **vetor CVSS v3.1** e severidade sugerida.
- Logs/anexos que ajudem o diagnóstico (evite dados reais/PII).

Recebimento e acompanhamento:
- Você receberá confirmação dentro do **SLA de 1ª resposta** (tabela abaixo).
- Vamos manter contato até a mitigação/correção e disclosure coordenado.

---

## 2) Escopo e Regras de Teste (Safe Harbor)

### Permitido
- Testes **locais** com containers do projeto (Docker Compose).
- Varreduras automatizadas **no seu ambiente** (Semgrep/Trivy/ZAP).
- Uso de **dados sintéticos** (já fornecidos no repositório).

### Não permitido
- DoS/Stress em ambientes de terceiros ou públicos.
- Exfiltração de **PII real** ou dados de produção.
- Bypass intencional de consentimento **em usuários reais**.
- Varreduras agressivas fora do seu ambiente de testes.

### LGPD por padrão
- Este projeto coleta PII **mínima** (e-mail) e sinais **não PII** para o modelo.
- **Consentimento** é obrigatório para ingestão comportamental.
- Não utilize dados pessoais reais durante testes; apenas dados **sintéticos**.

---

## 3) Versões Suportadas

- **main** (branch principal): **suportada**.
- Branches antigas/arquivadas: suporte **best-effort** (sem SLA).

---

## 4) Classificação de Severidade

Usamos **CVSS v3.1** como referência para categorizar severidade:

| Severidade | Faixa CVSS (referência) | Exemplos práticos |
| --- | --- | --- |
| **Critical** | ≥ 9.0 | Execução remota de código; auth bypass completo; exposição de segredos críticos |
| **High** | 7.0 – 8.9 | SQLi/XSS/IDOR exploráveis; deserialização perigosa; controles de acesso falhos |
| **Medium** | 4.0 – 6.9 | Falhas de headers de segurança; info leak não sensível; configurações fracas |
| **Low** | < 4.0 | Melhoria de hardening; melhor validação/timeout; logs verbosos |

O mantenedor pode ajustar a severidade após triagem.

---

## 5) SLAs (Resposta, Mitigação e Correção)

| Severidade | 1ª resposta | Triagem | Mitigação (workaround) | Correção (release) | Disclosure |
| --- | --- | --- | --- | --- | --- |
| **Critical** | ≤ **24h** | ≤ **24h** | ≤ **72h** | ≤ **7 dias** | Após correção ou ≤ **14 dias** |
| **High** | ≤ **48h** | ≤ **72h** | ≤ **7 dias** | ≤ **14 dias** | Após correção |
| **Medium** | ≤ **5 dias** | ≤ **7 dias** | Se aplicável | ≤ **30 dias** | Próximo release |
| **Low** | ≤ **10 dias** | ≤ **14 dias** | N/A | ≤ **60 dias** | Próximo release |

> Prazos podem variar por complexidade/impacto. Para temas de privacidade, seguimos a legislação aplicável e orientação da **ANPD** quando couber.

---

## 6) Processo de Triagem e Correção

1. **Recebimento** (advisory/e-mail) → acuse de recebimento (**1ª resposta**).
2. **Triagem** → confirmar impacto, escopo, severidade **inicial**.
3. **Rastreio** → criar item no **Project “Vulnerability Management”**:
   **Status**: _To Triage → Planned → In Progress → Mitigated → Accepted Risk_.
4. **Mitigação** → publicar **workaround** quando aplicável.
5. **Correção** → PR com testes e **gates verdes** (SAST/SCA/DAST).
6. **Release** → versionar CHANGELOG; **advisory** privado vira público (se aplicável).
7. **Pós-mortem** (opcional) → lições aprendidas, melhorias de processos.

**Labels** usadas nos PRs/issues:
- `security` (obrigatória)
- `severity:critical|high|medium|low`
- `source:SAST|SCA|DAST|REPORT`

---

## 7) Controles de Segurança no Ciclo (SSDLC)

- **Pre-commit**:
  - `gitleaks` (segredos)
  - `end-of-file-fixer`, `trailing-whitespace` (higiene)
- **SAST (CI)**: **Semgrep**
  - Regras oficiais **OWASP Top 10**
  - Regras custom: `.semgrep/lgpd.yml` (impede bypass de `requireConsent`) e `.semgrep/jwt.yml` (exige `exp/iss/aud`)
- **SCA (CI)**: **Trivy** (filesystem/dependências)
  - Gate em `CRITICAL,HIGH`
- **DAST (CI)**: **OWASP ZAP Baseline**
  - Contra `http://localhost:8080` em stack efêmera
- **Dependabot**: atualizações automáticas (npm, pip, docker)
- **Assinatura de commits**: recomendado **Verified** (SSH ou GPG)
- **Builds reprodutíveis**: Dockerfiles com usuário não-root (quando aplicável)

---

## 8) Privacidade e LGPD

- **Minimização**: armazenamos apenas **e-mail** como PII; sinais de comportamento são **sem PII**.
- **Base legal**: **Consentimento** (coleta/score/intervenção); **Execução de contrato** (login); **Legítimo interesse** (segurança).
- **Consent gate**: ingestão comportamental **só com consentimento aceito**.
- **Segregação**: schemas `pii.*` e `core.*` no PostgreSQL.
- **Logs**: `core.consent_log` registra versão/IP/UA e data/hora.
- **Retenção/expurgo**: dados comportamentais e scores por padrão **180 dias**; logs conforme obrigação.
- **Documentos**: `docs/lgpd/privacy-notice.md`, `docs/lgpd/records.md`, `docs/lgpd/dpia.md`.
- **Canal de privacidade**: **appapostas@gmail.com** (titulares de dados).

---

## 9) Gestão de Dependências e Imagens

- **Dependabot** monitora npm, pip e docker diariamente.
- **Trivy** roda em cada PR/merge.
- Commits de atualização devem:
  a) passar em **testes** e **gates**;
  b) não introduzir **break changes** sem major bump;
  c) citar a issue/PR do Dependabot.

---

## 10) Segredos e Credenciais

- Nunca commit em repositório (gitleaks bloqueia).
- Usar **variáveis de ambiente** no CI e nos containers.
- Em caso de exposição: **revogar/rotacionar** imediatamente e abrir **incidente**.

---

## 11) Incidentes de Segurança

Para incidentes (ex.: chave exposta, acesso indevido, suspeita de violação):
1. **Isolar e conter** (revogar credenciais, bloquear rotas, desativar releases).
2. **Comunicar** pelo canal de segurança (acima) com detalhes.
3. **Investigar** (logs/artefatos da pipeline).
4. **Notificar** partes afetadas e autoridades competentes **quando aplicável**.
5. **Corrigir** e documentar medidas para evitar recorrência.

---

## 12) Divulgação Coordenada (CVD)

- Preferimos disclosure **responsável** e coordenado (coordenação por advisory).
- Por padrão, divulgamos detalhes **após a correção**.
- Casos críticos podem ter publicação acelerada de mitigação.

---

## 13) Contato

- **Segurança (vulnerabilidades):** appapostas@gmail.com
- **Privacidade (LGPD/DPO):** appapostas@gmail.com
- **Manutenção geral:** appapostas@gmail.com

---

## 14) Changelog deste documento

- **1.0 (20/10/2025)**: criação do SECURITY.md (SLAs, triagem, SSDLC, LGPD, CVD).
