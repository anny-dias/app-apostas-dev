# Aviso de Privacidade – App de Apostas Responsáveis
**Versão:** 1.0
**Data:** 20/10/2025
**Controlador:** AppAposta (time acadêmico/projeto)
**Contato do Encarregado (DPO):** appapostas@gmail.com

> Este aviso explica como tratamos dados pessoais no **App de Apostas Responsáveis**, cujo objetivo é **identificar risco de comportamento compulsivo**, **inibir** atividades nocivas e **oferecer suporte** (psicológico/social) aos usuários.

---

## 1. Quais dados coletamos
Coletamos **o mínimo necessário**:
- **Cadastro (PII mínimo):** e-mail.
- **Telemetria de uso (sem PII):** número de sessões/semana, minutos por sessão, valor médio de aposta, indicador “perseguir perdas”.
- **Registros de consentimento:** versão do termo aceito, data/hora, IP e User-Agent.
- **Scores de risco (resultado do ML):** valor entre 0 e 1 e nível (LOW/MED/HIGH).
- **Logs de segurança:** registros técnicos de acesso/erros (sem conteúdo sensível).

> **Dados sensíveis** (ex.: saúde) **não são coletados**. Não pedimos nome, CPF, endereço ou pagamento. Para testes, usamos **dados sintéticos**.

---

## 2. Finalidades e bases legais (LGPD)
- **Cadastro e autenticação** → **Execução do contrato** (art. 7º, V).
- **Análise de comportamento para risco** → **Consentimento** (art. 7º, I).
- **Inibição e avisos em tempo real** → **Consentimento** (art. 7º, I).
- **Encaminhamento a suporte/terapia** (opcional) → **Consentimento** (art. 7º, I).
- **Segurança da aplicação e auditoria** → **Legítimo interesse** (art. 7º, IX), com avaliação e mitigação.

Você pode **revogar o consentimento a qualquer momento** (ver Seção 5).

---

## 3. Como usamos os dados
- Executamos um **modelo de ML** que classifica o risco (**LOW/MED/HIGH**).
- Para níveis **altos**, exibimos **intervenções**: pausas, limites, bloqueios temporários, sugestões de **alternativas saudáveis** e **contatos de apoio** (CVV, CAPS, terapias).
- Mantemos **logs de consentimento** para conformidade.

Não realizamos **decisão automatizada única e exclusiva** com efeitos jurídicos. Sempre há **alternativa humana** de revisão.

---

## 4. Compartilhamento
- **Interno:** entre os serviços do próprio sistema (API, banco de dados e microserviço de ML).
- **Terceiros:** apenas provedores de hospedagem/CI necessários ao funcionamento (GitHub Actions, Docker Registry), sem acesso ao conteúdo pessoal.
- **Nunca vendemos** dados pessoais.

---

## 5. Seus direitos (art. 18, LGPD)
Você pode solicitar:
- **Confirmação de tratamento** e **acesso** aos seus dados.
- **Correção** de dados incompletos/inexatos.
- **Portabilidade**.
- **Eliminação** de dados tratados com consentimento.
- **Informação** sobre compartilhamentos.
- **Revogação** do consentimento.

Para exercer, escreva para **SEU_EMAIL**. Responderemos nos prazos do **SECURITY.md (SLA)**.

---

## 6. Segurança e retenção
- **Segregação PII/CORE** no banco; criptografia em trânsito; logs sem PII.
- **Gates automáticos** no ciclo de desenvolvimento (SAST/SCA/DAST).
- **Retenção:**
  - Telemetria/risco: **180 dias** (expurgo automático).
  - Consentimento/logs de auditoria: conforme obrigação legal/acadêmica (até **5 anos**).
  - Ao revogar consentimento, interrompemos o tratamento futuro e **anonimizamos** quando aplicável.

---

## 7. Cookies e armazenamento local
Usamos **cookies de autenticação**. Em ambiente de testes/local, o token pode ser retornado no corpo da resposta. Não utilizamos cookies de publicidade.

---

## 8. Internacionalização
A infraestrutura pode estar em provedores fora do Brasil. Nestes casos, aplicamos **garantias contratuais e técnicas** compatíveis com a LGPD.

---

## 9. Contato
Dúvidas, solicitações ou revogação de consentimento: **appapostas@gmail.com**
Site/projeto: **app-apostas.com**

---

## 10. Atualizações
Publicaremos novas versões deste aviso nesta mesma página/repositório, indicando **data e versão**.
