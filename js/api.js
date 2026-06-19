/* ============================================================
   OCEANO ALERTA — Mock API (IBAMA simulado)
   ============================================================ */

import { store } from './store.js';

const SIMULATED_DELAY_MIN = 800;
const SIMULATED_DELAY_MAX = 2200;

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function randomDelay() {
  const ms = SIMULATED_DELAY_MIN + Math.random() * (SIMULATED_DELAY_MAX - SIMULATED_DELAY_MIN);
  return delay(ms);
}

function apiResponse(data, status = 200) {
  return { ok: status < 400, status, data };
}

// Status progression simulation
const STATUS_FLOW = ['pendente', 'enviada', 'em_analise', 'em_acao', 'resolvida'];
const STATUS_LABELS = {
  pendente:    'Pendente (offline)',
  enviada:     'Enviada ao IBAMA',
  em_analise:  'Em análise',
  em_acao:     'Em ação',
  resolvida:   'Resolvida',
};

export const api = {

  // ── POST /denuncias ──────────────────────────────────
  async submitReport(reportData) {
    await randomDelay();

    // Simulate 5% chance of server error
    if (Math.random() < 0.05) {
      return apiResponse({ message: 'Servidor temporariamente indisponível.' }, 503);
    }

    const protocolNumber = `IBAMA-${new Date().getFullYear()}-${Math.floor(Math.random() * 900000 + 100000)}`;
    const result = {
      id: reportData.id,
      protocol: protocolNumber,
      status: 'enviada',
      message: 'Denúncia recebida com sucesso pelo sistema IBAMA.',
      estimatedAnalysis: '5 dias úteis',
      timestamp: new Date().toISOString(),
    };

    store.markSynced(reportData.id);

    // Simulate status progression after delays
    this._simulateStatusProgression(reportData.id);

    return apiResponse(result, 201);
  },

  // ── GET /denuncias/:id ───────────────────────────────
  async getReportStatus(id) {
    await delay(500);
    const report = store.getReport(id);
    if (!report) return apiResponse({ message: 'Denúncia não encontrada.' }, 404);

    return apiResponse({
      id: report.id,
      status: report.status,
      statusLabel: STATUS_LABELS[report.status] || report.status,
      updatedAt: report.updatedAt,
      protocol: report.protocol || null,
    });
  },

  // ── GET /denuncias/mapa ──────────────────────────────
  async getMapReports() {
    await delay(600);
    const reports = store.get('reports') || [];

    return apiResponse(
      reports
        .filter(r => r.location && r.location.lat && r.synced)
        .map(r => ({
          id: r.id,
          type: r.type,
          priority: r.priority,
          status: r.status,
          location: r.location,
          description: r.anonymous ? 'Denúncia anônima' : (r.description || ''),
          createdAt: r.createdAt,
        }))
    );
  },

  // ── POST /sync (offline queue) ───────────────────────
  async syncPendingReports() {
    const pending = store.getPendingReports();
    const results = [];

    for (const report of pending) {
      try {
        const res = await this.submitReport(report);
        results.push({ id: report.id, success: res.ok, ...res.data });
      } catch {
        results.push({ id: report.id, success: false });
      }
    }

    return results;
  },

  // ── INTERNAL: simulate progression ──────────────────
  _simulateStatusProgression(reportId) {
    const progressAfter = [
      // [status, delay_ms]
      ['em_analise', 8000],
      ['em_acao',    25000],
    ];

    progressAfter.forEach(([status, when]) => {
      setTimeout(() => {
        const report = store.getReport(reportId);
        if (report && STATUS_FLOW.indexOf(report.status) < STATUS_FLOW.indexOf(status)) {
          store.updateReportStatus(reportId, status);
          window.dispatchEvent(new CustomEvent('report-status-update', {
            detail: { id: reportId, status, statusLabel: STATUS_LABELS[status] }
          }));
        }
      }, when);
    });
  },
};

// ── Online/Offline sync logic ──────────────────────────
let wasOffline = !navigator.onLine;

window.addEventListener('online', async () => {
  if (wasOffline) {
    wasOffline = false;
    const pending = store.getPendingReports();
    if (pending.length > 0) {
      window.dispatchEvent(new CustomEvent('sync-started', { detail: { count: pending.length } }));
      const results = await api.syncPendingReports();
      window.dispatchEvent(new CustomEvent('sync-complete', { detail: results }));
    }
  }
});

window.addEventListener('offline', () => { wasOffline = true; });

export default api;
