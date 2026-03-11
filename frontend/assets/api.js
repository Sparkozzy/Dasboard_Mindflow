/**
 * API Client Multi-Tenant
 * Gerencia conexão com backend e seleção de cliente
 */

const API_BASE = 'http://localhost:8888/api';

// Estado global da API
let currentClientId = null;
let apiPeriod = 30;
let realDataMode = false;
let cachedOverview = null;

/**
 * Carrega lista de clientes disponíveis
 */
async function apiLoadClients() {
    try {
        const response = await fetch(`${API_BASE}/clients`);
        if (!response.ok) throw new Error('API offline');
        const data = await response.json();
        realDataMode = true;
        return data.clients;
    } catch (error) {
        console.warn('API backend não disponível, usando modo demo:', error.message);
        realDataMode = false;
        return [];
    }
}

/**
 * Seleciona um cliente e carrega seus dados reais
 */
async function apiSelectClient(clientId) {
    currentClientId = clientId;
    localStorage.setItem('selectedClient', clientId);

    // Atualizar UI do seletor
    document.querySelectorAll('.client-selector-item').forEach(item => {
        item.classList.toggle('active', item.dataset.clientId === clientId);
    });

    // Carregar dados
    await apiLoadOverview();
}

/**
 * Carrega overview do dashboard
 */
async function apiLoadOverview() {
    if (!currentClientId || !realDataMode) return null;

    try {
        const response = await fetch(
            `${API_BASE}/dashboard/${currentClientId}/overview?days=${apiPeriod}`
        );
        if (!response.ok) throw new Error('Erro ao carregar dados');
        cachedOverview = await response.json();

        // Disparar evento para o app.js atualizar a UI
        window.dispatchEvent(new CustomEvent('realDataLoaded', { detail: cachedOverview }));

        return cachedOverview;
    } catch (error) {
        console.error('Erro ao carregar overview:', error);
        return null;
    }
}

/**
 * Carrega métricas de voz detalhadas
 */
async function apiLoadVoice() {
    if (!currentClientId || !realDataMode) return null;
    try {
        const response = await fetch(`${API_BASE}/dashboard/${currentClientId}/voice?days=${apiPeriod}`);
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Erro voice:', error);
        return null;
    }
}

/**
 * Carrega métricas de WhatsApp detalhadas
 */
async function apiLoadWhatsApp() {
    if (!currentClientId || !realDataMode) return null;
    try {
        const response = await fetch(`${API_BASE}/dashboard/${currentClientId}/whatsapp?days=${apiPeriod}`);
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Erro whatsapp:', error);
        return null;
    }
}

/**
 * Carrega leads
 */
async function apiLoadLeads(limit = 100) {
    if (!currentClientId || !realDataMode) return null;
    try {
        const response = await fetch(`${API_BASE}/dashboard/${currentClientId}/leads?days=${apiPeriod}&limit=${limit}`);
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Erro leads:', error);
        return null;
    }
}

/**
 * Carrega conversas recentes
 */
async function apiLoadConversations(limit = 20) {
    if (!currentClientId || !realDataMode) return null;
    try {
        const response = await fetch(`${API_BASE}/dashboard/${currentClientId}/conversations?limit=${limit}`);
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Erro conversations:', error);
        return null;
    }
}

// ==========================================
// Z-API (WhatsApp Admin)
// ==========================================

async function apiZapiStatus() {
    if (!currentClientId || !realDataMode) return null;
    try {
        const response = await fetch(`${API_BASE}/zapi/${currentClientId}/status`);
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Erro zapi status:', error);
        return null;
    }
}

async function apiZapiQRCode() {
    if (!currentClientId || !realDataMode) return null;
    try {
        const response = await fetch(`${API_BASE}/zapi/${currentClientId}/qr-code`);
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Erro zapi qr:', error);
        return null;
    }
}

async function apiZapiDisconnect() {
    if (!currentClientId || !realDataMode) return null;
    try {
        const response = await fetch(`${API_BASE}/zapi/${currentClientId}/disconnect`, { method: 'POST' });
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Erro zapi disconnect:', error);
        return null;
    }
}

async function apiZapiRestart() {
    if (!currentClientId || !realDataMode) return null;
    try {
        const response = await fetch(`${API_BASE}/zapi/${currentClientId}/restart`, { method: 'POST' });
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Erro zapi restart:', error);
        return null;
    }
}

// ==========================================
// Inicialização e Integração com app.js
// ==========================================

/**
 * Renderiza o seletor de cliente no sidebar
 */
function renderClientSelector(clients) {
    // Inserir seletor no sidebar, antes da nav
    const sidebar = document.querySelector('.sidebar-nav');
    if (!sidebar || clients.length === 0) return;

    const selectorHTML = `
        <div class="nav-section" id="client-selector-section">
            <div class="nav-section-label">Cliente</div>
            ${clients.map(c => `
                <div class="nav-item client-selector-item" data-client-id="${c.id}" onclick="apiSelectClient('${c.id}')">
                    <span class="material-icons-round">business</span>
                    ${c.name}
                    <span class="nav-badge">${c.modules.length}</span>
                </div>
            `).join('')}
        </div>
    `;

    sidebar.insertAdjacentHTML('afterbegin', selectorHTML);
}

/**
 * Inicializa conexão com API
 */
async function initAPI() {
    const clients = await apiLoadClients();

    if (clients.length > 0) {
        renderClientSelector(clients);

        // Restaurar cliente selecionado
        const saved = localStorage.getItem('selectedClient');
        if (saved && clients.find(c => c.id === saved)) {
            await apiSelectClient(saved);
        } else {
            await apiSelectClient(clients[0].id);
        }

        // Mostrar badge de dados reais
        const badge = document.getElementById('data-mode-badge');
        if (badge) badge.style.display = 'flex';

        console.log('[API] Modo dados reais ativado');
    } else {
        console.log('[API] Modo demo (backend offline)');
    }
}

// Inicializar quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    // Delay para não conflitar com init do app.js
    setTimeout(initAPI, 500);
});

// Hook into changePeriod from app.js
const _origChangePeriod = window.changePeriod;
window.changePeriod = function(days) {
    if (typeof _origChangePeriod === 'function') _origChangePeriod(days);
    apiPeriod = days;
    if (realDataMode && currentClientId) {
        apiLoadOverview();
    }
};

// Auto-refresh a cada 5 minutos
setInterval(() => {
    if (realDataMode && currentClientId) {
        apiLoadOverview();
    }
}, 300000);
