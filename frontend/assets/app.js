// ============================================================
// MINDFLOW DASHBOARD - MODULAR MULTI-TENANT DEMO
// ============================================================

// --- AUTH CHECK ---
const token = localStorage.getItem('mindflow_token');
const userData = JSON.parse(localStorage.getItem('mindflow_user') || 'null');
if (!token || !userData) { window.location.href = 'login.html'; }

// --- STATE ---
let currentPage = 'overview';
let currentPeriod = 14;
let clientFilter = { status: 'all', channel: 'all', search: '' };

// --- DASHBOARD CONFIG ---
const DASHBOARD_CONFIG = {
    id: "demo-dashboard-001", name: "TechSales Pro", slug: "techsales",
    logo_url: null, primary_color: "#6366f1",
    modules: {
        voice_outbound: { enabled: true, config: {} },
        voice_inbound: { enabled: true, config: { template: "sac_suporte" } },
        whatsapp: { enabled: true, config: {} },
        meta_ads: { enabled: true, config: {} },
        google_ads: { enabled: false, config: {} },
        crm: { enabled: false, config: {} },
        calendar: { enabled: true, config: {} },
        onboarding: { enabled: true, config: {} }
    },
    integrations: {
        meta_ads: { connected: true, account_name: "TechSales Pro - Conta Principal", account_id: "act_123456789", connected_at: "2026-01-15", status: "active" },
        google_ads: { connected: false, account_name: null, status: "disconnected" },
        retell: { connected: true, account_name: "Agente TechSales", agent_id: "agent_abc123", connected_at: "2026-01-10", status: "active" },
        google_calendar: { connected: true, account_name: "vendas@techsales.com.br", connected_at: "2026-01-12", status: "active" },
        whatsapp: { connected: true, account_name: "+55 11 99999-8888", connected_at: "2026-01-14", status: "active" }
    }
};

const ALL_DASHBOARDS = [
    { id: "demo-001", name: "TechSales Pro", slug: "techsales", modules_count: 6 },
    { id: "demo-002", name: "Imobiliaria XYZ", slug: "imob-xyz", modules_count: 3 },
    { id: "demo-003", name: "Clinica Saude+", slug: "clinica-saude", modules_count: 2 }
];

const MODULE_INFO = {
    voice_outbound: { icon: "phone_forwarded", emoji: "\ud83d\udcde", label: "Voz Outbound", desc: "Prospeccao ativa com agente de IA", req: "Integracao Retell AI", color: "#8b5cf6" },
    voice_inbound: { icon: "phone_callback", emoji: "\ud83d\udcf2", label: "Voz Inbound", desc: "Atendimento receptivo com agente de IA", req: "Integracao Retell AI", color: "#a78bfa" },
    whatsapp: { icon: "chat", emoji: "\ud83d\udcac", label: "WhatsApp", desc: "Atendimento e vendas via WhatsApp", req: "Integracao Z-API", color: "#22c55e" },
    meta_ads: { icon: "campaign", emoji: "\ud83d\udcca", label: "Meta Ads", desc: "Metricas de Facebook e Instagram Ads", req: "Integracao Meta (OAuth)", color: "#38bdf8" },
    google_ads: { icon: "ads_click", emoji: "\ud83d\udd0d", label: "Google Ads", desc: "Metricas de Google Ads", req: "Integracao Google (OAuth)", color: "#f59e0b" },
    crm: { icon: "filter_alt", emoji: "\ud83c\udfaf", label: "CRM", desc: "Pipeline de vendas simplificado", req: "Nenhuma integracao adicional", color: "#ec4899" },
    calendar: { icon: "calendar_month", emoji: "\ud83d\udcc5", label: "Agendamentos", desc: "Integracao com Google Calendar", req: "Integracao Google Calendar (OAuth)", color: "#6366f1" },
    onboarding: { icon: "rocket_launch", emoji: "\ud83d\ude80", label: "Onboarding", desc: "Acompanhamento de implantacao de clientes", req: "Nenhuma integracao adicional", color: "#f97316" }
};

// --- INBOUND TEMPLATES ---
const INBOUND_TEMPLATES = {
    sac_suporte: {
        id: "sac_suporte",
        name: "SAC / Suporte",
        description: "Atendimento de duvidas e resolucao de problemas",
        icon: "support_agent",
        color: "#3b82f6",
        kpis: [
            { id: "recebidas", label: "Recebidas", type: "number" },
            { id: "atendidas", label: "Atendidas IA", type: "number", show_rate: true },
            { id: "resolvidas", label: "Resolvidas IA", type: "number", show_rate: true },
            { id: "transferidas", label: "Transferidas", type: "number", show_rate: true },
            { id: "tm_espera", label: "TM Espera", type: "duration" },
            { id: "tm_atendimento", label: "TM Atendimento", type: "duration" },
            { id: "satisfacao", label: "Satisfacao", type: "rating" },
            { id: "fcr", label: "FCR", type: "percentage" }
        ],
        funnel_stages: [
            { id: "recebidas", label: "Recebidas", color: "#6366f1" },
            { id: "atendidas", label: "Atendidas", color: "#8b5cf6" },
            { id: "resolvidas", label: "Resolvidas IA", color: "#10b981" },
            { id: "transferidas", label: "Transferidas", color: "#f59e0b" }
        ],
        contact_reasons: ["Duvidas sobre produto","Suporte tecnico","Financeiro/Cobranca","Reclamacao","Outros"],
        call_statuses: [
            { id: "resolved", label: "Resolvido pela IA", icon: "\u2705", color: "#10b981" },
            { id: "transferred", label: "Transferido", icon: "\ud83d\udd04", color: "#f59e0b" },
            { id: "abandoned", label: "Abandonada", icon: "\u274c", color: "#ef4444" },
            { id: "in_progress", label: "Em andamento", icon: "\u23f3", color: "#6b7280" }
        ]
    },
    vendas_inbound: {
        id: "vendas_inbound",
        name: "Vendas Inbound",
        description: "Conversao de leads interessados em comprar",
        icon: "point_of_sale",
        color: "#10b981",
        kpis: [
            { id: "recebidas", label: "Recebidas", type: "number" },
            { id: "atendidas", label: "Atendidas", type: "number", show_rate: true },
            { id: "qualificadas", label: "Qualificadas", type: "number", show_rate: true },
            { id: "propostas", label: "Propostas", type: "number", show_rate: true },
            { id: "vendas", label: "Vendas", type: "number", show_rate: true },
            { id: "agendamentos", label: "Agendamentos", type: "number" },
            { id: "ticket_medio", label: "Ticket Medio", type: "currency" },
            { id: "taxa_conversao", label: "Conversao", type: "percentage" }
        ],
        funnel_stages: [
            { id: "recebidas", label: "Recebidas", color: "#6366f1" },
            { id: "atendidas", label: "Atendidas", color: "#8b5cf6" },
            { id: "qualificadas", label: "Qualificadas", color: "#a855f7" },
            { id: "propostas", label: "Propostas", color: "#f59e0b" },
            { id: "vendas", label: "Vendas", color: "#10b981" }
        ],
        contact_reasons: ["Interesse em produto/servico","Pedido de orcamento","Duvida pre-compra","Indicacao","Retorno de contato"],
        call_statuses: [
            { id: "sale", label: "Venda realizada", icon: "\ud83d\udcb0", color: "#10b981" },
            { id: "proposal", label: "Proposta enviada", icon: "\ud83d\udccb", color: "#3b82f6" },
            { id: "meeting", label: "Reuniao agendada", icon: "\ud83d\udcc5", color: "#8b5cf6" },
            { id: "qualified", label: "Lead qualificado", icon: "\ud83c\udfaf", color: "#f59e0b" },
            { id: "not_qualified", label: "Nao qualificado", icon: "\u274c", color: "#ef4444" },
            { id: "negotiating", label: "Em negociacao", icon: "\u23f3", color: "#6b7280" }
        ]
    },
    agendamento: {
        id: "agendamento",
        name: "Agendamento",
        description: "Marcacao de consultas, reunioes e atendimentos",
        icon: "calendar_month",
        color: "#8b5cf6",
        kpis: [
            { id: "recebidas", label: "Recebidas", type: "number" },
            { id: "atendidas", label: "Atendidas", type: "number", show_rate: true },
            { id: "agendadas", label: "Agendadas", type: "number", show_rate: true },
            { id: "remarcadas", label: "Remarcadas", type: "number" },
            { id: "canceladas", label: "Canceladas", type: "number" },
            { id: "confirmadas", label: "Confirmadas", type: "number" },
            { id: "tm_atendimento", label: "TM Atendimento", type: "duration" },
            { id: "taxa_agendamento", label: "Taxa Agendamento", type: "percentage" }
        ],
        funnel_stages: [
            { id: "recebidas", label: "Recebidas", color: "#6366f1" },
            { id: "atendidas", label: "Atendidas", color: "#8b5cf6" },
            { id: "agendadas", label: "Agendadas", color: "#10b981" },
            { id: "confirmadas", label: "Confirmadas", color: "#22c55e" }
        ],
        contact_reasons: ["Agendar consulta/reuniao","Remarcar horario","Cancelar agendamento","Confirmar presenca","Informacoes sobre horarios"],
        call_statuses: [
            { id: "scheduled", label: "Agendado", icon: "\ud83d\udcc5", color: "#10b981" },
            { id: "rescheduled", label: "Remarcado", icon: "\ud83d\udd04", color: "#3b82f6" },
            { id: "cancelled", label: "Cancelado", icon: "\u274c", color: "#ef4444" },
            { id: "confirmed", label: "Confirmado", icon: "\u2705", color: "#22c55e" },
            { id: "pending", label: "Aguardando", icon: "\u23f3", color: "#6b7280" }
        ]
    },
    qualificacao: {
        id: "qualificacao",
        name: "Qualificacao / SDR",
        description: "Triagem e qualificacao de leads para vendas",
        icon: "filter_alt",
        color: "#f59e0b",
        kpis: [
            { id: "recebidas", label: "Recebidas", type: "number" },
            { id: "atendidas", label: "Atendidas", type: "number", show_rate: true },
            { id: "mql", label: "MQL", type: "number", show_rate: true },
            { id: "sql", label: "SQL", type: "number", show_rate: true },
            { id: "encaminhadas", label: "Encaminhadas", type: "number" },
            { id: "desqualificadas", label: "Desqualificadas", type: "number" },
            { id: "taxa_qualificacao", label: "Taxa Qualificacao", type: "percentage" },
            { id: "tm_qualificacao", label: "TM Qualificacao", type: "duration" }
        ],
        funnel_stages: [
            { id: "recebidas", label: "Recebidas", color: "#6366f1" },
            { id: "atendidas", label: "Atendidas", color: "#8b5cf6" },
            { id: "triadas", label: "Triadas", color: "#a855f7" },
            { id: "mql", label: "MQL", color: "#f59e0b" },
            { id: "sql", label: "SQL", color: "#10b981" }
        ],
        contact_reasons: ["Interesse inicial","Resposta de campanha","Indicacao","Retorno solicitado","Organico/Site"],
        bant_criteria: [
            { id: "budget", label: "Budget", description: "Tem orcamento disponivel?" },
            { id: "authority", label: "Authority", description: "E o tomador de decisao?" },
            { id: "need", label: "Need", description: "Tem necessidade real?" },
            { id: "timeline", label: "Timeline", description: "Tem urgencia?" }
        ],
        call_statuses: [
            { id: "sql", label: "SQL", icon: "\u2705", color: "#10b981" },
            { id: "mql", label: "MQL", icon: "\ud83c\udfaf", color: "#f59e0b" },
            { id: "forwarded", label: "Encaminhado", icon: "\ud83d\udcde", color: "#3b82f6" },
            { id: "not_qualified", label: "Desqualificado", icon: "\u274c", color: "#ef4444" },
            { id: "qualifying", label: "Em qualificacao", icon: "\u23f3", color: "#6b7280" }
        ]
    }
};

// --- MOCK DATA ---
const BASE_DATA = {
    voice_outbound: {
        unique_tentados: 137, unique_alcancados: 52, unique_respondeu: 31, unique_conversou: 18, unique_agendou: 8,
        total_ligacoes: 847, taxa_alcance: 38.0, avg_tentativas: 6.2, ai_cost: 412.35,
        quality: { timeout: { count: 198, pct: 23.4 }, caixa_postal: { count: 245, pct: 28.9 }, sem_resposta: { count: 89, pct: 10.5 }, conversa_breve: { count: 203, pct: 24.0 }, conversa_real: { count: 112, pct: 13.2 } },
        appointments: [
            { name: "Joao Silva", company: "Tech Corp", date: "2026-02-20 14:30", status: "confirmed", channel: "voice" },
            { name: "Maria Santos", company: "Digital SA", date: "2026-02-20 16:00", status: "confirmed", channel: "voice" },
            { name: "Pedro Costa", company: "Inovacao Ltd", date: "2026-02-21 10:00", status: "pending", channel: "voice" },
            { name: "Ana Oliveira", company: "StartupXYZ", date: "2026-02-21 14:00", status: "confirmed", channel: "voice" },
            { name: "Carlos Ferreira", company: "MegaCorp", date: "2026-02-22 09:30", status: "pending", channel: "voice" },
            { name: "Lucia Pereira", company: "Alpha Tech", date: "2026-02-22 11:00", status: "confirmed", channel: "voice" },
            { name: "Roberto Almeida", company: "Beta Solutions", date: "2026-02-23 15:00", status: "confirmed", channel: "voice" },
            { name: "Fernanda Lima", company: "Gamma Inc", date: "2026-02-24 10:30", status: "pending", channel: "voice" }
        ]
    },
    whatsapp: {
        total_conversas: 89, respondeu: 67, qualificou: 34, vendeu: 12,
        tempo_primeira_resposta: 154, tempo_medio_conversa: 492, horario_pico: "14:00-16:00",
        conversas: [
            { name: "Joao Silva", phone: "+5511999887766", msg: "Interessado no plano Pro", status: "qualified", time: "14:32" },
            { name: "Maria Santos", phone: "+5511998776655", msg: "Quer saber sobre precos", status: "responding", time: "14:15" },
            { name: "Pedro Costa", phone: "+5511997665544", msg: "Agendou demonstracao", status: "sold", time: "13:58" },
            { name: "Ana Oliveira", phone: "+5511996554433", msg: "Pediu mais informacoes", status: "new", time: "13:45" },
            { name: "Carlos Ferreira", phone: "+5511995443322", msg: "Confirmou interesse", status: "qualified", time: "13:20" },
            { name: "Lucia Pereira", phone: "+5511994332211", msg: "Fechou contrato Premium", status: "sold", time: "12:50" },
            { name: "Roberto Almeida", phone: "+5511993221100", msg: "Comparando com concorrente", status: "responding", time: "12:30" },
            { name: "Fernanda Lima", phone: "+5511992110099", msg: "Primeiro contato", status: "new", time: "11:45" },
            { name: "Diego Martins", phone: "+5511991009988", msg: "Quer desconto volume", status: "qualified", time: "11:20" },
            { name: "Patricia Rocha", phone: "+5511990998877", msg: "Reativacao de interesse", status: "responding", time: "10:55" }
        ]
    },
    meta_ads: {
        impressions: 127450, clicks: 3186, ctr: 2.5, spend: 8750.00, leads: 312, cpl: 28.04,
        campaigns: [
            { name: "Campanha Leads Fev", impressions: 45200, clicks: 1250, leads: 189, spend: 4560, cpl: 24.12, status: "active" },
            { name: "Remarketing Q1", impressions: 32100, clicks: 890, leads: 78, spend: 2453, cpl: 31.45, status: "active" },
            { name: "Lookalike Clientes", impressions: 50150, clicks: 1046, leads: 45, spend: 1737, cpl: 38.60, status: "paused" }
        ]
    },
    calendar: {
        total: 23, confirmadas: 18, show_rate: 78.3, canceladas: 3, pendentes: 2,
        proximas: [
            { title: "Demo TechSales Pro", client: "Joao Silva - Tech Corp", date: "2026-02-20", time: "14:30", status: "confirmed", source: "voice" },
            { title: "Apresentacao Comercial", client: "Maria Santos - Digital SA", date: "2026-02-20", time: "16:00", status: "confirmed", source: "whatsapp" },
            { title: "Reuniao de Follow-up", client: "Pedro Costa - Inovacao Ltd", date: "2026-02-21", time: "10:00", status: "pending", source: "voice" },
            { title: "Demo Plano Enterprise", client: "Ana Oliveira - StartupXYZ", date: "2026-02-21", time: "14:00", status: "confirmed", source: "voice" },
            { title: "Alinhamento Proposta", client: "Carlos Ferreira - MegaCorp", date: "2026-02-22", time: "09:30", status: "pending", source: "whatsapp" }
        ]
    },
    voice_inbound: {
        total_chamadas: 234, atendidas_ia: 198, transferidas: 36,
        tempo_espera: 8, tempo_atendimento: 185,
        resolvidas_ia: 156, agendamentos: 28, satisfacao: 4.2,
        motivos: [
            { label: "Duvidas Produto", count: 78, pct: 33.3, color: "#818cf8" },
            { label: "Suporte Tecnico", count: 52, pct: 22.2, color: "#38bdf8" },
            { label: "Comercial", count: 45, pct: 19.2, color: "#22c55e" },
            { label: "Financeiro", count: 31, pct: 13.2, color: "#f59e0b" },
            { label: "Outros", count: 28, pct: 12.0, color: "#a78bfa" }
        ],
        horarios: [
            { faixa: "08h-10h", count: 23 },
            { faixa: "10h-12h", count: 58 },
            { faixa: "12h-14h", count: 34 },
            { faixa: "14h-16h", count: 67 },
            { faixa: "16h-18h", count: 42 },
            { faixa: "18h-20h", count: 10 }
        ],
        chamadas_recentes: [
            { nome: "Carlos Mendes", tel: "+5511988776655", motivo: "Duvidas sobre plano", duracao: 245, resultado: "resolved", satisfacao: 5, hora: "14:32" },
            { nome: "Ana Paula", tel: "+5521977665544", motivo: "Suporte tecnico", duracao: 312, resultado: "transferred", satisfacao: null, hora: "14:15" },
            { nome: "Roberto Silva", tel: "+5531966554433", motivo: "Interesse comercial", duracao: 198, resultado: "scheduled", satisfacao: 5, hora: "13:58" },
            { nome: "Mariana Costa", tel: "+5541955443322", motivo: "Financeiro", duracao: 156, resultado: "resolved", satisfacao: 4, hora: "13:45" },
            { nome: "Pedro Santos", tel: "+5551944332211", motivo: "Duvidas sobre plano", duracao: 287, resultado: "resolved", satisfacao: 4, hora: "13:30" },
            { nome: "Lucia Fernandes", tel: "+5561933220011", motivo: "Comercial", duracao: 210, resultado: "scheduled", satisfacao: 5, hora: "13:10" },
            { nome: "Andre Gomes", tel: "+5571922119900", motivo: "Suporte tecnico", duracao: 178, resultado: "resolved", satisfacao: 3, hora: "12:45" }
        ]
    }
};

// --- MOCK DATA BY INBOUND TEMPLATE ---
const MOCK_VOICE_INBOUND_BY_TEMPLATE = {
    sac_suporte: null, // uses BASE_DATA.voice_inbound directly
    vendas_inbound: {
        total_chamadas: 187, atendidas: 168, qualificadas: 98, propostas: 45,
        vendas: 23, agendamentos: 15, ticket_medio: 2850.00, taxa_conversao: 12.3,
        tempo_atendimento: 245,
        motivos: [
            { label: "Interesse em produto", count: 89, pct: 47.6, color: "#10b981" },
            { label: "Pedido de orcamento", count: 52, pct: 27.8, color: "#3b82f6" },
            { label: "Duvida pre-compra", count: 28, pct: 15.0, color: "#8b5cf6" },
            { label: "Indicacao", count: 12, pct: 6.4, color: "#f59e0b" },
            { label: "Retorno de contato", count: 6, pct: 3.2, color: "#a78bfa" }
        ],
        horarios: [
            { faixa: "08h-10h", count: 18 }, { faixa: "10h-12h", count: 45 },
            { faixa: "12h-14h", count: 28 }, { faixa: "14h-16h", count: 52 },
            { faixa: "16h-18h", count: 34 }, { faixa: "18h-20h", count: 10 }
        ],
        chamadas_recentes: [
            { nome: "Carlos Mendes", tel: "+5511988776655", motivo: "Pedido de orcamento", duracao: 312, resultado: "sale", valor: 3200.00, hora: "14:32" },
            { nome: "Ana Paula", tel: "+5521977665544", motivo: "Interesse em produto", duracao: 245, resultado: "proposal", valor: 4500.00, hora: "14:15" },
            { nome: "Roberto Silva", tel: "+5531966554433", motivo: "Duvida pre-compra", duracao: 198, resultado: "meeting", hora: "13:58" },
            { nome: "Mariana Costa", tel: "+5541955443322", motivo: "Indicacao", duracao: 156, resultado: "qualified", hora: "13:45" },
            { nome: "Pedro Santos", tel: "+5551944332211", motivo: "Interesse em produto", duracao: 287, resultado: "sale", valor: 2100.00, hora: "13:30" },
            { nome: "Lucia Fernandes", tel: "+5561933220011", motivo: "Retorno de contato", duracao: 210, resultado: "not_qualified", hora: "13:10" },
            { nome: "Andre Gomes", tel: "+5571922119900", motivo: "Pedido de orcamento", duracao: 178, resultado: "negotiating", hora: "12:45" }
        ],
        trends: [
            { date: "2026-01-22", recebidas: 28, atendidas: 25, vendas: 3 },
            { date: "2026-01-23", recebidas: 32, atendidas: 29, vendas: 4 },
            { date: "2026-01-24", recebidas: 26, atendidas: 24, vendas: 3 },
            { date: "2026-01-25", recebidas: 24, atendidas: 22, vendas: 2 },
            { date: "2026-01-26", recebidas: 8, atendidas: 7, vendas: 1 },
            { date: "2026-01-27", recebidas: 6, atendidas: 5, vendas: 1 },
            { date: "2026-01-28", recebidas: 35, atendidas: 32, vendas: 5 }
        ]
    },
    agendamento: {
        total_chamadas: 156, atendidas: 145, agendadas: 98, remarcadas: 23,
        canceladas: 12, confirmadas: 87, taxa_agendamento: 67.6,
        tempo_atendimento: 125,
        motivos: [
            { label: "Agendar consulta", count: 98, pct: 62.8, color: "#10b981" },
            { label: "Remarcar horario", count: 23, pct: 14.7, color: "#3b82f6" },
            { label: "Cancelar", count: 12, pct: 7.7, color: "#ef4444" },
            { label: "Confirmar presenca", count: 15, pct: 9.6, color: "#22c55e" },
            { label: "Informacoes", count: 8, pct: 5.1, color: "#a78bfa" }
        ],
        horarios: [
            { faixa: "08h-10h", count: 32 }, { faixa: "10h-12h", count: 45 },
            { faixa: "12h-14h", count: 15 }, { faixa: "14h-16h", count: 38 },
            { faixa: "16h-18h", count: 22 }, { faixa: "18h-20h", count: 4 }
        ],
        chamadas_recentes: [
            { nome: "Maria Santos", tel: "+5511988776655", motivo: "Agendar consulta", duracao: 95, resultado: "scheduled", data_agendada: "01/02 14:30", hora: "14:32" },
            { nome: "Joao Oliveira", tel: "+5521977665544", motivo: "Remarcar horario", duracao: 120, resultado: "rescheduled", data_agendada: "03/02 10:00", hora: "14:15" },
            { nome: "Ana Costa", tel: "+5531966554433", motivo: "Confirmar presenca", duracao: 45, resultado: "confirmed", hora: "13:58" },
            { nome: "Paulo Ribeiro", tel: "+5541955443322", motivo: "Agendar consulta", duracao: 88, resultado: "scheduled", data_agendada: "02/02 09:00", hora: "13:45" },
            { nome: "Carla Dias", tel: "+5551944332211", motivo: "Cancelar", duracao: 62, resultado: "cancelled", hora: "13:30" },
            { nome: "Fernando Lopes", tel: "+5561933220011", motivo: "Agendar consulta", duracao: 102, resultado: "scheduled", data_agendada: "04/02 16:00", hora: "13:10" },
            { nome: "Beatriz Alves", tel: "+5571922119900", motivo: "Informacoes", duracao: 78, resultado: "pending", hora: "12:45" }
        ],
        trends: [
            { date: "2026-01-22", recebidas: 22, atendidas: 20, agendadas: 14 },
            { date: "2026-01-23", recebidas: 26, atendidas: 24, agendadas: 17 },
            { date: "2026-01-24", recebidas: 24, atendidas: 23, agendadas: 15 },
            { date: "2026-01-25", recebidas: 20, atendidas: 19, agendadas: 13 },
            { date: "2026-01-26", recebidas: 6, atendidas: 5, agendadas: 4 },
            { date: "2026-01-27", recebidas: 5, atendidas: 5, agendadas: 3 },
            { date: "2026-01-28", recebidas: 28, atendidas: 26, agendadas: 18 }
        ]
    },
    qualificacao: {
        total_chamadas: 203, atendidas: 189, triadas: 175, mql: 112, sql: 67,
        encaminhadas: 58, desqualificadas: 63, taxa_qualificacao: 35.4,
        tempo_qualificacao: 187,
        motivos: [
            { label: "Interesse inicial", count: 78, pct: 38.4, color: "#f59e0b" },
            { label: "Resposta campanha", count: 56, pct: 27.6, color: "#3b82f6" },
            { label: "Indicacao", count: 32, pct: 15.8, color: "#10b981" },
            { label: "Retorno solicitado", count: 21, pct: 10.3, color: "#8b5cf6" },
            { label: "Organico/Site", count: 16, pct: 7.9, color: "#a78bfa" }
        ],
        horarios: [
            { faixa: "08h-10h", count: 28 }, { faixa: "10h-12h", count: 52 },
            { faixa: "12h-14h", count: 30 }, { faixa: "14h-16h", count: 55 },
            { faixa: "16h-18h", count: 30 }, { faixa: "18h-20h", count: 8 }
        ],
        bant_results: {
            budget: { yes: 89, no: 114 },
            authority: { yes: 134, no: 69 },
            need: { yes: 156, no: 47 },
            timeline: { yes: 78, no: 125 }
        },
        chamadas_recentes: [
            { nome: "Carlos Tech", tel: "+5511988776655", motivo: "Resposta campanha", duracao: 245, resultado: "sql", bant: { budget: true, authority: true, need: true, timeline: true }, hora: "14:32" },
            { nome: "Startup XYZ", tel: "+5521977665544", motivo: "Interesse inicial", duracao: 180, resultado: "mql", bant: { budget: false, authority: true, need: true, timeline: false }, hora: "14:15" },
            { nome: "Empresa ABC", tel: "+5531966554433", motivo: "Indicacao", duracao: 120, resultado: "not_qualified", bant: { budget: false, authority: false, need: true, timeline: false }, hora: "13:58" },
            { nome: "Digital Corp", tel: "+5541955443322", motivo: "Resposta campanha", duracao: 198, resultado: "forwarded", bant: { budget: true, authority: true, need: true, timeline: true }, hora: "13:45" },
            { nome: "Nexus Ltd", tel: "+5551944332211", motivo: "Interesse inicial", duracao: 156, resultado: "qualifying", bant: { budget: true, authority: false, need: true, timeline: false }, hora: "13:30" },
            { nome: "Alpha Sistemas", tel: "+5561933220011", motivo: "Retorno solicitado", duracao: 210, resultado: "sql", bant: { budget: true, authority: true, need: true, timeline: true }, hora: "13:10" },
            { nome: "Beta Solucoes", tel: "+5571922119900", motivo: "Organico/Site", duracao: 92, resultado: "not_qualified", bant: { budget: false, authority: false, need: false, timeline: false }, hora: "12:45" }
        ],
        trends: [
            { date: "2026-01-22", recebidas: 32, atendidas: 30, sql: 10 },
            { date: "2026-01-23", recebidas: 35, atendidas: 33, sql: 12 },
            { date: "2026-01-24", recebidas: 28, atendidas: 26, sql: 9 },
            { date: "2026-01-25", recebidas: 26, atendidas: 24, sql: 8 },
            { date: "2026-01-26", recebidas: 10, atendidas: 9, sql: 3 },
            { date: "2026-01-27", recebidas: 8, atendidas: 7, sql: 2 },
            { date: "2026-01-28", recebidas: 38, atendidas: 35, sql: 13 }
        ]
    }
};

// --- ONBOARDING DATA ---
const ONBOARDING_PHASES_DEF = [
    { id: "01-kickoff", phase: "01", name: "Kickoff", desc: "Contrato, Pagamento e Acessos", owner: "cliente", days: 2 },
    { id: "02-estrategia", phase: "02", name: "Estrategia", desc: "Preenchimento de Briefing", owner: "cliente", days: 2 },
    { id: "03-core-ia", phase: "03", name: "Core IA", desc: "Escrita e Refinamento de Prompt", owner: "mindflow", days: 3 },
    { id: "04-setup-voz", phase: "04", name: "Setup Voz", desc: "Configuracao de Voz (Retell)", owner: "mindflow", days: 3 },
    { id: "05-canais", phase: "05", name: "Canais", desc: "Integracao WhatsApp/Redes Sociais", owner: "mindflow", days: 2 },
    { id: "06-crm", phase: "06", name: "CRM", desc: "Integracao com Sistemas Externos", owner: "mindflow", days: 4 },
    { id: "07-homologacao", phase: "07", name: "Homologacao", desc: "Testes e Ajustes Finos", owner: "ambos", days: 3 },
    { id: "08-golive", phase: "08", name: "Go-Live", desc: "Rollout e Treinamento da Equipe", owner: "ambos", days: 1 }
];

const ONBOARDING_PROFILES = {
    bronze: { name: "Bronze", desc: "Apenas WhatsApp", phases: ["01-kickoff","02-estrategia","03-core-ia","05-canais","07-homologacao","08-golive"], days: 11, color: "#cd7f32", medal: "\ud83e\udd49" },
    prata: { name: "Prata", desc: "WhatsApp + CRM", phases: ["01-kickoff","02-estrategia","03-core-ia","05-canais","06-crm","07-homologacao","08-golive"], days: 15, color: "#c0c0c0", medal: "\ud83e\udd48" },
    ouro: { name: "Ouro", desc: "Omnichannel + Voz + CRM", phases: ["01-kickoff","02-estrategia","03-core-ia","04-setup-voz","05-canais","06-crm","07-homologacao","08-golive"], days: 20, color: "#ffd700", medal: "\ud83e\udd47" }
};

const MOCK_ONBOARDING = {
    id: "onb-techsales-001", client_name: "TechSales Pro", profile: "ouro",
    start_date: "2026-01-15", original_eta: "2026-02-12", current_eta: "2026-02-14",
    total_phases: 8, completed_phases: 3, progress: 37.5, delay_days: 2,
    health: "yellow", blocker: "Aguardando credenciais do CRM do cliente",
    phases: [
        { id: "01-kickoff", status: "completed", p_start: "2026-01-15", p_end: "2026-01-16", a_start: "2026-01-15", a_end: "2026-01-16", delay: 0, progress: 100 },
        { id: "02-estrategia", status: "completed", p_start: "2026-01-17", p_end: "2026-01-20", a_start: "2026-01-17", a_end: "2026-01-22", delay: 2, progress: 100, delay_reason: "Cliente solicitou mais tempo para briefing" },
        { id: "03-core-ia", status: "completed", p_start: "2026-01-21", p_end: "2026-01-23", a_start: "2026-01-23", a_end: "2026-01-27", delay: 0, progress: 100 },
        { id: "04-setup-voz", status: "in_progress", p_start: "2026-01-24", p_end: "2026-01-28", a_start: "2026-01-28", a_end: null, delay: 0, progress: 65 },
        { id: "05-canais", status: "in_progress", p_start: "2026-01-24", p_end: "2026-01-27", a_start: "2026-01-28", a_end: null, delay: 0, progress: 80 },
        { id: "06-crm", status: "blocked", p_start: "2026-01-24", p_end: "2026-01-29", a_start: null, a_end: null, delay: 0, progress: 0, blocker: "Aguardando credenciais do CRM do cliente" },
        { id: "07-homologacao", status: "pending", p_start: "2026-01-30", p_end: "2026-02-03", a_start: null, a_end: null, delay: 0, progress: 0 },
        { id: "08-golive", status: "pending", p_start: "2026-02-04", p_end: "2026-02-04", a_start: null, a_end: null, delay: 0, progress: 0 }
    ]
};

const MOCK_ONBOARDING_LIST = [
    MOCK_ONBOARDING,
    { id: "onb-imob-002", client_name: "Imobiliaria XYZ", profile: "prata", start_date: "2026-01-20", original_eta: "2026-02-07", current_eta: "2026-02-07", progress: 60, health: "green", blocker: null, delay_days: 0 },
    { id: "onb-clinica-003", client_name: "Clinica Saude+", profile: "bronze", start_date: "2026-01-22", original_eta: "2026-02-05", current_eta: "2026-02-10", progress: 25, health: "red", blocker: "Cliente nao respondeu briefing ha 5 dias", delay_days: 5 }
];

// Generate 50 mock leads
const FIRST_NAMES = ["Joao","Maria","Pedro","Ana","Carlos","Lucia","Roberto","Fernanda","Diego","Patricia","Bruno","Camila","Rafael","Juliana","Gustavo","Larissa","Marcos","Isabela","Felipe","Beatriz"];
const LAST_NAMES = ["Silva","Santos","Costa","Oliveira","Ferreira","Pereira","Almeida","Lima","Martins","Rocha","Souza","Ribeiro","Carvalho","Gomes","Barbosa","Araujo","Nunes","Dias","Mendes","Freitas"];
const COMPANIES = ["Tech Corp","Digital SA","Inovacao Ltd","StartupXYZ","MegaCorp","Alpha Tech","Beta Solutions","Gamma Inc","Delta Systems","Omega Group","Nexus Digital","Vortex AI","Prism Labs","Quantum Tech","Stellar Inc"];
const STATUSES = ["scheduled","conducted","connected","attempted","not_connected"];
const CHANNELS = ["voice","whatsapp","meta_ads"];

function generateLeads(count) {
    const leads = [];
    for (let i = 0; i < count; i++) {
        const fn = FIRST_NAMES[i % FIRST_NAMES.length];
        const ln = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
        const daysAgo = Math.floor(Math.random() * 30);
        const d = new Date(); d.setDate(d.getDate() - daysAgo);
        leads.push({
            id: i + 1, name: fn + " " + ln,
            company: COMPANIES[Math.floor(Math.random() * COMPANIES.length)],
            email: fn.toLowerCase() + "." + ln.toLowerCase() + "@email.com",
            phone: "+5511" + String(990000000 + Math.floor(Math.random() * 9999999)).slice(0,9),
            status: STATUSES[Math.floor(Math.random() * STATUSES.length)],
            channel: CHANNELS[Math.floor(Math.random() * CHANNELS.length)],
            date: d.toISOString().split("T")[0],
            attempts: Math.floor(Math.random() * 8) + 1,
            last_contact: d.toLocaleDateString("pt-BR")
        });
    }
    return leads;
}
const MOCK_LEADS = generateLeads(50);

const ACTIVITIES = [
    { icon: "phone_forwarded", iconBg: "rgba(139,92,246,0.15)", text: "<strong>Joao Silva</strong> agendou reuniao", time: "14:32", channel: "Voz", channelClass: "channel-voice" },
    { icon: "chat", iconBg: "rgba(34,197,94,0.15)", text: "<strong>Maria Santos</strong> respondeu WhatsApp", time: "14:15", channel: "WhatsApp", channelClass: "channel-whatsapp" },
    { icon: "campaign", iconBg: "rgba(56,189,248,0.15)", text: "Novo lead capturado - <strong>Pedro Costa</strong>", time: "13:58", channel: "Meta Ads", channelClass: "channel-meta_ads" },
    { icon: "event_available", iconBg: "rgba(99,102,241,0.15)", text: "Reuniao confirmada - <strong>Ana Oliveira</strong>", time: "13:45", channel: "Agenda", channelClass: "channel-voice" },
    { icon: "phone_forwarded", iconBg: "rgba(139,92,246,0.15)", text: "<strong>Carlos Ferreira</strong> conversou 4min", time: "13:20", channel: "Voz", channelClass: "channel-voice" },
    { icon: "chat", iconBg: "rgba(34,197,94,0.15)", text: "<strong>Lucia Pereira</strong> fechou venda", time: "12:50", channel: "WhatsApp", channelClass: "channel-whatsapp" },
    { icon: "campaign", iconBg: "rgba(56,189,248,0.15)", text: "3 novos leads - Campanha Fev", time: "12:30", channel: "Meta Ads", channelClass: "channel-meta_ads" },
    { icon: "phone_forwarded", iconBg: "rgba(139,92,246,0.15)", text: "<strong>Roberto Almeida</strong> nao atendeu", time: "12:15", channel: "Voz Out", channelClass: "channel-voice" },
    { icon: "phone_callback", iconBg: "rgba(167,139,250,0.15)", text: "<strong>Carlos Mendes</strong> ligou - resolvido pela IA", time: "14:32", channel: "Voz In", channelClass: "channel-voice" },
    { icon: "phone_callback", iconBg: "rgba(167,139,250,0.15)", text: "<strong>Roberto Silva</strong> ligou - agendamento gerado", time: "13:58", channel: "Voz In", channelClass: "channel-voice" }
];

// --- UTILITY ---
function fmt(n) { return n >= 1000 ? (n/1000).toFixed(1) + "K" : String(n); }
function fmtBRL(n) { return "R$ " + n.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
function pct(v, t) { return t > 0 ? ((v/t)*100).toFixed(1) : "0.0"; }
function scaleVal(val, isRate) { if (isRate) return val; const f = currentPeriod / 30; return Math.round(val * f); }
function getInitials(name) { return name.split(" ").map(w => w[0]).join("").substring(0,2).toUpperCase(); }

// --- SIDEBAR ---
function renderSidebar() {
    const m = DASHBOARD_CONFIG.modules;
    const nav = document.getElementById("sidebarNav");
    let html = '<div class="nav-section"><div class="nav-section-label">Principal</div>';
    html += navItem("dashboard", "Visao Geral", "overview");

    if (m.voice_outbound.enabled) html += navItem("phone_forwarded", "Voz Outbound", "voice-outbound");
    if (m.voice_inbound.enabled) html += navItem("phone_callback", "Voz Inbound", "voice-inbound");
    if (m.whatsapp.enabled) html += navItem("chat", "WhatsApp", "whatsapp");
    if (m.meta_ads.enabled || m.google_ads.enabled) html += navItem("campaign", "Marketing", "marketing");
    if (m.crm.enabled) html += navItem("filter_alt", "CRM", "crm");
    if (m.calendar.enabled) html += navItem("calendar_month", "Agendamentos", "calendar");
    if (m.onboarding && m.onboarding.enabled) html += navItem("rocket_launch", "Onboarding", "onboarding");
    html += '</div><div class="nav-section"><div class="nav-section-label">Gestao</div>';
    html += navItem("people", "Clientes", "clients");
    html += '<div class="nav-item" onclick="if(typeof openWhatsAppModal===\'function\')openWhatsAppModal()"><span class="material-icons-round">qr_code_2</span>WhatsApp Admin</div>';
    html += navItem("settings", "Configuracoes", "settings");
    if (userData.role === "admin" || userData.role === "super_admin") {
        html += navItem("admin_panel_settings", "Administracao", "admin");
    }
    html += '</div>';
    nav.innerHTML = html;
}

function navItem(icon, label, page) {
    const active = currentPage === page ? " active" : "";
    return '<div class="nav-item' + active + '" onclick="navigateTo(\'' + page + '\')" data-page="' + page + '"><span class="material-icons-round">' + icon + '</span>' + label + '</div>';
}

// --- NAVIGATION ---
function navigateTo(page) {
    currentPage = page;
    renderSidebar();
    renderPage();
    window.scrollTo(0, 0);
    const dd = document.getElementById("userDropdown");
    if (dd) dd.classList.remove("show");
}

function renderPage() {
    const main = document.getElementById("mainContent");
    switch (currentPage) {
        case "overview": main.innerHTML = renderOverview(); break;
        case "voice-outbound": main.innerHTML = renderVoiceOutbound(); break;
        case "voice-inbound": main.innerHTML = renderVoiceInbound(); break;
        case "whatsapp": main.innerHTML = renderWhatsApp(); break;
        case "marketing": main.innerHTML = renderMarketing(); break;
        case "calendar": main.innerHTML = renderCalendar(); break;
        case "onboarding": main.innerHTML = renderOnboarding(); break;
        case "clients": main.innerHTML = renderClients(); break;
        case "settings": main.innerHTML = renderSettings(); break;
        case "admin": main.innerHTML = renderAdmin(); break;
        default: main.innerHTML = '<div class="page active"><div class="empty-state"><span class="material-icons-round">construction</span><p>Pagina em construcao</p></div></div>';
    }
    // Animate funnel bars after render
    setTimeout(() => {
        document.querySelectorAll('.funnel-bar[data-width]').forEach(bar => {
            bar.style.width = bar.dataset.width;
        });
    }, 100);
}

// --- OVERVIEW PAGE ---
function renderOverview() {
    const m = DASHBOARD_CONFIG.modules;
    let cards = '';
    if (m.voice_outbound.enabled) {
        const d = BASE_DATA.voice_outbound;
        cards += moduleCard("phone_forwarded", "rgba(139,92,246,0.15)", "Voz Outbound",
            [{ label: "Tentativas", value: scaleVal(d.unique_tentados) }, { label: "Agendamentos", value: scaleVal(d.unique_agendou) }],
            "voice-outbound");
    }
    if (m.voice_inbound && m.voice_inbound.enabled) {
        const inTpl = getInboundTemplate();
        const inTplConfig = INBOUND_TEMPLATES[inTpl];
        const inData = getInboundData(inTpl);
        let inMetrics = [];
        switch(inTpl) {
            case 'vendas_inbound':
                inMetrics = [{ label: "Recebidas", value: scaleVal(inData.total_chamadas) }, { label: "Vendas", value: scaleVal(inData.vendas) }, { label: "Conversao", value: inData.taxa_conversao + "%" }];
                break;
            case 'agendamento':
                inMetrics = [{ label: "Recebidas", value: scaleVal(inData.total_chamadas) }, { label: "Agendadas", value: scaleVal(inData.agendadas) }, { label: "Taxa", value: inData.taxa_agendamento + "%" }];
                break;
            case 'qualificacao':
                inMetrics = [{ label: "Recebidas", value: scaleVal(inData.total_chamadas) }, { label: "SQL", value: scaleVal(inData.sql) }, { label: "Taxa", value: inData.taxa_qualificacao + "%" }];
                break;
            default:
                inMetrics = [{ label: "Recebidas", value: scaleVal(inData.total_chamadas) }, { label: "Resolvidas IA", value: pct(inData.resolvidas_ia, inData.atendidas_ia) + "%" }];
        }
        cards += moduleCard(inTplConfig.icon, inTplConfig.color + "22", inTplConfig.name.toUpperCase(),
            inMetrics.slice(0, 2), "voice-inbound");
    }
    if (m.whatsapp.enabled) {
        const d = BASE_DATA.whatsapp;
        cards += moduleCard("chat", "rgba(34,197,94,0.15)", "WhatsApp",
            [{ label: "Conversas", value: scaleVal(d.total_conversas) }, { label: "Vendas", value: scaleVal(d.vendeu) }],
            "whatsapp");
    }
    if (m.meta_ads.enabled) {
        const d = BASE_DATA.meta_ads;
        cards += moduleCard("campaign", "rgba(56,189,248,0.15)", "Meta Ads",
            [{ label: "Leads", value: scaleVal(d.leads) }, { label: "CPL", value: fmtBRL(d.cpl) }],
            "marketing");
    }
    if (m.calendar.enabled) {
        const d = BASE_DATA.calendar;
        cards += moduleCard("calendar_month", "rgba(99,102,241,0.15)", "Agendamentos",
            [{ label: "Reunioes", value: scaleVal(d.total) }, { label: "Show Rate", value: d.show_rate + "%" }],
            "calendar");
    }
    if (m.onboarding && m.onboarding.enabled) {
        const healthColors = { green: "#22c55e", yellow: "#f59e0b", red: "#ef4444" };
        const healthLabels = { green: "Saudavel", yellow: "Atencao", red: "Critico" };
        const ob = MOCK_ONBOARDING;
        cards += '<div class="module-card" onclick="navigateTo(\'onboarding\')"><div class="module-card-header"><div class="module-card-icon" style="background:rgba(249,115,22,0.15)"><span class="material-icons-round">rocket_launch</span></div><div class="module-card-title">Onboarding</div></div><div class="module-card-stats"><div class="module-stat"><div class="module-stat-value">' + ob.progress.toFixed(0) + '%</div>Progresso</div><div class="module-stat"><div class="module-stat-value" style="display:flex;align-items:center;gap:4px"><span style="width:8px;height:8px;border-radius:50%;background:' + healthColors[ob.health] + '"></span>' + healthLabels[ob.health] + '</div>Health</div></div><div class="module-card-link">Ver detalhes <span class="material-icons-round" style="font-size:16px">arrow_forward</span></div></div>';
    }

    // Chart
    let chartBars = '';
    const trendData = generateTrendData();
    const maxVal = Math.max(...trendData.map(d => d.total));
    trendData.forEach(d => {
        const h = maxVal > 0 ? Math.round((d.total / maxVal) * 160) : 0;
        chartBars += '<div class="chart-bar" style="height:' + h + 'px;background:linear-gradient(to top,rgba(99,102,241,0.6),rgba(129,140,248,0.3))" title="' + d.label + ': ' + d.total + '"></div>';
    });
    const chartLabels = trendData.filter((_, i) => i % Math.ceil(trendData.length / 7) === 0).map(d => '<span>' + d.label + '</span>').join('');

    // Activities
    let actHTML = '';
    ACTIVITIES.forEach(a => {
        actHTML += '<div class="activity-item"><div class="activity-icon" style="background:' + a.iconBg + '"><span class="material-icons-round" style="font-size:18px">' + a.icon + '</span></div><div class="activity-content"><div class="activity-text">' + a.text + '</div><div class="activity-time">' + a.time + '</div></div><span class="activity-channel ' + a.channelClass + '">' + a.channel + '</span></div>';
    });

    return '<div class="page active"><div class="page-title">Visao Geral <span class="page-subtitle">Resumo de todos os modulos</span></div>' +
        '<div class="module-cards">' + cards + '</div>' +
        '<div class="two-col"><div class="section"><div class="section-header"><span class="section-title">Tendencia Geral</span></div><div class="chart-container"><div class="chart-bar-group">' + chartBars + '</div><div class="chart-labels">' + chartLabels + '</div></div></div>' +
        '<div class="section"><div class="section-header"><span class="section-title">Ultimas Atividades</span></div><div class="activity-list">' + actHTML + '</div></div></div></div>';
}

function moduleCard(icon, bg, title, stats, page) {
    let statsHTML = stats.map(s => '<div class="module-stat"><div class="module-stat-value">' + s.value + '</div>' + s.label + '</div>').join('');
    return '<div class="module-card" onclick="navigateTo(\'' + page + '\')"><div class="module-card-header"><div class="module-card-icon" style="background:' + bg + '"><span class="material-icons-round">' + icon + '</span></div><div class="module-card-title">' + title + '</div></div><div class="module-card-stats">' + statsHTML + '</div><div class="module-card-link">Ver detalhes <span class="material-icons-round" style="font-size:16px">arrow_forward</span></div></div>';
}

function generateTrendData() {
    const days = currentPeriod;
    const data = [];
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const label = d.getDate() + "/" + (d.getMonth() + 1);
        const base = 15 + Math.floor(Math.random() * 25);
        data.push({ label: label, total: base, voice: Math.floor(base * 0.4), whatsapp: Math.floor(base * 0.35), ads: Math.floor(base * 0.25) });
    }
    return data;
}

// --- VOICE OUTBOUND PAGE ---
function renderVoiceOutbound() {
    const d = BASE_DATA.voice_outbound;
    const sv = (v) => scaleVal(v);
    const svr = (v) => scaleVal(v, true);

    // KPI Cards
    const kpis = '<div class="cards-grid">' +
        kpiCard("TENTADOS (UNICOS)", sv(d.unique_tentados), sv(d.total_ligacoes) + " ligacoes totais", "up", "+12%") +
        kpiCard("ALCANCADOS", sv(d.unique_alcancados), svr(d.taxa_alcance) + "% taxa alcance", "up", "+5%") +
        kpiCard("CONVERSOU", sv(d.unique_conversou), pct(sv(d.unique_conversou), sv(d.unique_tentados)) + "% conversao", "up", "+8%") +
        kpiCard("AGENDOU", sv(d.unique_agendou), pct(sv(d.unique_agendou), sv(d.unique_tentados)) + "% do total", "up", "+15%") +
        '</div>';

    // Funnel
    const tentados = sv(d.unique_tentados);
    const funnel = '<div class="section"><div class="section-header"><span class="section-title">Funil de Contatos</span></div>' +
        funnelItem("Tentados", tentados, tentados, "#818cf8") +
        funnelItem("Alcancados", sv(d.unique_alcancados), tentados, "#6366f1") +
        funnelItem("Respondeu", sv(d.unique_respondeu), tentados, "#8b5cf6") +
        funnelItem("Conversou", sv(d.unique_conversou), tentados, "#a78bfa") +
        funnelItem("Agendou", sv(d.unique_agendou), tentados, "#22c55e") +
        '</div>';

    // Call Quality
    let qualHTML = '';
    Object.entries(d.quality).forEach(([key, val]) => {
        const labels = { timeout: "Timeout", caixa_postal: "Caixa Postal", sem_resposta: "Sem Resposta", conversa_breve: "Conversa Breve", conversa_real: "Conversa Real" };
        const colors = { timeout: "#ef4444", caixa_postal: "#f59e0b", sem_resposta: "#fb923c", conversa_breve: "#38bdf8", conversa_real: "#22c55e" };
        qualHTML += funnelItem(labels[key] || key, scaleVal(val.count), sv(d.total_ligacoes), colors[key] || "#818cf8");
    });
    const quality = '<div class="section"><div class="section-header"><span class="section-title">Resultado das Ligacoes</span></div>' + qualHTML + '</div>';

    // Operational
    const ops = '<div class="section"><div class="section-header"><span class="section-title">Visao Operacional</span></div>' +
        '<div class="cards-grid" style="margin-bottom:0">' +
        miniCard("Total Ligacoes", sv(d.total_ligacoes)) +
        miniCard("Media Tentativas/Lead", d.avg_tentativas.toFixed(1)) +
        miniCard("Custo IA Total", fmtBRL(scaleVal(d.ai_cost))) +
        miniCard("Custo por Agendamento", sv(d.unique_agendou) > 0 ? fmtBRL(scaleVal(d.ai_cost) / sv(d.unique_agendou)) : "N/A") +
        '</div></div>';

    // Appointments
    let apptHTML = '';
    d.appointments.slice(0, 5).forEach(a => {
        const statusClass = a.status === "confirmed" ? "status-conducted" : "status-attempted";
        const statusLabel = a.status === "confirmed" ? "Confirmado" : "Pendente";
        apptHTML += '<div class="calendar-event"><div class="calendar-event-time"><div class="calendar-event-hour">' + a.date.split(" ")[1] + '</div><div class="calendar-event-date">' + formatDateBR(a.date.split(" ")[0]) + '</div></div><div class="calendar-event-info"><div class="calendar-event-title">' + a.name + '</div><div class="calendar-event-detail">' + a.company + '</div></div><div class="calendar-event-status"><span class="status-badge ' + statusClass + '">' + statusLabel + '</span></div></div>';
    });
    const appts = '<div class="section"><div class="section-header"><span class="section-title">Ultimos Agendamentos</span><span class="section-action" onclick="navigateTo(\'calendar\')">Ver todos</span></div>' + apptHTML + '</div>';

    return '<div class="page active"><div class="page-title"><span class="material-icons-round" style="color:#8b5cf6">phone_forwarded</span> Voz Outbound</div>' +
        kpis + '<div class="two-col">' + funnel + quality + '</div>' + ops + appts + '</div>';
}

// --- WHATSAPP PAGE ---
function renderWhatsApp() {
    const d = BASE_DATA.whatsapp;
    const sv = (v) => scaleVal(v);

    const kpis = '<div class="cards-grid">' +
        kpiCard("CONVERSAS", sv(d.total_conversas), "Total iniciadas", "up", "+18%") +
        kpiCard("RESPONDEU", sv(d.respondeu), pct(sv(d.respondeu), sv(d.total_conversas)) + "%", "up", "+5%") +
        kpiCard("QUALIFICADOS", sv(d.qualificou), pct(sv(d.qualificou), sv(d.total_conversas)) + "%", "up", "+12%") +
        kpiCard("VENDAS", sv(d.vendeu), pct(sv(d.vendeu), sv(d.total_conversas)) + "%", "up", "+22%") +
        '</div>';

    const total = sv(d.total_conversas);
    const funnel = '<div class="section"><div class="section-header"><span class="section-title">Funil WhatsApp</span></div>' +
        funnelItem("Iniciadas", total, total, "#22c55e") +
        funnelItem("Respondeu", sv(d.respondeu), total, "#16a34a") +
        funnelItem("Qualificou", sv(d.qualificou), total, "#15803d") +
        funnelItem("Vendeu", sv(d.vendeu), total, "#166534") +
        '</div>';

    const mins = Math.floor(d.tempo_primeira_resposta / 60);
    const secs = d.tempo_primeira_resposta % 60;
    const minsC = Math.floor(d.tempo_medio_conversa / 60);
    const secsC = d.tempo_medio_conversa % 60;
    const metrics = '<div class="section"><div class="section-header"><span class="section-title">Tempo de Resposta</span></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px">' +
        miniCard("Primeira Resposta", mins + "m " + secs + "s") +
        miniCard("Tempo Conversa", minsC + "m " + secsC + "s") +
        miniCard("Horario Pico", d.horario_pico) +
        '</div></div>';

    let convsHTML = '';
    d.conversas.forEach(c => {
        const statusColors = { qualified: "#6366f1", responding: "#f59e0b", sold: "#22c55e", new: "#38bdf8" };
        const statusLabels = { qualified: "Qualificado", responding: "Respondendo", sold: "Vendido", new: "Novo" };
        convsHTML += '<div class="conversation-item"><div class="conversation-avatar">' + getInitials(c.name) + '</div><div class="conversation-info"><div class="conversation-name">' + c.name + '</div><div class="conversation-msg">' + c.msg + '</div></div><div class="conversation-meta"><div class="conversation-time">' + c.time + '</div><span class="status-badge" style="background:' + statusColors[c.status] + '22;color:' + statusColors[c.status] + '">' + statusLabels[c.status] + '</span></div></div>';
    });
    const convs = '<div class="section"><div class="section-header"><span class="section-title">Conversas Recentes</span><span class="section-action">Ver todas</span></div>' + convsHTML + '</div>';

    return '<div class="page active"><div class="page-title"><span class="material-icons-round" style="color:#22c55e">chat</span> WhatsApp</div>' +
        kpis + '<div class="two-col">' + funnel + metrics + '</div>' + convs + '</div>';
}

// --- MARKETING PAGE ---
function renderMarketing() {
    const d = BASE_DATA.meta_ads;
    const sv = (v) => scaleVal(v);

    // Tabs for Meta/Google
    const hasGoogle = DASHBOARD_CONFIG.modules.google_ads.enabled;
    let tabsHTML = '<div class="tabs"><button class="tab-btn active" onclick="switchMarketingTab(\'meta\')">Meta Ads</button>';
    if (hasGoogle) tabsHTML += '<button class="tab-btn" onclick="switchMarketingTab(\'google\')">Google Ads</button>';
    tabsHTML += '</div>';

    const kpis = '<div class="cards-grid">' +
        kpiCard("IMPRESSOES", fmt(sv(d.impressions)), "", "up", "+8%") +
        kpiCard("CLIQUES", fmt(sv(d.clicks)), "", "up", "+12%") +
        kpiCard("CTR", d.ctr + "%", "", "up", "+0.3%") +
        kpiCard("LEADS", sv(d.leads), "", "up", "+15%") +
        kpiCard("CPL", fmtBRL(d.cpl), "", "down", "-R$2.10") +
        '</div>';

    // Funnel
    const funnel = '<div class="section"><div class="section-header"><span class="section-title">Funil de Marketing</span></div>' +
        funnelItem("Impressoes", sv(d.impressions), sv(d.impressions), "#38bdf8") +
        funnelItem("Cliques", sv(d.clicks), sv(d.impressions), "#6366f1") +
        funnelItem("Leads", sv(d.leads), sv(d.impressions), "#22c55e") +
        '</div>';

    // Investment
    const aiCost = scaleVal(892.45);
    const totalCost = scaleVal(d.spend) + aiCost;
    const adsPct = ((scaleVal(d.spend) / totalCost) * 100).toFixed(1);
    const invest = '<div class="section"><div class="section-header"><span class="section-title">Investimento</span></div>' +
        '<div class="cost-breakdown">' +
        '<div class="cost-item"><span class="cost-item-label">Anuncios (Ads)</span><span class="cost-item-value">' + fmtBRL(scaleVal(d.spend)) + ' (' + adsPct + '%)</span></div>' +
        '<div class="cost-bar"><div class="cost-bar-fill" style="width:' + adsPct + '%;background:var(--accent)"></div></div>' +
        '<div class="cost-item"><span class="cost-item-label">IA (Atendimento)</span><span class="cost-item-value">' + fmtBRL(aiCost) + ' (' + (100 - parseFloat(adsPct)).toFixed(1) + '%)</span></div>' +
        '<div class="cost-bar"><div class="cost-bar-fill" style="width:' + (100 - parseFloat(adsPct)) + '%;background:#8b5cf6"></div></div>' +
        '<div style="border-top:1px solid var(--border);padding-top:12px;margin-top:8px"><div class="cost-item"><span class="cost-item-label" style="font-weight:600;color:var(--text-primary)">Total</span><span class="cost-item-value" style="font-size:18px">' + fmtBRL(totalCost) + '</span></div></div>' +
        '</div></div>';

    // Campaigns
    let campHTML = '';
    d.campaigns.forEach(c => {
        const statusColor = c.status === "active" ? "var(--green)" : "var(--yellow)";
        campHTML += '<div class="campaign-row"><div style="display:flex;align-items:center;gap:10px;flex:1"><span style="width:8px;height:8px;border-radius:50%;background:' + statusColor + '"></span><div><div class="campaign-name">' + c.name + '</div></div></div>' +
            '<div class="campaign-stat"><div class="campaign-stat-value">' + fmt(sv(c.impressions)) + '</div><div class="campaign-stat-label">Impressoes</div></div>' +
            '<div class="campaign-stat"><div class="campaign-stat-value">' + sv(c.leads) + '</div><div class="campaign-stat-label">Leads</div></div>' +
            '<div class="campaign-stat"><div class="campaign-stat-value">' + fmtBRL(c.cpl) + '</div><div class="campaign-stat-label">CPL</div></div>' +
            '<div class="campaign-stat"><div class="campaign-stat-value">' + fmtBRL(sv(c.spend)) + '</div><div class="campaign-stat-label">Gasto</div></div></div>';
    });
    const campaigns = '<div class="section"><div class="section-header"><span class="section-title">Performance por Campanha</span></div>' + campHTML + '</div>';

    return '<div class="page active"><div class="page-title"><span class="material-icons-round" style="color:#38bdf8">campaign</span> Marketing</div>' +
        tabsHTML + kpis + '<div class="two-col">' + funnel + invest + '</div>' + campaigns + '</div>';
}

// --- CALENDAR PAGE ---
function renderCalendar() {
    const d = BASE_DATA.calendar;
    const sv = (v) => scaleVal(v);

    const kpis = '<div class="cards-grid">' +
        kpiCard("TOTAL REUNIOES", sv(d.total), "Periodo atual", "up", "+8%") +
        kpiCard("CONFIRMADAS", sv(d.confirmadas), pct(sv(d.confirmadas), sv(d.total)) + "% do total", "up", "+5%") +
        kpiCard("SHOW RATE", d.show_rate + "%", "Taxa de comparecimento", "up", "+3%") +
        kpiCard("PENDENTES", sv(d.pendentes), "Aguardando confirmacao", "", "") +
        '</div>';

    let eventsHTML = '';
    d.proximas.forEach(ev => {
        const statusClass = ev.status === "confirmed" ? "status-conducted" : "status-attempted";
        const statusLabel = ev.status === "confirmed" ? "Confirmado" : "Pendente";
        const sourceIcon = ev.source === "voice" ? "phone_forwarded" : "chat";
        eventsHTML += '<div class="calendar-event"><div class="calendar-event-time"><div class="calendar-event-hour">' + ev.time + '</div><div class="calendar-event-date">' + formatDateBR(ev.date) + '</div></div><div class="calendar-event-info"><div class="calendar-event-title">' + ev.title + '</div><div class="calendar-event-detail"><span class="material-icons-round" style="font-size:14px;vertical-align:middle">' + sourceIcon + '</span> ' + ev.client + '</div></div><div class="calendar-event-status"><span class="status-badge ' + statusClass + '">' + statusLabel + '</span></div></div>';
    });
    const events = '<div class="section"><div class="section-header"><span class="section-title">Proximas Reunioes</span></div>' + eventsHTML + '</div>';

    // Stats
    const stats = '<div class="section"><div class="section-header"><span class="section-title">Distribuicao por Origem</span></div>' +
        funnelItem("Voz Outbound", 14, sv(d.total), "#8b5cf6") +
        funnelItem("WhatsApp", 6, sv(d.total), "#22c55e") +
        funnelItem("Meta Ads", 3, sv(d.total), "#38bdf8") +
        '</div>';

    return '<div class="page active"><div class="page-title"><span class="material-icons-round" style="color:#6366f1">calendar_month</span> Agendamentos</div>' +
        kpis + '<div class="two-col">' + events + stats + '</div></div>';
}

// --- VOICE INBOUND PAGE ---
function getInboundTemplate() {
    const cfgTpl = DASHBOARD_CONFIG.modules.voice_inbound.config.template;
    if (cfgTpl && INBOUND_TEMPLATES[cfgTpl]) return cfgTpl;
    const saved = localStorage.getItem('inbound_template');
    if (saved && INBOUND_TEMPLATES[saved]) {
        DASHBOARD_CONFIG.modules.voice_inbound.config.template = saved;
        return saved;
    }
    return 'sac_suporte';
}

function getInboundData(template) {
    if (template === 'sac_suporte') return BASE_DATA.voice_inbound;
    return MOCK_VOICE_INBOUND_BY_TEMPLATE[template] || BASE_DATA.voice_inbound;
}

function renderVoiceInbound() {
    const template = getInboundTemplate();
    const tplConfig = INBOUND_TEMPLATES[template];
    const d = getInboundData(template);
    const sv = (v) => scaleVal(v);

    // Template selector toggle - prominent bar with emoji buttons
    const tplEmojis = { sac_suporte: '\ud83c\udfa7', vendas_inbound: '\ud83d\udcb0', agendamento: '\ud83d\udcc5', qualificacao: '\ud83c\udfaf' };
    var templateBtns = '';
    Object.entries(INBOUND_TEMPLATES).forEach(function(entry) {
        var key = entry[0], tpl = entry[1];
        var isActive = key === template;
        var emoji = tplEmojis[key] || '\ud83d\udcde';
        var bdr = isActive ? tpl.color : 'rgba(255,255,255,0.08)';
        var bg = isActive ? tpl.color + '22' : 'rgba(255,255,255,0.03)';
        var clr = isActive ? tpl.color : '#9ca3af';
        var fw = isActive ? '700' : '500';
        var sh = isActive ? 'box-shadow:0 0 24px ' + tpl.color + '40;' : '';
        templateBtns += '<button onclick="changeInboundTemplate(\'' + key + '\')" style="padding:12px 24px;border-radius:10px;border:2px solid ' + bdr + ';background:' + bg + ';color:' + clr + ';cursor:pointer;font-weight:' + fw + ';font-size:14px;font-family:inherit;display:flex;align-items:center;gap:8px;transition:all .2s;' + sh + '"><span style="font-size:20px">' + emoji + '</span>' + tpl.name + '</button>';
    });
    var templateSelector = '<div style="margin-bottom:24px;padding:20px;background:var(--bg-card);backdrop-filter:blur(12px);border:1px solid var(--border);border-radius:16px">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:14px"><span class="material-icons-round" style="font-size:20px;color:var(--accent-light)">tune</span><span style="font-size:14px;font-weight:600;color:var(--text-secondary)">Tipo de Operacao</span></div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap">' + templateBtns + '</div></div>';

    // Dynamic KPIs based on template
    let kpisHTML = '';
    if (template === 'sac_suporte') {
        kpisHTML = renderSacKpis(d, sv);
    } else if (template === 'vendas_inbound') {
        kpisHTML = renderVendasKpis(d, sv);
    } else if (template === 'agendamento') {
        kpisHTML = renderAgendamentoKpis(d, sv);
    } else if (template === 'qualificacao') {
        kpisHTML = renderQualificacaoKpis(d, sv);
    }

    // Funnel
    let funnelHTML = '';
    const totalForFunnel = sv(d.total_chamadas);
    tplConfig.funnel_stages.forEach(stage => {
        const val = getStageValue(d, stage.id, template, sv);
        funnelHTML += funnelItem(stage.label, val, totalForFunnel, stage.color);
    });
    const funnel = '<div class="section"><div class="section-header"><span class="section-title">Funil de ' + tplConfig.name + '</span></div>' + funnelHTML + '</div>';

    // Motivos das ligacoes
    let motivosHTML = '';
    d.motivos.forEach(m => {
        motivosHTML += funnelItem(m.label, m.count, d.total_chamadas, m.color);
    });
    const motivos = '<div class="section"><div class="section-header"><span class="section-title">Motivo das Ligacoes</span></div>' + motivosHTML + '</div>';

    // BANT chart (qualificacao only)
    let bantHTML = '';
    if (template === 'qualificacao' && d.bant_results) {
        let bantItems = '';
        const bantLabels = { budget: "Budget (Orcamento)", authority: "Authority (Decisor)", need: "Need (Necessidade)", timeline: "Timeline (Urgencia)" };
        Object.entries(d.bant_results).forEach(([key, val]) => {
            const total = val.yes + val.no;
            const yesPct = ((val.yes / total) * 100).toFixed(1);
            bantItems += '<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px"><span style="color:var(--text-secondary)">' + (bantLabels[key] || key) + '</span><span style="font-weight:600;color:' + (parseFloat(yesPct) >= 50 ? 'var(--green)' : 'var(--yellow)') + '">' + yesPct + '% Sim</span></div>' +
                '<div style="height:24px;background:rgba(255,255,255,0.04);border-radius:6px;overflow:hidden;display:flex">' +
                '<div style="width:' + yesPct + '%;background:#10b981;border-radius:6px 0 0 6px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:600;color:white">' + val.yes + '</div>' +
                '<div style="width:' + (100 - parseFloat(yesPct)) + '%;background:rgba(239,68,68,0.3);border-radius:0 6px 6px 0;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:600;color:#ef4444">' + val.no + '</div>' +
                '</div></div>';
        });
        bantHTML = '<div class="section"><div class="section-header"><span class="section-title">Qualificacao BANT</span></div>' + bantItems + '</div>';
    }

    // Distribuicao horaria
    let horHTML = '';
    const maxHor = Math.max(...d.horarios.map(h => h.count));
    d.horarios.forEach(h => {
        horHTML += funnelItem(h.faixa, h.count, maxHor, tplConfig.color);
    });
    const horarios = '<div class="section"><div class="section-header"><span class="section-title">Distribuicao por Horario</span></div>' + horHTML + '</div>';

    // Trend chart
    const trendChart = renderInboundTrendChart(d, template, tplConfig);

    // Chamadas recentes
    const calls = renderInboundCalls(d, template, tplConfig);

    // Layout - middle section varies by template
    let middleSection = '';
    if (template === 'qualificacao') {
        middleSection = '<div class="two-col">' + funnel + bantHTML + '</div><div class="two-col">' + motivos + horarios + '</div>';
    } else {
        middleSection = '<div class="two-col">' + funnel + motivos + '</div>';
    }

    // For non-qualificacao, add horarios in a two-col with the trend chart
    let bottomSection = '';
    if (template === 'qualificacao') {
        bottomSection = trendChart;
    } else {
        bottomSection = '<div class="two-col">' + horarios + trendChart + '</div>';
    }

    return '<div class="page active"><div class="page-title"><span class="material-icons-round" style="color:' + tplConfig.color + '">' + tplConfig.icon + '</span> Voz Inbound <span class="page-subtitle">' + tplConfig.description + '</span></div>' +
        templateSelector + kpisHTML + middleSection + bottomSection + calls + '</div>';
}

function getStageValue(d, stageId, template, sv) {
    const mapping = {
        sac_suporte: { recebidas: d.total_chamadas, atendidas: d.atendidas_ia, resolvidas: d.resolvidas_ia, transferidas: d.transferidas },
        vendas_inbound: { recebidas: d.total_chamadas, atendidas: d.atendidas, qualificadas: d.qualificadas, propostas: d.propostas, vendas: d.vendas },
        agendamento: { recebidas: d.total_chamadas, atendidas: d.atendidas, agendadas: d.agendadas, confirmadas: d.confirmadas },
        qualificacao: { recebidas: d.total_chamadas, atendidas: d.atendidas, triadas: d.triadas, mql: d.mql, sql: d.sql }
    };
    const map = mapping[template] || {};
    return sv(map[stageId] || 0);
}

function renderSacKpis(d, sv) {
    const atendPct = pct(d.atendidas_ia, d.total_chamadas);
    const resolvPct = pct(d.resolvidas_ia, d.atendidas_ia);
    const transfPct = pct(d.transferidas, d.total_chamadas);
    const tmEspMin = Math.floor(d.tempo_espera / 60);
    const tmEspSec = d.tempo_espera % 60;
    const tmAtMin = Math.floor(d.tempo_atendimento / 60);
    const tmAtSec = d.tempo_atendimento % 60;
    return '<div class="cards-grid">' +
        kpiCard("RECEBIDAS", sv(d.total_chamadas), "Total de chamadas", "up", "+14%") +
        kpiCard("ATENDIDAS IA", sv(d.atendidas_ia), atendPct + "% atendimento", "up", "+6%") +
        kpiCard("RESOLVIDAS IA", sv(d.resolvidas_ia), resolvPct + "% resolucao", "up", "+9%") +
        kpiCard("TRANSFERIDAS", sv(d.transferidas), transfPct + "% escaladas", "down", "+2%") +
        '</div><div class="cards-grid">' +
        kpiCard("TM ESPERA", (tmEspMin > 0 ? tmEspMin + "m " : "") + tmEspSec + "s", "Tempo medio de espera", "up", "-3s") +
        kpiCard("TM ATENDIMENTO", tmAtMin + "m " + tmAtSec + "s", "Duracao media", "", "") +
        kpiCard("SATISFACAO", d.satisfacao.toFixed(1), "de 5.0 estrelas", "up", "+0.3") +
        kpiCard("FCR", pct(d.resolvidas_ia, d.atendidas_ia) + "%", "First Call Resolution", "up", "+4%") +
        '</div>';
}

function renderVendasKpis(d, sv) {
    const atendPct = pct(d.atendidas, d.total_chamadas);
    const qualPct = pct(d.qualificadas, d.atendidas);
    const propPct = pct(d.propostas, d.qualificadas);
    const tmAtMin = Math.floor(d.tempo_atendimento / 60);
    const tmAtSec = d.tempo_atendimento % 60;
    return '<div class="cards-grid">' +
        kpiCard("RECEBIDAS", sv(d.total_chamadas), "Total de chamadas", "up", "+10%") +
        kpiCard("ATENDIDAS", sv(d.atendidas), atendPct + "% atendimento", "up", "+5%") +
        kpiCard("QUALIFICADAS", sv(d.qualificadas), qualPct + "% qualificacao", "up", "+8%") +
        kpiCard("PROPOSTAS", sv(d.propostas), propPct + "% de qualificadas", "up", "+12%") +
        '</div><div class="cards-grid">' +
        kpiCard("VENDAS", sv(d.vendas), d.taxa_conversao + "% conversao", "up", "+15%") +
        kpiCard("AGENDAMENTOS", sv(d.agendamentos), "Reunioes marcadas", "up", "+7%") +
        kpiCard("TICKET MEDIO", fmtBRL(d.ticket_medio), "Valor medio por venda", "up", "+R$320") +
        kpiCard("TM ATENDIMENTO", tmAtMin + "m " + tmAtSec + "s", "Duracao media", "", "") +
        '</div>';
}

function renderAgendamentoKpis(d, sv) {
    const atendPct = pct(d.atendidas, d.total_chamadas);
    const agendPct = pct(d.agendadas, d.atendidas);
    const tmAtMin = Math.floor(d.tempo_atendimento / 60);
    const tmAtSec = d.tempo_atendimento % 60;
    return '<div class="cards-grid">' +
        kpiCard("RECEBIDAS", sv(d.total_chamadas), "Total de chamadas", "up", "+11%") +
        kpiCard("ATENDIDAS", sv(d.atendidas), atendPct + "% atendimento", "up", "+4%") +
        kpiCard("AGENDADAS", sv(d.agendadas), agendPct + "% agendamento", "up", "+13%") +
        kpiCard("REMARCADAS", sv(d.remarcadas), pct(d.remarcadas, d.atendidas) + "% do total", "", "") +
        '</div><div class="cards-grid">' +
        kpiCard("CANCELADAS", sv(d.canceladas), pct(d.canceladas, d.atendidas) + "% cancelamento", "down", "+1%") +
        kpiCard("CONFIRMADAS", sv(d.confirmadas), pct(d.confirmadas, d.agendadas) + "% confirmacao", "up", "+6%") +
        kpiCard("TM ATENDIMENTO", tmAtMin + "m " + tmAtSec + "s", "Duracao media", "", "") +
        kpiCard("TAXA AGENDAMENTO", d.taxa_agendamento + "%", "Eficiencia", "up", "+3%") +
        '</div>';
}

function renderQualificacaoKpis(d, sv) {
    const atendPct = pct(d.atendidas, d.total_chamadas);
    const mqlPct = pct(d.mql, d.atendidas);
    const sqlPct = pct(d.sql, d.atendidas);
    const tmQMin = Math.floor(d.tempo_qualificacao / 60);
    const tmQSec = d.tempo_qualificacao % 60;
    return '<div class="cards-grid">' +
        kpiCard("RECEBIDAS", sv(d.total_chamadas), "Total de chamadas", "up", "+16%") +
        kpiCard("ATENDIDAS", sv(d.atendidas), atendPct + "% atendimento", "up", "+5%") +
        kpiCard("MQL", sv(d.mql), mqlPct + "% marketing qualified", "up", "+10%") +
        kpiCard("SQL", sv(d.sql), sqlPct + "% sales qualified", "up", "+8%") +
        '</div><div class="cards-grid">' +
        kpiCard("ENCAMINHADAS", sv(d.encaminhadas), "Enviadas para vendas", "up", "+12%") +
        kpiCard("DESQUALIFICADAS", sv(d.desqualificadas), pct(d.desqualificadas, d.atendidas) + "% do total", "", "") +
        kpiCard("TAXA QUALIFICACAO", d.taxa_qualificacao + "%", "SQL / Total", "up", "+2%") +
        kpiCard("TM QUALIFICACAO", tmQMin + "m " + tmQSec + "s", "Tempo medio", "", "") +
        '</div>';
}

function renderInboundTrendChart(d, template, tplConfig) {
    let trendBars = '';
    let trendData = [];
    let legendItems = [];

    if (template === 'sac_suporte') {
        for (let i = 6; i >= 0; i--) {
            const dt = new Date(); dt.setDate(dt.getDate() - i);
            const label = dt.getDate() + '/' + (dt.getMonth() + 1);
            const rec = 25 + Math.floor(Math.random() * 20);
            const ate = Math.floor(rec * 0.85);
            const res = Math.floor(ate * 0.78);
            trendData.push({ label, values: [rec, ate, res] });
        }
        legendItems = [
            { label: "Recebidas", color: "#a78bfa", opacity: "0.5" },
            { label: "Atendidas", color: "#818cf8", opacity: "0.7" },
            { label: "Resolvidas", color: "#6366f1", opacity: "1" }
        ];
    } else if (template === 'vendas_inbound') {
        (d.trends || []).forEach(t => {
            const dt = t.date.split('-');
            trendData.push({ label: dt[2] + '/' + dt[1], values: [t.recebidas, t.atendidas, t.vendas] });
        });
        legendItems = [
            { label: "Recebidas", color: "#a78bfa", opacity: "0.5" },
            { label: "Atendidas", color: "#818cf8", opacity: "0.7" },
            { label: "Vendas", color: "#10b981", opacity: "1" }
        ];
    } else if (template === 'agendamento') {
        (d.trends || []).forEach(t => {
            const dt = t.date.split('-');
            trendData.push({ label: dt[2] + '/' + dt[1], values: [t.recebidas, t.atendidas, t.agendadas] });
        });
        legendItems = [
            { label: "Recebidas", color: "#a78bfa", opacity: "0.5" },
            { label: "Atendidas", color: "#818cf8", opacity: "0.7" },
            { label: "Agendadas", color: "#8b5cf6", opacity: "1" }
        ];
    } else if (template === 'qualificacao') {
        (d.trends || []).forEach(t => {
            const dt = t.date.split('-');
            trendData.push({ label: dt[2] + '/' + dt[1], values: [t.recebidas, t.atendidas, t.sql] });
        });
        legendItems = [
            { label: "Recebidas", color: "#a78bfa", opacity: "0.5" },
            { label: "Atendidas", color: "#818cf8", opacity: "0.7" },
            { label: "SQL", color: "#f59e0b", opacity: "1" }
        ];
    }

    const maxTrend = Math.max(...trendData.map(t => Math.max(...t.values)));
    trendData.forEach(t => {
        const bars = t.values.map((v, i) => {
            const h = Math.round((v / maxTrend) * 150);
            return '<div style="width:8px;height:' + h + 'px;background:' + legendItems[i].color + ';border-radius:3px 3px 0 0;opacity:' + legendItems[i].opacity + '" title="' + legendItems[i].label + ': ' + v + '"></div>';
        }).join('');
        trendBars += '<div style="display:flex;flex-direction:column;align-items:center;gap:2px;flex:1"><div style="display:flex;align-items:flex-end;gap:2px;height:150px">' + bars + '</div><span style="font-size:10px;color:var(--text-muted)">' + t.label + '</span></div>';
    });

    const legendHTML = legendItems.map(l => '<span style="display:flex;align-items:center;gap:4px"><span style="width:8px;height:8px;border-radius:2px;background:' + l.color + ';opacity:' + l.opacity + '"></span>' + l.label + '</span>').join('');

    return '<div class="section"><div class="section-header"><span class="section-title">Tendencia de Atendimentos</span><div style="display:flex;gap:12px;font-size:11px">' + legendHTML + '</div></div><div style="display:flex;gap:4px;padding:10px 0">' + trendBars + '</div></div>';
}

function renderInboundCalls(d, template, tplConfig) {
    let callsHTML = '';
    const statusMap = {};
    tplConfig.call_statuses.forEach(s => { statusMap[s.id] = s; });

    d.chamadas_recentes.forEach(c => {
        const durMin = Math.floor(c.duracao / 60);
        const durSec = c.duracao % 60;
        const status = statusMap[c.resultado] || { label: c.resultado, icon: "\u2753", color: "#6b7280" };

        let extraInfo = '';
        if (c.valor) extraInfo += ' <span style="font-size:12px;font-weight:600;color:var(--green)">' + fmtBRL(c.valor) + '</span>';
        if (c.satisfacao) extraInfo += ' <span style="color:#fbbf24">' + '\u2605'.repeat(c.satisfacao) + '</span>';
        if (c.data_agendada) extraInfo += ' <span style="font-size:11px;color:var(--accent-light)">' + c.data_agendada + '</span>';
        if (c.bant) {
            const bantCount = Object.values(c.bant).filter(v => v).length;
            extraInfo += ' <span style="font-size:11px;padding:2px 6px;border-radius:4px;background:rgba(245,158,11,0.15);color:#f59e0b">BANT ' + bantCount + '/4</span>';
        }

        callsHTML += '<div class="conversation-item"><div class="conversation-avatar" style="background:' + status.color + '22;color:' + status.color + '">' + status.icon + '</div>' +
            '<div class="conversation-info"><div class="conversation-name">' + c.nome + '</div><div class="conversation-msg">' + c.motivo + ' &middot; ' + c.tel + '</div></div>' +
            '<div class="conversation-meta"><div class="conversation-time">' + c.hora + '</div>' +
            '<div style="display:flex;align-items:center;gap:6px;margin-top:4px;flex-wrap:wrap"><span style="font-size:12px;color:var(--text-muted)">' + durMin + 'm ' + durSec + 's</span>' +
            '<span class="status-badge" style="background:' + status.color + '22;color:' + status.color + '">' + status.icon + ' ' + status.label + '</span>' + extraInfo + '</div></div></div>';
    });

    return '<div class="section"><div class="section-header"><span class="section-title">Ultimas Chamadas Recebidas</span><span class="section-action">Ver todas</span></div>' + callsHTML + '</div>';
}

function changeInboundTemplate(templateId) {
    if (INBOUND_TEMPLATES[templateId]) {
        DASHBOARD_CONFIG.modules.voice_inbound.config.template = templateId;
        localStorage.setItem('inbound_template', templateId);
        renderPage();
    }
}

// --- ONBOARDING PAGE ---
function renderOnboarding() {
    const isSuperAdmin = userData.role === "super_admin";
    const ob = MOCK_ONBOARDING;
    const profile = ONBOARDING_PROFILES[ob.profile];
    const healthColors = { green: "#22c55e", yellow: "#f59e0b", red: "#ef4444" };
    const healthLabels = { green: "Saudavel", yellow: "Atencao", red: "Critico" };
    const healthIcons = { green: "check_circle", yellow: "warning", red: "error" };

    // Progress bar header
    const progressBar = '<div class="section" style="padding:28px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><div><span style="font-size:20px;font-weight:700">' + ob.client_name + '</span></div><div style="display:flex;align-items:center;gap:8px"><span style="font-size:13px;color:var(--text-muted)">Perfil:</span><span style="font-size:14px;font-weight:600;color:' + profile.color + '">' + profile.medal + ' ' + profile.name + '</span></div></div>' +
        '<div style="background:rgba(255,255,255,0.05);border-radius:8px;height:24px;overflow:hidden;margin-bottom:16px"><div style="height:100%;border-radius:8px;background:linear-gradient(90deg,' + healthColors[ob.health] + ',' + healthColors[ob.health] + 'cc);width:' + ob.progress + '%;transition:width 1s ease;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:white">' + ob.progress.toFixed(1) + '%</div></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px;font-size:13px">' +
        '<div><span style="color:var(--text-muted)">Inicio:</span> <strong>' + formatDateBR(ob.start_date) + '</strong></div>' +
        '<div><span style="color:var(--text-muted)">ETA Original:</span> <strong>' + formatDateBR(ob.original_eta) + '</strong></div>' +
        '<div><span style="color:var(--text-muted)">Atraso:</span> <strong style="color:' + (ob.delay_days > 0 ? 'var(--yellow)' : 'var(--green)') + '">+' + ob.delay_days + ' dias</strong></div>' +
        '<div><span style="color:var(--text-muted)">ETA Atual:</span> <strong style="color:' + healthColors[ob.health] + '">' + formatDateBR(ob.current_eta) + '</strong></div>' +
        '</div></div>';

    // KPIs
    const daysRemaining = Math.max(0, Math.ceil((new Date(ob.current_eta) - new Date()) / (1000 * 60 * 60 * 24)));
    const kpis = '<div class="cards-grid">' +
        '<div class="card"><div class="card-label">HEALTH</div><div class="card-value" style="display:flex;align-items:center;gap:8px"><span class="material-icons-round" style="color:' + healthColors[ob.health] + '">' + healthIcons[ob.health] + '</span><span style="color:' + healthColors[ob.health] + '">' + healthLabels[ob.health] + '</span></div></div>' +
        kpiCard("PROGRESSO", ob.completed_phases + "/" + ob.total_phases, "fases concluidas", "", "") +
        kpiCard("ATRASO", "+" + ob.delay_days + " dias", ob.delay_days > 0 ? "acumulado" : "sem atrasos", ob.delay_days > 0 ? "down" : "", ob.delay_days > 0 ? "atraso" : "") +
        kpiCard("RESTANTE", daysRemaining, "dias uteis", "", "") +
        '</div>';

    // Blocker alert
    let blockerHTML = '';
    if (ob.blocker) {
        const blockedPhase = ob.phases.find(p => p.status === 'blocked');
        const phaseDef = blockedPhase ? ONBOARDING_PHASES_DEF.find(pd => pd.id === blockedPhase.id) : null;
        blockerHTML = '<div class="section" style="border-color:rgba(239,68,68,0.3);background:rgba(239,68,68,0.05)">' +
            '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><span class="material-icons-round" style="color:var(--red)">warning</span><span style="font-weight:600;color:var(--red)">IMPEDIMENTO ATIVO</span></div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:14px;color:var(--text-primary);margin-bottom:4px">' + ob.blocker + '</div>' +
            (phaseDef ? '<div style="font-size:12px;color:var(--text-muted)">Fase: ' + phaseDef.phase + '. ' + phaseDef.name + ' | Responsavel: ' + phaseDef.owner.charAt(0).toUpperCase() + phaseDef.owner.slice(1) + '</div>' : '') +
            '</div><button class="btn btn-outline btn-sm" onclick="showModal(\'Lembrete Enviado\',\'<div style=padding:20px><span class=material-icons-round style=font-size:48px;color:var(--green)>check_circle</span><p style=margin-top:12px;color:var(--text-secondary)>Lembrete enviado ao cliente por email e WhatsApp.</p><button class=btn.btn-primary style=margin-top:16px onclick=closeModalDirect()>OK</button></div>\')"><span class="material-icons-round" style="font-size:14px;vertical-align:middle">send</span> Enviar Lembrete</button></div></div>';
    }

    // Phase timeline table
    let phasesHTML = '';
    ob.phases.forEach(p => {
        const def = ONBOARDING_PHASES_DEF.find(pd => pd.id === p.id);
        if (!def) return;
        const statusIcons = { completed: '<span style="color:var(--green)">\u2705</span>', in_progress: '<span style="color:var(--accent)">\ud83d\udd04</span>', blocked: '<span style="color:var(--red)">\ud83d\udd34</span>', pending: '<span style="color:var(--text-muted)">\u23f3</span>' };
        const statusLabels = { completed: 'Concluido', in_progress: 'Em andamento', blocked: 'Bloqueado', pending: 'Pendente' };
        const ownerLabels = { cliente: 'Cliente', mindflow: 'Mindflow', ambos: 'Ambos' };
        let statusText = statusLabels[p.status] || p.status;
        if (p.status === 'completed' && p.delay > 0) statusText += ' <span style="color:var(--yellow)">(+' + p.delay + 'd)</span>';
        if (p.status === 'in_progress') statusText += ' <span style="color:var(--accent)">' + p.progress + '%</span>';
        if (p.status === 'blocked' && p.blocker) statusText = '<span style="color:var(--red)">' + statusText + '</span>';

        // Progress mini bar for in_progress
        let progressMini = '';
        if (p.status === 'in_progress') {
            progressMini = '<div style="height:4px;background:rgba(255,255,255,0.05);border-radius:2px;margin-top:4px;width:80px"><div style="height:100%;width:' + p.progress + '%;background:var(--accent);border-radius:2px"></div></div>';
        }

        phasesHTML += '<tr><td>' + (statusIcons[p.status] || '') + '</td><td><strong>' + def.phase + '. ' + def.name + '</strong><br><span style="color:var(--text-muted);font-size:11px">' + def.desc + '</span></td><td><span style="font-size:12px">' + ownerLabels[def.owner] + '</span></td><td>' + formatDateBR(p.p_start) + ' - ' + formatDateBR(p.p_end) + '</td><td>' + statusText + progressMini + '</td></tr>';
    });
    const phasesTable = '<div class="section"><div class="section-header"><span class="section-title">Cronograma de Fases</span></div>' +
        '<div style="overflow-x:auto"><table class="data-table"><thead><tr><th style="width:30px"></th><th>Fase</th><th>Resp.</th><th>Planejado</th><th>Status</th></tr></thead><tbody>' + phasesHTML + '</tbody></table></div></div>';

    // Gantt chart
    const ganttStart = new Date('2026-01-15');
    const ganttEnd = new Date('2026-02-16');
    const ganttDays = Math.ceil((ganttEnd - ganttStart) / (1000*60*60*24));
    let ganttHTML = '';
    ob.phases.forEach(p => {
        const def = ONBOARDING_PHASES_DEF.find(pd => pd.id === p.id);
        if (!def) return;
        const start = new Date(p.a_start || p.p_start);
        const end = p.a_end ? new Date(p.a_end) : (p.status === 'in_progress' ? new Date() : new Date(p.p_end));
        const leftPct = Math.max(0, ((start - ganttStart) / (ganttEnd - ganttStart)) * 100);
        const widthPct = Math.max(2, ((end - start) / (ganttEnd - ganttStart)) * 100);
        const barColors = { completed: 'var(--green)', in_progress: 'var(--accent)', blocked: 'var(--red)', pending: 'rgba(255,255,255,0.1)' };
        const opacity = p.status === 'pending' ? '0.4' : '1';
        ganttHTML += '<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><span style="width:90px;font-size:11px;color:var(--text-muted);text-align:right;flex-shrink:0">' + def.phase + '. ' + def.name + '</span><div style="flex:1;height:20px;position:relative;background:rgba(255,255,255,0.02);border-radius:4px"><div style="position:absolute;left:' + leftPct + '%;width:' + widthPct + '%;height:100%;background:' + barColors[p.status] + ';border-radius:4px;opacity:' + opacity + '"></div></div></div>';
    });
    // Gantt date labels
    const ganttLabelDates = ['Jan 15', 'Jan 22', 'Jan 29', 'Fev 05', 'Fev 12'];
    const ganttLabels = '<div style="display:flex;margin-left:100px;justify-content:space-between;font-size:10px;color:var(--text-muted);margin-top:8px">' + ganttLabelDates.map(d => '<span>' + d + '</span>').join('') + '</div>';
    // ETA marker
    const etaLeftPct = Math.max(0, ((new Date(ob.current_eta) - ganttStart) / (ganttEnd - ganttStart)) * 100);
    const etaMarker = '<div style="position:relative;margin-left:100px;height:0"><div style="position:absolute;left:' + etaLeftPct + '%;top:-' + (ob.phases.length * 26 + 10) + 'px;height:' + (ob.phases.length * 26 + 10) + 'px;width:2px;background:var(--yellow);opacity:0.5"></div><div style="position:absolute;left:calc(' + etaLeftPct + '% - 30px);top:4px;font-size:10px;color:var(--yellow);white-space:nowrap">ETA Atual \u2191</div></div>';

    const gantt = '<div class="section"><div class="section-header"><span class="section-title">Linha do Tempo</span><div style="display:flex;gap:12px;font-size:11px"><span style="display:flex;align-items:center;gap:4px"><span style="width:8px;height:8px;border-radius:2px;background:var(--green)"></span>Concluido</span><span style="display:flex;align-items:center;gap:4px"><span style="width:8px;height:8px;border-radius:2px;background:var(--accent)"></span>Em andamento</span><span style="display:flex;align-items:center;gap:4px"><span style="width:8px;height:8px;border-radius:2px;background:var(--red)"></span>Bloqueado</span><span style="display:flex;align-items:center;gap:4px"><span style="width:8px;height:8px;border-radius:2px;background:rgba(255,255,255,0.1)"></span>Pendente</span></div></div><div style="padding:10px 0">' + ganttHTML + ganttLabels + etaMarker + '</div></div>';

    // Project list for super_admin
    let projectListHTML = '';
    if (isSuperAdmin) {
        let listItems = '';
        MOCK_ONBOARDING_LIST.forEach(proj => {
            const pr = ONBOARDING_PROFILES[proj.profile];
            const hc = healthColors[proj.health];
            const hl = healthLabels[proj.health];
            const delayText = proj.delay_days > 0 ? ' (+' + proj.delay_days + 'd)' : ' (no prazo)';
            listItems += '<div class="dashboard-list-item" style="flex-direction:column;align-items:stretch;gap:8px">' +
                '<div style="display:flex;justify-content:space-between;align-items:center"><div style="display:flex;align-items:center;gap:10px"><span style="width:10px;height:10px;border-radius:50%;background:' + hc + '"></span><span style="font-size:15px;font-weight:600">' + proj.client_name + '</span></div><div style="display:flex;gap:16px;align-items:center"><span style="font-size:12px;color:' + pr.color + '">' + pr.medal + ' ' + pr.name + '</span><span style="font-size:13px;font-weight:600">' + proj.progress + '%</span><span style="font-size:12px;color:var(--text-muted)">ETA: ' + formatDateBR(proj.current_eta) + delayText + '</span></div></div>' +
                (proj.blocker ? '<div style="font-size:12px;color:var(--text-muted);padding-left:20px"><span style="color:' + hc + '">\u26a0\ufe0f</span> ' + proj.blocker + '</div>' : '<div style="font-size:12px;color:var(--text-muted);padding-left:20px"><span style="color:var(--green)">\u2705</span> Progresso normal</div>') +
                '</div>';
        });
        projectListHTML = '<div class="section"><div class="section-header"><span class="section-title">Todos os Projetos</span></div>' +
            '<div class="cards-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:16px">' +
            miniCard("Ativos", "3") + miniCard("Concluidos", "12") + miniCard("Atrasados", "1") +
            '</div>' + listItems + '</div>';
    }

    return '<div class="page active"><div class="page-title"><span class="material-icons-round" style="color:#f97316">rocket_launch</span> Onboarding <span class="page-subtitle">Acompanhamento de Implantacao</span></div>' +
        progressBar + kpis + blockerHTML + phasesTable + gantt + projectListHTML + '</div>';
}

// --- CLIENTS PAGE ---
function renderClients() {
    const statusOpts = [
        { value: "all", label: "Todos" }, { value: "scheduled", label: "Agendado" },
        { value: "conducted", label: "Realizado" }, { value: "connected", label: "Conectado" },
        { value: "attempted", label: "Tentativa" }, { value: "not_connected", label: "Nao Conectou" }
    ];
    const channelOpts = [
        { value: "all", label: "Todos Canais" }, { value: "voice", label: "Voz" },
        { value: "whatsapp", label: "WhatsApp" }, { value: "meta_ads", label: "Meta Ads" }
    ];

    let statusFilters = statusOpts.map(o => '<button class="filter-chip' + (clientFilter.status === o.value ? ' active' : '') + '" onclick="setClientFilter(\'status\',\'' + o.value + '\')">' + o.label + '</button>').join('');
    let channelFilters = channelOpts.map(o => '<button class="filter-chip' + (clientFilter.channel === o.value ? ' active' : '') + '" onclick="setClientFilter(\'channel\',\'' + o.value + '\')">' + o.label + '</button>').join('');

    let filtered = MOCK_LEADS.filter(l => {
        if (clientFilter.status !== "all" && l.status !== clientFilter.status) return false;
        if (clientFilter.channel !== "all" && l.channel !== clientFilter.channel) return false;
        if (clientFilter.search && !l.name.toLowerCase().includes(clientFilter.search.toLowerCase()) && !l.company.toLowerCase().includes(clientFilter.search.toLowerCase())) return false;
        return true;
    });

    let tableRows = '';
    filtered.slice(0, 20).forEach(l => {
        const statusLabels = { scheduled: "Agendado", conducted: "Realizado", connected: "Conectado", attempted: "Tentativa", not_connected: "Nao Conectou" };
        const channelLabels = { voice: "Voz", whatsapp: "WhatsApp", meta_ads: "Meta Ads" };
        tableRows += '<tr><td><strong>' + l.name + '</strong><br><span style="color:var(--text-muted)">' + l.company + '</span></td><td>' + l.email + '</td><td><span class="channel-badge channel-' + l.channel + '">' + (channelLabels[l.channel] || l.channel) + '</span></td><td><span class="status-badge status-' + l.status + '">' + (statusLabels[l.status] || l.status) + '</span></td><td>' + l.last_contact + '</td><td>' + l.attempts + '</td></tr>';
    });

    return '<div class="page active"><div class="page-title">Clientes <span class="page-subtitle">' + filtered.length + ' registros</span></div>' +
        '<div class="filter-bar"><input class="search-input" placeholder="Buscar por nome ou empresa..." value="' + clientFilter.search + '" oninput="setClientFilter(\'search\', this.value)">' + statusFilters + '</div>' +
        '<div class="filter-bar" style="margin-top:-12px">' + channelFilters + '</div>' +
        '<div class="section" style="padding:0;overflow-x:auto"><table class="data-table"><thead><tr><th>Nome</th><th>Email</th><th>Canal</th><th>Status</th><th>Ultimo Contato</th><th>Tentativas</th></tr></thead><tbody>' + tableRows + '</tbody></table></div></div>';
}

function setClientFilter(key, value) {
    clientFilter[key] = value;
    renderPage();
}

// --- SETTINGS PAGE ---
function renderSettings() {
    const integrations = DASHBOARD_CONFIG.integrations;
    const isAdmin = userData.role === "admin" || userData.role === "super_admin";

    const intList = [
        { key: "meta_ads", icon: "\ud83d\udcca", name: "Meta Ads", provider: "Meta" },
        { key: "google_ads", icon: "\ud83d\udd0d", name: "Google Ads", provider: "Google" },
        { key: "retell", icon: "\ud83d\udcde", name: "Retell AI (Voz)", provider: "Retell" },
        { key: "whatsapp", icon: "\ud83d\udcac", name: "WhatsApp (Z-API)", provider: "Z-API" },
        { key: "google_calendar", icon: "\ud83d\udcc5", name: "Google Calendar", provider: "Google" }
    ];

    let intHTML = '';
    intList.forEach(item => {
        const int = integrations[item.key];
        const connected = int && int.connected;
        intHTML += '<div class="integration-card"><div class="integration-header"><div class="integration-info"><span class="integration-icon">' + item.icon + '</span><div><div class="integration-name">' + item.name + '</div>' +
            (connected ? '<div class="integration-detail">Conta: ' + int.account_name + '</div>' : '<div class="integration-detail">Conecte sua conta para visualizar dados</div>') +
            '</div></div><div class="integration-status ' + (connected ? 'connected' : 'disconnected') + '"><span class="material-icons-round" style="font-size:16px">' + (connected ? 'check_circle' : 'radio_button_unchecked') + '</span>' + (connected ? 'Conectado' : 'Nao conectado') + '</div></div>' +
            '<div class="integration-body">' +
            (connected ?
                '<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:12px;color:var(--text-muted)">Conectado em: ' + (int.connected_at || 'N/A') + '</span><button class="btn btn-danger btn-sm" onclick="disconnectIntegration(\'' + item.key + '\')">Desconectar</button></div>' :
                '<div style="text-align:center"><button class="btn btn-primary" onclick="simulateOAuth(\'' + item.provider + '\',\'' + item.key + '\')"><span class="material-icons-round" style="font-size:16px;vertical-align:middle">link</span> Conectar com ' + item.provider + '</button></div>'
            ) + '</div></div>';
    });

    // Personalization tab (admin only)
    let personHTML = '';
    if (isAdmin) {
        personHTML = '<div id="tab-personalization" class="tab-content"><div class="section"><div class="section-header"><span class="section-title">Personalizacao Visual</span></div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">' +
            '<div><label style="font-size:13px;color:var(--text-secondary);display:block;margin-bottom:8px">Nome do Dashboard</label><input class="search-input" style="width:100%;margin:0" value="' + DASHBOARD_CONFIG.name + '" onchange="DASHBOARD_CONFIG.name=this.value;document.getElementById(\'headerTitle\').textContent=this.value"></div>' +
            '<div><label style="font-size:13px;color:var(--text-secondary);display:block;margin-bottom:8px">Cor Principal</label><div style="display:flex;gap:8px;align-items:center"><input type="color" value="' + DASHBOARD_CONFIG.primary_color + '" style="width:40px;height:36px;border:none;background:none;cursor:pointer"><span style="font-size:13px;color:var(--text-muted)">' + DASHBOARD_CONFIG.primary_color + '</span></div></div>' +
            '</div></div></div>';
    }

    // Account tab
    const accountHTML = '<div id="tab-account" class="tab-content"><div class="section"><div class="section-header"><span class="section-title">Dados da Conta</span></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">' +
        '<div><label style="font-size:13px;color:var(--text-secondary);display:block;margin-bottom:8px">Nome</label><input class="search-input" style="width:100%;margin:0" value="' + userData.name + '" readonly></div>' +
        '<div><label style="font-size:13px;color:var(--text-secondary);display:block;margin-bottom:8px">Email</label><input class="search-input" style="width:100%;margin:0" value="' + userData.email + '" readonly></div>' +
        '<div><label style="font-size:13px;color:var(--text-secondary);display:block;margin-bottom:8px">Funcao</label><input class="search-input" style="width:100%;margin:0" value="' + userData.role + '" readonly></div>' +
        '</div></div></div>';

    // Modules config tab (template selector for Voz Inbound)
    let modulesConfigHTML = '';
    if (isAdmin) {
        const currentTpl = getInboundTemplate();
        const tplCards = Object.entries(INBOUND_TEMPLATES).map(([key, tpl]) => {
            const isActive = key === currentTpl;
            return '<div onclick="changeInboundTemplate(\'' + key + '\');renderPage()" style="flex:1;min-width:180px;padding:16px;background:' + (isActive ? tpl.color + '15' : 'rgba(255,255,255,0.02)') + ';border:2px solid ' + (isActive ? tpl.color : 'var(--border)') + ';border-radius:14px;cursor:pointer;transition:all .2s;text-align:center">' +
                '<span class="material-icons-round" style="font-size:32px;color:' + tpl.color + ';display:block;margin-bottom:8px">' + tpl.icon + '</span>' +
                '<div style="font-size:14px;font-weight:600;margin-bottom:4px">' + tpl.name + '</div>' +
                '<div style="font-size:11px;color:var(--text-muted)">' + tpl.description + '</div>' +
                (isActive ? '<div style="margin-top:8px;font-size:11px;font-weight:600;color:' + tpl.color + '">ATIVO</div>' : '') +
                '</div>';
        }).join('');
        modulesConfigHTML = '<div id="tab-modules-config" class="tab-content"><div class="section"><div class="section-header"><span class="section-title">Voz Inbound - Tipo de Operacao</span></div>' +
            '<p style="font-size:13px;color:var(--text-secondary);margin-bottom:16px">Selecione o template que melhor se adapta ao tipo de operacao inbound do cliente.</p>' +
            '<div style="display:flex;gap:12px;flex-wrap:wrap">' + tplCards + '</div></div></div>';
    }

    let tabBtns = '<div class="tabs"><button class="tab-btn active" onclick="switchSettingsTab(\'integrations\')">Integracoes</button>';
    if (isAdmin) tabBtns += '<button class="tab-btn" onclick="switchSettingsTab(\'modules-config\')">Modulos</button>';
    if (isAdmin) tabBtns += '<button class="tab-btn" onclick="switchSettingsTab(\'personalization\')">Personalizacao</button>';
    tabBtns += '<button class="tab-btn" onclick="switchSettingsTab(\'account\')">Conta</button></div>';

    return '<div class="page active"><div class="page-title"><span class="material-icons-round">settings</span> Configuracoes</div>' +
        tabBtns +
        '<div id="tab-integrations" class="tab-content active">' + intHTML + '</div>' +
        modulesConfigHTML + personHTML + accountHTML + '</div>';
}

// --- ADMIN PAGE ---
function renderAdmin() {
    if (userData.role !== "admin" && userData.role !== "super_admin") {
        return '<div class="page active"><div class="empty-state"><span class="material-icons-round">lock</span><p>Acesso restrito a administradores</p></div></div>';
    }

    const isSuperAdmin = userData.role === "super_admin";

    // Users
    const mockUsers = [
        { name: "Renato Paranhos", email: "renato@techsales.com.br", role: "admin" },
        { name: "Julia Mendes", email: "julia@techsales.com.br", role: "editor" },
        { name: "Marco Souza", email: "marco@techsales.com.br", role: "viewer" },
        { name: "Carla Dias", email: "carla@techsales.com.br", role: "viewer" }
    ];
    let usersHTML = '';
    mockUsers.forEach(u => {
        const roleColors = { admin: "var(--accent)", editor: "var(--yellow)", viewer: "var(--text-muted)" };
        usersHTML += '<div class="user-row"><div class="user-row-avatar">' + getInitials(u.name) + '</div><div class="user-row-info"><div class="user-row-name">' + u.name + '</div><div class="user-row-email">' + u.email + '</div></div><span class="user-row-role" style="background:' + roleColors[u.role] + '22;color:' + roleColors[u.role] + '">' + u.role + '</span></div>';
    });

    // Modules
    let modulesHTML = '';
    Object.entries(MODULE_INFO).forEach(([slug, info]) => {
        const enabled = DASHBOARD_CONFIG.modules[slug]?.enabled;
        const toggleClass = enabled ? ' active' : '';
        if (isSuperAdmin) {
            modulesHTML += '<div class="module-admin-card"><div class="module-admin-info"><span class="module-admin-icon">' + info.emoji + '</span><div><div class="module-admin-name">' + info.label + '</div><div class="module-admin-desc">' + info.desc + '</div><div class="module-admin-req">Requer: ' + info.req + '</div></div></div><div class="toggle' + toggleClass + '" onclick="toggleModule(\'' + slug + '\', this)"></div></div>';
        } else {
            modulesHTML += '<div class="module-admin-card"><div class="module-admin-info"><span class="module-admin-icon">' + info.emoji + '</span><div><div class="module-admin-name">' + info.label + '</div><div class="module-admin-desc">' + info.desc + '</div><div class="module-admin-req">Requer: ' + info.req + '</div></div></div>' +
                (enabled ? '<span class="status-badge status-conducted">Ativo</span>' : '<button class="request-btn" onclick="requestModule(\'' + slug + '\')">Solicitar Ativacao</button>') +
                '</div>';
        }
    });

    // Dashboards (super_admin only)
    let dashHTML = '';
    if (isSuperAdmin) {
        ALL_DASHBOARDS.forEach(db => {
            dashHTML += '<div class="dashboard-list-item"><div><div class="dashboard-list-name">' + db.name + '</div><div class="dashboard-list-slug">/' + db.slug + '</div></div><div class="dashboard-list-modules">' + db.modules_count + ' modulos ativos</div></div>';
        });
    }

    let tabBtns = '<div class="tabs"><button class="tab-btn active" onclick="switchAdminTab(\'users\')">Usuarios</button><button class="tab-btn" onclick="switchAdminTab(\'modules\')">Modulos</button>';
    if (isSuperAdmin) tabBtns += '<button class="tab-btn" onclick="switchAdminTab(\'dashboards\')">Dashboards</button>';
    tabBtns += '</div>';

    return '<div class="page active"><div class="page-title"><span class="material-icons-round">admin_panel_settings</span> Administracao</div>' +
        tabBtns +
        '<div id="tab-users" class="tab-content active"><div class="section"><div class="section-header"><span class="section-title">Usuarios do Dashboard</span><button class="btn btn-primary btn-sm" onclick="showModal(\'Convidar Usuario\',\'<p style=padding:20px;color:var(--text-secondary)>Funcionalidade disponivel em breve</p>\')">+ Convidar</button></div>' + usersHTML + '</div></div>' +
        '<div id="tab-modules" class="tab-content"><div class="section"><div class="section-header"><span class="section-title">Modulos Disponiveis</span></div>' + modulesHTML + '</div></div>' +
        (isSuperAdmin ? '<div id="tab-dashboards" class="tab-content"><div class="section"><div class="section-header"><span class="section-title">Todos os Dashboards</span><button class="btn btn-primary btn-sm" onclick="showNewDashboardModal()">+ Novo Dashboard</button></div>' + dashHTML + '</div></div>' : '') +
        '</div>';
}

// --- HELPER RENDERERS ---
function kpiCard(label, value, sub, trend, trendVal) {
    let trendHTML = trend ? '<div class="card-trend ' + trend + '"><span class="material-icons-round" style="font-size:14px">' + (trend === 'up' ? 'trending_up' : 'trending_down') + '</span>' + trendVal + '</div>' : '';
    return '<div class="card"><div class="card-label">' + label + '</div><div class="card-value">' + value + '</div><div class="card-sub">' + sub + '</div>' + trendHTML + '</div>';
}

function miniCard(label, value) {
    return '<div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:12px;padding:16px;text-align:center"><div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px">' + label + '</div><div style="font-size:18px;font-weight:700">' + value + '</div></div>';
}

function funnelItem(label, value, total, color) {
    const width = total > 0 ? Math.max(2, (value / total) * 100) : 0;
    return '<div class="funnel-item"><span class="funnel-label">' + label + '</span><div class="funnel-bar-container"><div class="funnel-bar" data-width="' + width + '%" style="width:0;background:' + color + '"></div></div><span class="funnel-value">' + value + ' (' + pct(value, total) + '%)</span></div>';
}

function formatDateBR(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    return parts[2] + '/' + parts[1];
}

// --- INTERACTIONS ---
function changePeriod(days) {
    currentPeriod = days;
    document.querySelectorAll('.period-btn').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.days) === days);
    });
    renderPage();
}

function toggleUserMenu() {
    const dd = document.getElementById('userDropdown');
    dd.classList.toggle('show');
}

document.addEventListener('click', function(e) {
    if (!e.target.closest('.user-menu')) {
        const dd = document.getElementById('userDropdown');
        if (dd) dd.classList.remove('show');
    }
});

function logout() {
    localStorage.removeItem('mindflow_token');
    localStorage.removeItem('mindflow_user');
    window.location.href = 'login.html';
}

// --- TABS ---
function switchSettingsTab(tab) {
    document.querySelectorAll('#mainContent .tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('#mainContent .tab-btn').forEach(b => b.classList.remove('active'));
    const el = document.getElementById('tab-' + tab);
    if (el) el.classList.add('active');
    event.target.classList.add('active');
}

function switchAdminTab(tab) { switchSettingsTab(tab); }
function switchMarketingTab(tab) { /* Future: switch between Meta and Google */ }

// --- OAUTH SIMULATION ---
function simulateOAuth(provider, key) {
    showModal('Conectar com ' + provider,
        '<div style="padding:20px"><div class="spinner-lg"></div><p style="margin-top:16px;color:var(--text-secondary)">Redirecionando para ' + provider + '...</p></div>'
    );
    setTimeout(function() {
        if (DASHBOARD_CONFIG.integrations[key]) {
            DASHBOARD_CONFIG.integrations[key].connected = true;
            DASHBOARD_CONFIG.integrations[key].account_name = 'Conta ' + provider + ' conectada';
            DASHBOARD_CONFIG.integrations[key].connected_at = new Date().toISOString().split('T')[0];
            DASHBOARD_CONFIG.integrations[key].status = 'active';
        }
        showModal('Conectado!',
            '<div style="padding:20px"><span class="material-icons-round" style="font-size:52px;color:var(--green)">check_circle</span><p style="margin-top:16px;color:var(--text-secondary)">Conta conectada com sucesso!</p><button class="btn btn-primary" style="margin-top:16px" onclick="closeModalDirect();renderPage()">Fechar</button></div>'
        );
    }, 2000);
}

function disconnectIntegration(key) {
    if (DASHBOARD_CONFIG.integrations[key]) {
        DASHBOARD_CONFIG.integrations[key].connected = false;
        DASHBOARD_CONFIG.integrations[key].account_name = null;
        DASHBOARD_CONFIG.integrations[key].status = 'disconnected';
    }
    renderPage();
}

// --- MODULE TOGGLE ---
function toggleModule(slug, el) {
    if (userData.role !== 'super_admin') return;
    const mod = DASHBOARD_CONFIG.modules[slug];
    if (mod) {
        mod.enabled = !mod.enabled;
        el.classList.toggle('active');
        renderSidebar();
    }
}

function requestModule(slug) {
    showModal('Solicitar Ativacao',
        '<div style="padding:20px"><span class="material-icons-round" style="font-size:42px;color:var(--accent)">mail</span><p style="margin-top:12px;color:var(--text-secondary)">Solicitacao enviada para o administrador Mindflow.<br>Voce sera notificado quando o modulo for ativado.</p><button class="btn btn-primary" style="margin-top:16px" onclick="closeModalDirect()">OK</button></div>'
    );
}

// --- NEW DASHBOARD MODAL ---
// --- CREATE DASHBOARD WIZARD ---
var wizardState = {
    step: 1,
    name: '', slug: '', segment: '', contact_email: '', contact_phone: '',
    logo_url: '', primary_color: '#6366f1',
    modules: { voice_outbound: true, voice_inbound: true, whatsapp: true, meta_ads: false, google_ads: false, crm: false, calendar: false, onboarding: true },
    inbound_template: 'sac_suporte',
    onboarding_profile: 'prata',
    start_date: new Date().toISOString().split('T')[0],
    extra_users: []
};

function showNewDashboardModal() {
    wizardState = {
        step: 1,
        name: '', slug: '', segment: '', contact_email: '', contact_phone: '',
        logo_url: '', primary_color: '#6366f1',
        modules: { voice_outbound: true, voice_inbound: true, whatsapp: true, meta_ads: false, google_ads: false, crm: false, calendar: false, onboarding: true },
        inbound_template: 'sac_suporte',
        onboarding_profile: 'prata',
        start_date: new Date().toISOString().split('T')[0],
        extra_users: []
    };
    renderWizard();
}

function renderWizard() {
    var s = wizardState;
    var overlay = document.getElementById('modalOverlay');
    var content = document.getElementById('modalContent');
    // Widen modal for wizard
    content.style.maxWidth = '720px';
    content.style.padding = '0';
    content.style.overflow = 'hidden';

    var stepNames = ['Dados', 'Modulos', 'Configuracoes', 'Revisao'];
    // Header with steps
    var stepsHTML = '<div style="display:flex;align-items:center;justify-content:center;gap:4px;margin-top:20px">';
    stepNames.forEach(function(name, i) {
        var num = i + 1;
        var isActive = num === s.step;
        var isDone = num < s.step;
        var bg = isActive ? 'var(--accent)' : isDone ? 'var(--green)' : 'rgba(255,255,255,0.08)';
        var clr = (isActive || isDone) ? '#fff' : 'var(--text-muted)';
        stepsHTML += '<div style="display:flex;align-items:center;gap:6px;padding:6px 14px;border-radius:8px;background:' + bg + ';color:' + clr + ';font-size:12px;font-weight:' + (isActive ? '700' : '500') + '">' +
            '<span style="width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,0.15);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700">' + (isDone ? '\u2713' : num) + '</span>' + name + '</div>';
        if (i < 3) stepsHTML += '<div style="width:20px;height:2px;background:' + (isDone ? 'var(--green)' : 'rgba(255,255,255,0.08)') + '"></div>';
    });
    stepsHTML += '</div>';

    var header = '<div style="padding:24px 24px 20px;border-bottom:1px solid var(--border)">' +
        '<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:18px;font-weight:700">Criar Novo Dashboard</span><button onclick="closeWizard()" style="background:none;border:none;color:var(--text-muted);font-size:22px;cursor:pointer;padding:4px">\u2715</button></div>' +
        stepsHTML + '</div>';

    // Body
    var body = '';
    if (s.step === 1) body = wizardStep1();
    else if (s.step === 2) body = wizardStep2();
    else if (s.step === 3) body = wizardStep3();
    else if (s.step === 4) body = wizardStep4();

    // Footer
    var footer = '<div style="padding:16px 24px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">';
    footer += '<button onclick="closeWizard()" class="btn btn-outline btn-sm">Cancelar</button>';
    footer += '<div style="display:flex;gap:8px">';
    if (s.step > 1) footer += '<button onclick="wizardBack()" class="btn btn-outline btn-sm"><span class="material-icons-round" style="font-size:14px;vertical-align:middle">arrow_back</span> Voltar</button>';
    if (s.step < 4) footer += '<button onclick="wizardNext()" class="btn btn-primary btn-sm">Proximo <span class="material-icons-round" style="font-size:14px;vertical-align:middle">arrow_forward</span></button>';
    if (s.step === 4) footer += '<button onclick="wizardCreate()" class="btn btn-primary btn-sm" style="background:var(--green)"><span class="material-icons-round" style="font-size:14px;vertical-align:middle">check</span> Criar Dashboard</button>';
    footer += '</div></div>';

    content.innerHTML = header + '<div style="padding:24px;max-height:55vh;overflow-y:auto">' + body + '</div>' + footer;
    overlay.classList.add('show');
}

function closeWizard() {
    var content = document.getElementById('modalContent');
    content.style.maxWidth = '';
    content.style.padding = '';
    content.style.overflow = '';
    closeModalDirect();
}

function wizardSaveFields() {
    var s = wizardState;
    if (s.step === 1) {
        var el;
        el = document.getElementById('wz-name'); if (el) s.name = el.value;
        el = document.getElementById('wz-slug'); if (el) s.slug = el.value;
        el = document.getElementById('wz-segment'); if (el) s.segment = el.value;
        el = document.getElementById('wz-email'); if (el) s.contact_email = el.value;
        el = document.getElementById('wz-phone'); if (el) s.contact_phone = el.value;
        el = document.getElementById('wz-logo'); if (el) s.logo_url = el.value;
        el = document.getElementById('wz-color'); if (el) s.primary_color = el.value;
    } else if (s.step === 3) {
        el = document.getElementById('wz-start-date'); if (el) s.start_date = el.value;
    }
}

function wizardNext() {
    wizardSaveFields();
    var s = wizardState;
    // Validate step 1
    if (s.step === 1) {
        if (!s.name.trim()) { wizardError('Nome da empresa e obrigatorio'); return; }
        if (!s.contact_email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.contact_email)) { wizardError('Email valido e obrigatorio'); return; }
        if (!s.slug.trim()) s.slug = wizardSlug(s.name);
    }
    // Validate step 2
    if (s.step === 2) {
        var hasAny = Object.values(s.modules).some(function(v) { return v; });
        if (!hasAny) { wizardError('Selecione pelo menos um modulo'); return; }
    }
    if (s.step < 4) { s.step++; renderWizard(); }
}

function wizardBack() {
    wizardSaveFields();
    if (wizardState.step > 1) { wizardState.step--; renderWizard(); }
}

function wizardError(msg) {
    var el = document.getElementById('wz-error');
    if (el) { el.textContent = msg; el.style.display = 'block'; }
    else { alert(msg); }
}

function wizardSlug(name) {
    return name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function wizardCalcEndDate(startDate, profile) {
    var days = { bronze: 11, prata: 15, ouro: 20 };
    var d = new Date(startDate + 'T12:00:00');
    var biz = days[profile] || 15;
    while (biz > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) biz--; }
    return d.toISOString().split('T')[0];
}

// --- WIZARD STEP 1: Client Data ---
function wizardStep1() {
    var s = wizardState;
    var slugPreview = s.slug || (s.name ? wizardSlug(s.name) : 'minha-empresa');
    return '<div id="wz-error" style="display:none;background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);border-radius:8px;padding:10px 14px;margin-bottom:16px;color:var(--red);font-size:13px"></div>' +
        wzField('Nome da Empresa *', '<input id="wz-name" class="search-input" style="width:100%;margin:0" placeholder="Ex: TechSales Pro" value="' + escAttr(s.name) + '" oninput="document.getElementById(\'wz-slug\').value=wizardSlug(this.value);document.getElementById(\'wz-slug-preview\').textContent=\'dashboard.mindflow-ia.com/\'+wizardSlug(this.value)">') +
        wzField('Slug (URL) *', '<input id="wz-slug" class="search-input" style="width:100%;margin:0" placeholder="techsales-pro" value="' + escAttr(s.slug) + '"><div id="wz-slug-preview" style="font-size:11px;color:var(--text-muted);margin-top:4px">dashboard.mindflow-ia.com/' + (s.slug || slugPreview) + '</div>') +
        wzField('Segmento', '<select id="wz-segment" class="search-input" style="width:100%;margin:0;padding:10px 14px">' +
            wzOpt('', 'Selecione...', s.segment) + wzOpt('tecnologia', 'Tecnologia', s.segment) + wzOpt('imobiliario', 'Imobiliario', s.segment) +
            wzOpt('saude', 'Saude', s.segment) + wzOpt('educacao', 'Educacao', s.segment) + wzOpt('servicos', 'Servicos', s.segment) +
            wzOpt('ecommerce', 'E-commerce', s.segment) + wzOpt('financeiro', 'Financeiro', s.segment) + wzOpt('outro', 'Outro', s.segment) + '</select>') +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
        wzField('Responsavel (email) *', '<input id="wz-email" class="search-input" style="width:100%;margin:0" type="email" placeholder="contato@empresa.com.br" value="' + escAttr(s.contact_email) + '">') +
        wzField('Telefone', '<input id="wz-phone" class="search-input" style="width:100%;margin:0" placeholder="+55 11 99999-8888" value="' + escAttr(s.contact_phone) + '">') +
        '</div>' +
        '<div style="margin-top:16px;padding:16px;background:rgba(255,255,255,0.02);border:1px solid var(--border);border-radius:12px">' +
        '<div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:12px">Personalizacao (opcional)</div>' +
        '<div style="display:grid;grid-template-columns:1fr auto;gap:12px;align-items:end">' +
        wzField('Logo URL', '<input id="wz-logo" class="search-input" style="width:100%;margin:0" placeholder="https://..." value="' + escAttr(s.logo_url) + '">') +
        wzField('Cor primaria', '<div style="display:flex;align-items:center;gap:8px"><input id="wz-color" type="color" value="' + s.primary_color + '" style="width:40px;height:36px;border:none;background:none;cursor:pointer"><span style="font-size:12px;color:var(--text-muted)">' + s.primary_color + '</span></div>') +
        '</div></div>';
}

function wzField(label, inputHTML) {
    return '<div style="margin-bottom:14px"><label style="font-size:13px;color:var(--text-secondary);display:block;margin-bottom:6px">' + label + '</label>' + inputHTML + '</div>';
}
function wzOpt(val, label, current) {
    return '<option value="' + val + '"' + (current === val ? ' selected' : '') + '>' + label + '</option>';
}
function escAttr(s) { return (s || '').replace(/"/g, '&quot;'); }

// --- WIZARD STEP 2: Modules ---
function wizardStep2() {
    var s = wizardState;
    var tplEmojis = { sac_suporte: '\ud83c\udfa7', vendas_inbound: '\ud83d\udcb0', agendamento: '\ud83d\udcc5', qualificacao: '\ud83c\udfaf' };
    var obProfiles = { bronze: { medal: '\ud83e\udd49', name: 'Bronze', desc: 'WhatsApp apenas', days: 11 }, prata: { medal: '\ud83e\udd48', name: 'Prata', desc: 'WhatsApp + CRM', days: 15 }, ouro: { medal: '\ud83e\udd47', name: 'Ouro', desc: 'Omnichannel + Voz + CRM', days: 20 } };

    var html = '<div id="wz-error" style="display:none;background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);border-radius:8px;padding:10px 14px;margin-bottom:16px;color:var(--red);font-size:13px"></div>' +
        '<div style="font-size:13px;color:var(--text-muted);margin-bottom:16px">Selecione os modulos que estarao ativos para este cliente</div>';

    // Module cards
    var moduleKeys = ['voice_outbound', 'voice_inbound', 'whatsapp', 'meta_ads', 'google_ads', 'calendar', 'onboarding'];
    moduleKeys.forEach(function(slug) {
        var info = MODULE_INFO[slug];
        if (!info) return;
        var checked = s.modules[slug];
        var borderColor = checked ? info.color : 'var(--border)';
        var bgColor = checked ? info.color + '10' : 'transparent';

        html += '<div id="wz-mod-' + slug + '" onclick="wizardToggleModule(\'' + slug + '\')" style="padding:14px 18px;border:2px solid ' + borderColor + ';border-radius:12px;margin-bottom:10px;cursor:pointer;background:' + bgColor + ';transition:all .2s">' +
            '<div style="display:flex;align-items:center;gap:12px">' +
            '<div style="width:24px;height:24px;border-radius:6px;border:2px solid ' + (checked ? info.color : 'rgba(255,255,255,0.15)') + ';background:' + (checked ? info.color : 'transparent') + ';display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .2s">' + (checked ? '<span style="color:#fff;font-size:14px;font-weight:700">\u2713</span>' : '') + '</div>' +
            '<span style="font-size:20px">' + info.emoji + '</span>' +
            '<div style="flex:1"><div style="font-size:14px;font-weight:600;color:' + (checked ? '#fff' : 'var(--text-secondary)') + '">' + info.label + '</div>' +
            '<div style="font-size:12px;color:var(--text-muted);margin-top:2px">' + info.desc + '</div>' +
            '<div style="font-size:11px;color:var(--text-muted);margin-top:2px">Requer: ' + info.req + '</div></div></div>';

        // Inbound template sub-selector
        if (slug === 'voice_inbound' && checked) {
            html += '<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">' +
                '<div style="font-size:12px;color:var(--text-muted);margin-bottom:8px">Tipo de operacao:</div>' +
                '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
            Object.entries(INBOUND_TEMPLATES).forEach(function(entry) {
                var tKey = entry[0], tpl = entry[1];
                var isActive = s.inbound_template === tKey;
                var emoji = tplEmojis[tKey] || '';
                html += '<div onclick="event.stopPropagation();wizardSetInboundTpl(\'' + tKey + '\')" style="padding:8px 12px;border-radius:8px;border:1px solid ' + (isActive ? tpl.color : 'var(--border)') + ';background:' + (isActive ? tpl.color + '20' : 'transparent') + ';cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:6px">' +
                    '<span style="font-size:14px">' + emoji + '</span><span style="font-size:12px;color:' + (isActive ? tpl.color : 'var(--text-muted)') + ';font-weight:' + (isActive ? '600' : '400') + '">' + tpl.name + '</span></div>';
            });
            html += '</div></div>';
        }

        // Onboarding profile sub-selector
        if (slug === 'onboarding' && checked) {
            html += '<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">' +
                '<div style="font-size:12px;color:var(--text-muted);margin-bottom:8px">Perfil do projeto:</div>' +
                '<div style="display:flex;flex-direction:column;gap:6px">';
            Object.entries(obProfiles).forEach(function(entry) {
                var pKey = entry[0], prof = entry[1];
                var isActive = s.onboarding_profile === pKey;
                html += '<div onclick="event.stopPropagation();wizardSetObProfile(\'' + pKey + '\')" style="padding:8px 12px;border-radius:8px;border:1px solid ' + (isActive ? 'var(--accent)' : 'var(--border)') + ';background:' + (isActive ? 'rgba(99,102,241,0.1)' : 'transparent') + ';cursor:pointer;display:flex;align-items:center;gap:8px;transition:all .2s">' +
                    '<div style="width:16px;height:16px;border-radius:50%;border:2px solid ' + (isActive ? 'var(--accent)' : 'rgba(255,255,255,0.15)') + ';display:flex;align-items:center;justify-content:center">' + (isActive ? '<div style="width:8px;height:8px;border-radius:50%;background:var(--accent)"></div>' : '') + '</div>' +
                    '<span style="font-size:14px">' + prof.medal + '</span>' +
                    '<span style="font-size:13px;color:' + (isActive ? '#fff' : 'var(--text-muted)') + ';font-weight:' + (isActive ? '600' : '400') + '">' + prof.name + ' (' + prof.days + ' dias)</span>' +
                    '<span style="font-size:11px;color:var(--text-muted)">- ' + prof.desc + '</span></div>';
            });
            html += '</div></div>';
        }

        html += '</div>';
    });

    var count = Object.values(s.modules).filter(function(v) { return v; }).length;
    html += '<div style="font-size:13px;color:var(--text-muted);margin-top:8px">Modulos selecionados: <strong style="color:var(--accent-light)">' + count + '</strong></div>';
    return html;
}

function wizardToggleModule(slug) {
    wizardState.modules[slug] = !wizardState.modules[slug];
    renderWizard();
}
function wizardSetInboundTpl(key) {
    wizardState.inbound_template = key;
    renderWizard();
}
function wizardSetObProfile(key) {
    wizardState.onboarding_profile = key;
    renderWizard();
}

// --- WIZARD STEP 3: Configurations ---
function wizardStep3() {
    var s = wizardState;
    var html = '';

    // Required integrations
    var intReqs = [];
    if (s.modules.voice_outbound || s.modules.voice_inbound) intReqs.push({ icon: '\ud83d\udcde', name: 'Retell AI', modules: ['Voz Outbound', 'Voz Inbound'].filter(function(_, i) { return i === 0 ? s.modules.voice_outbound : s.modules.voice_inbound; }) });
    if (s.modules.whatsapp) intReqs.push({ icon: '\ud83d\udcac', name: 'WhatsApp (Z-API)', modules: ['WhatsApp'] });
    if (s.modules.meta_ads) intReqs.push({ icon: '\ud83d\udcca', name: 'Meta Ads', modules: ['Meta Ads'] });
    if (s.modules.google_ads) intReqs.push({ icon: '\ud83d\udd0d', name: 'Google Ads', modules: ['Google Ads'] });
    if (s.modules.calendar) intReqs.push({ icon: '\ud83d\udcc5', name: 'Google Calendar', modules: ['Agendamentos'] });

    if (intReqs.length > 0) {
        html += '<div style="margin-bottom:20px"><div style="font-size:14px;font-weight:600;color:var(--text-secondary);margin-bottom:6px">Integracoes Necessarias</div>' +
            '<div style="font-size:12px;color:var(--text-muted);margin-bottom:12px">Baseado nos modulos selecionados, as seguintes integracoes precisarao ser configuradas:</div>';
        intReqs.forEach(function(req) {
            html += '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:rgba(255,255,255,0.02);border:1px solid var(--border);border-radius:10px;margin-bottom:8px">' +
                '<div style="display:flex;align-items:center;gap:10px"><span style="font-size:20px">' + req.icon + '</span><div><div style="font-size:13px;font-weight:600">' + req.name + '</div>' +
                '<div style="font-size:11px;color:var(--text-muted)">Necessario para: ' + req.modules.join(', ') + '</div></div></div>' +
                '<span style="font-size:11px;padding:3px 10px;border-radius:6px;background:rgba(245,158,11,0.1);color:var(--yellow);font-weight:500">\u23f3 Aguardando</span></div>';
        });
        html += '</div>';
    }

    // Separator
    html += '<div style="border-top:1px solid var(--border);margin:20px 0"></div>';

    // Initial users
    html += '<div style="margin-bottom:20px"><div style="font-size:14px;font-weight:600;color:var(--text-secondary);margin-bottom:6px">Usuarios Iniciais</div>' +
        '<div style="padding:12px 16px;background:rgba(255,255,255,0.02);border:1px solid var(--border);border-radius:10px;margin-bottom:8px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:32px;height:32px;border-radius:8px;background:linear-gradient(135deg,var(--accent),#8b5cf6);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;color:#fff">' + (s.contact_email ? s.contact_email.charAt(0).toUpperCase() : 'A') + '</div>' +
        '<div><div style="font-size:13px;font-weight:500">' + (s.contact_email || 'email@empresa.com') + '</div><div style="font-size:11px;color:var(--text-muted)">Admin (adicionado automaticamente)</div></div>' +
        '<span style="margin-left:auto;font-size:11px;padding:3px 10px;border-radius:6px;background:rgba(99,102,241,0.1);color:var(--accent-light);font-weight:500">admin</span></div>' +
        '<div style="font-size:12px;color:var(--text-muted);font-style:italic">Mais usuarios podem ser adicionados depois.</div></div>';

    // Onboarding dates (if onboarding enabled)
    if (s.modules.onboarding) {
        html += '<div style="border-top:1px solid var(--border);margin:20px 0"></div>';
        var profDays = { bronze: 11, prata: 15, ouro: 20 };
        var profNames = { bronze: 'Bronze', prata: 'Prata', ouro: 'Ouro' };
        var endDate = wizardCalcEndDate(s.start_date, s.onboarding_profile);
        html += '<div><div style="font-size:14px;font-weight:600;color:var(--text-secondary);margin-bottom:6px">Onboarding</div>' +
            wzField('Data de inicio do projeto', '<input id="wz-start-date" type="date" class="search-input" style="width:100%;margin:0;padding:10px 14px" value="' + s.start_date + '">') +
            '<div style="padding:12px 16px;background:rgba(99,102,241,0.05);border:1px solid rgba(99,102,241,0.15);border-radius:10px;display:flex;align-items:center;gap:8px">' +
            '<span class="material-icons-round" style="font-size:18px;color:var(--accent-light)">info</span>' +
            '<span style="font-size:13px;color:var(--text-secondary)">Previsao de conclusao: <strong>' + formatDateBR(endDate) + '</strong> (' + (profDays[s.onboarding_profile] || 15) + ' dias uteis - Perfil ' + (profNames[s.onboarding_profile] || 'Prata') + ')</span></div></div>';
    }

    return html;
}

// --- WIZARD STEP 4: Review ---
function wizardStep4() {
    var s = wizardState;
    var profNames = { bronze: 'Bronze', prata: 'Prata', ouro: 'Ouro' };
    var profMedals = { bronze: '\ud83e\udd49', prata: '\ud83e\udd48', ouro: '\ud83e\udd47' };
    var profDays = { bronze: 11, prata: 15, ouro: 20 };
    var tplEmojis = { sac_suporte: '\ud83c\udfa7', vendas_inbound: '\ud83d\udcb0', agendamento: '\ud83d\udcc5', qualificacao: '\ud83c\udfaf' };
    var segLabels = { tecnologia: 'Tecnologia', imobiliario: 'Imobiliario', saude: 'Saude', educacao: 'Educacao', servicos: 'Servicos', ecommerce: 'E-commerce', financeiro: 'Financeiro', outro: 'Outro' };

    var html = '';

    // Client data
    html += '<div style="padding:16px;background:rgba(255,255,255,0.02);border:1px solid var(--border);border-radius:12px;margin-bottom:12px">' +
        '<div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:10px">Dados do Cliente</div>' +
        reviewRow('Empresa', s.name) +
        reviewRow('URL', 'dashboard.mindflow-ia.com/' + s.slug) +
        (s.segment ? reviewRow('Segmento', segLabels[s.segment] || s.segment) : '') +
        reviewRow('Responsavel', s.contact_email) +
        (s.contact_phone ? reviewRow('Telefone', s.contact_phone) : '') +
        '</div>';

    // Modules
    var activeModules = [];
    Object.entries(s.modules).forEach(function(entry) {
        if (entry[1]) {
            var info = MODULE_INFO[entry[0]];
            var extra = '';
            if (entry[0] === 'voice_inbound') {
                var tplName = INBOUND_TEMPLATES[s.inbound_template] ? INBOUND_TEMPLATES[s.inbound_template].name : 'SAC/Suporte';
                extra = ' (' + (tplEmojis[s.inbound_template] || '') + ' ' + tplName + ')';
            }
            if (entry[0] === 'onboarding') {
                extra = ' (' + (profMedals[s.onboarding_profile] || '') + ' Perfil ' + (profNames[s.onboarding_profile] || 'Prata') + ')';
            }
            if (info) activeModules.push(info.emoji + ' ' + info.label + extra);
        }
    });
    html += '<div style="padding:16px;background:rgba(255,255,255,0.02);border:1px solid var(--border);border-radius:12px;margin-bottom:12px">' +
        '<div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:10px">Modulos Ativos (' + activeModules.length + ')</div>';
    activeModules.forEach(function(m) {
        html += '<div style="padding:6px 0;font-size:13px;color:var(--text-secondary);display:flex;align-items:center;gap:6px"><span style="color:var(--green)">\u2713</span> ' + m + '</div>';
    });
    html += '</div>';

    // Integrations
    var intReqs = [];
    if (s.modules.voice_outbound || s.modules.voice_inbound) intReqs.push('Retell AI');
    if (s.modules.whatsapp) intReqs.push('WhatsApp (Z-API)');
    if (s.modules.meta_ads) intReqs.push('Meta Ads');
    if (s.modules.google_ads) intReqs.push('Google Ads');
    if (s.modules.calendar) intReqs.push('Google Calendar');
    if (intReqs.length > 0) {
        html += '<div style="padding:16px;background:rgba(255,255,255,0.02);border:1px solid var(--border);border-radius:12px;margin-bottom:12px">' +
            '<div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:10px">Integracoes Necessarias</div>';
        intReqs.forEach(function(name) {
            html += '<div style="padding:6px 0;font-size:13px;color:var(--text-secondary);display:flex;align-items:center;gap:6px"><span style="color:var(--yellow)">\u23f3</span> ' + name + ' - Aguardando configuracao</div>';
        });
        html += '</div>';
    }

    // Onboarding
    if (s.modules.onboarding) {
        var endDate = wizardCalcEndDate(s.start_date, s.onboarding_profile);
        html += '<div style="padding:16px;background:rgba(255,255,255,0.02);border:1px solid var(--border);border-radius:12px;margin-bottom:12px">' +
            '<div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:10px">Onboarding</div>' +
            reviewRow('Inicio', formatDateBR(s.start_date)) +
            reviewRow('Previsao', formatDateBR(endDate)) +
            reviewRow('Perfil', (profMedals[s.onboarding_profile] || '') + ' ' + (profNames[s.onboarding_profile] || 'Prata') + ' (' + (profDays[s.onboarding_profile] || 15) + ' dias uteis)') +
            '</div>';
    }

    // Warning
    html += '<div style="display:flex;align-items:center;gap:8px;padding:12px 16px;background:rgba(245,158,11,0.05);border:1px solid rgba(245,158,11,0.15);border-radius:10px;margin-top:8px">' +
        '<span style="font-size:16px">\u26a0\ufe0f</span>' +
        '<span style="font-size:12px;color:var(--text-secondary)">Ao criar o dashboard, um email sera enviado para <strong>' + s.contact_email + '</strong> com instrucoes de acesso.</span></div>';

    return html;
}

function reviewRow(label, value) {
    return '<div style="display:flex;justify-content:space-between;padding:5px 0;font-size:13px"><span style="color:var(--text-muted)">' + label + '</span><span style="color:var(--text-primary);font-weight:500">' + value + '</span></div>';
}

// --- WIZARD CREATE ---
function wizardCreate() {
    var s = wizardState;
    var moduleCount = Object.values(s.modules).filter(function(v) { return v; }).length;

    // Add to ALL_DASHBOARDS
    ALL_DASHBOARDS.push({
        id: 'dash-' + Date.now(),
        name: s.name,
        slug: s.slug,
        modules_count: moduleCount
    });

    // Close wizard
    closeWizard();

    // Re-render admin page
    renderPage();

    // Show success
    setTimeout(function() {
        showModal('Dashboard Criado',
            '<div style="padding:20px">' +
            '<span class="material-icons-round" style="font-size:52px;color:var(--green)">check_circle</span>' +
            '<div style="font-size:18px;font-weight:700;margin-top:12px">' + s.name + '</div>' +
            '<div style="font-size:13px;color:var(--text-muted);margin-top:4px">/' + s.slug + '</div>' +
            '<div style="font-size:13px;color:var(--text-secondary);margin-top:16px">' + moduleCount + ' modulos ativos</div>' +
            '<div style="font-size:12px;color:var(--text-muted);margin-top:8px">Email de convite enviado para ' + s.contact_email + '</div>' +
            '<button class="btn btn-primary" style="margin-top:20px" onclick="closeModalDirect()">Fechar</button></div>'
        );
    }, 100);
}

// --- MODAL ---
function showModal(title, bodyHTML) {
    const overlay = document.getElementById('modalOverlay');
    const content = document.getElementById('modalContent');
    content.innerHTML = '<div class="modal-title">' + title + '</div><div class="modal-body">' + bodyHTML + '</div>';
    overlay.classList.add('show');
}

function closeModal(e) {
    if (e.target === e.currentTarget) {
        document.getElementById('modalOverlay').classList.remove('show');
    }
}

function closeModalDirect() {
    document.getElementById('modalOverlay').classList.remove('show');
}

// --- INIT ---
function init() {
    document.getElementById('headerTitle').textContent = DASHBOARD_CONFIG.name;
    document.getElementById('userName').textContent = userData.name.split(' ')[0];
    document.getElementById('userAvatar').textContent = getInitials(userData.name);
    renderSidebar();
    renderPage();
}

init();
