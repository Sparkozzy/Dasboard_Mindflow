# Mindflow Dashboard - Demo Modular Multi-Tenant

Versao de demonstracao do Mindflow Dashboard com arquitetura modular multi-tenant.

## Como executar

```bash
cd C:\Mindflow-dashboard-demo
python serve.py
```

Acesse: **http://localhost:8888**

## Usuarios de teste

| Email | Senha | Role | Dashboard |
|-------|-------|------|-----------|
| `admin@techsales.com.br` | qualquer | admin | TechSales Pro |
| `super@mindflow.com.br` | qualquer | super_admin | Todos |
| qualquer outro email | qualquer | viewer | TechSales Pro |

## Modulos disponiveis

| Modulo | Slug | Status (TechSales) |
|--------|------|---------------------|
| Voz Outbound | `voice_outbound` | Ativo |
| Voz Inbound | `voice_inbound` | Inativo |
| WhatsApp | `whatsapp` | Ativo |
| Meta Ads | `meta_ads` | Ativo |
| Google Ads | `google_ads` | Inativo |
| CRM | `crm` | Inativo |
| Agendamentos | `calendar` | Ativo |

## Arquitetura

- **Frontend:** HTML/CSS/JS puro (SPA com roteamento via hash)
- **Dados:** Mock data inline (sem backend)
- **Autenticacao:** Simulada via localStorage
- **OAuth:** Fluxo simulado com modal e timer
- **Tema:** Dark theme com glassmorphism

## Estrutura

```
frontend/
  index.html     - Dashboard principal (SPA modular)
  login.html     - Tela de login
  assets/
    logo-placeholder.svg
serve.py         - Servidor local Python
```

## Funcionalidades

- Login com 3 niveis de acesso
- Sidebar dinamica baseada em modulos ativos
- Visao Geral com cards de resumo
- Pagina Voz Outbound completa com KPIs e graficos
- Pagina WhatsApp com metricas e conversas
- Pagina Marketing (Meta Ads) com campanhas
- Pagina Agendamentos com calendario
- Pagina Clientes com filtros por canal
- Configuracoes com integracoes (simulacao OAuth)
- Administracao com gestao de modulos e usuarios
- Filtros de periodo (7D, 14D, 30D, 90D)
- Design dark theme com glassmorphism
