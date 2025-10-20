# RIPD / DPIA – App de Apostas Responsáveis
**Versão:** 1.0
**Data:** 20/10/2025
**Controlador:**  Encarregado (DPO): appapostas@gmail.com

## 1. Contexto e escopo
Projeto acadêmico para **detectar risco de aposta compulsiva**, **inibir comportamentos nocivos** e **oferecer suporte**. O sistema processa:
- **PII mínima (e-mail)** para autenticação/contato.
- **Sinais comportamentais** (sem PII) para **scoring de risco** via ML.
- **Logs de consentimento** como trilha de auditoria.

Ambientes: desenvolvimento (local/Docker) e CI (GitHub Actions).
Dados de teste: **sintéticos**.

## 2. Descrição do tratamento e fluxos
**Fluxo resumido:**
1) Usuário cadastra e faz login (e-mail).
2) **Aceita o consentimento** → habilita coleta **sem PII**.
3) API grava telemetria em `core.behaviors`.
4) API chama `ml/score` → recebe **score/nível** e registra em `core.risk_scores`.
5) Front/cliente aplica **intervenções** (pausa/limite/apoio).
6) Logs de consentimento em `core.consent_log`.
