/* ============================================================
   OCEANO ALERTA — My Reports Screen
   ============================================================ */

import { store } from '../js/store.js';
import { navigate } from '../js/app.js';
import { showToast } from '../js/notifications.js';

const TYPE_LABELS = {
  poluicao: 'Poluição Marinha', pesca_ilegal: 'Pesca Ilegal',
  animal_ferido: 'Animal Ferido', descarte_ilegal: 'Descarte Ilegal',
  rede_fantasma: 'Rede Fantasma', coral_bleaching: 'Branqueamento',
  outro: 'Outro',
};
const TYPE_ICONS = {
  poluicao: '🛢️', pesca_ilegal: '🎣', animal_ferido: '🐢',
  descarte_ilegal: '🗑️', rede_fantasma: '🌐', coral_bleaching: '🪸', outro: '⚠️',
};
const STATUS_INFO = {
  pendente:    { cls: 'badge-info',     label: 'Pendente',     icon: '⏳' },
  enviada:     { cls: 'badge-sent',     label: 'Enviada',      icon: '📤' },
  em_analise:  { cls: 'badge-analyzing',label: 'Em Análise',   icon: '🔍' },
  em_acao:     { cls: 'badge-action',   label: 'Em Ação',      icon: '🚨' },
  resolvida:   { cls: 'badge-resolved', label: 'Resolvida',    icon: '✅' },
};

export function renderMyReports(container) {
  let filterStatus = 'all';

  const render = () => {
    const all = (store.get('reports') || []).slice().reverse();
    const filtered = filterStatus === 'all' ? all : all.filter(r => r.status === filterStatus);
    const stats = store.getStats();

    container.innerHTML = `
      <div class="screen-content">
        <!-- Stats -->
        <div class="stats-grid" style="margin-bottom:var(--space-5);">
          <div class="stat-card">
            <span class="stat-value">${stats.total}</span>
            <span class="stat-label">Total</span>
          </div>
          <div class="stat-card">
            <span class="stat-value" style="background:linear-gradient(135deg,var(--coral-300),var(--amber-300));-webkit-background-clip:text;background-clip:text;">${stats.action}</span>
            <span class="stat-label">Em Ação</span>
          </div>
          <div class="stat-card">
            <span class="stat-value" style="background:linear-gradient(135deg,var(--amber-300),var(--amber-500));-webkit-background-clip:text;background-clip:text;">${stats.analyzing}</span>
            <span class="stat-label">Em Análise</span>
          </div>
          <div class="stat-card">
            <span class="stat-value" style="background:linear-gradient(135deg,var(--green-300),var(--sea-400));-webkit-background-clip:text;background-clip:text;">${stats.resolved}</span>
            <span class="stat-label">Resolvidas</span>
          </div>
        </div>

        <!-- Filters -->
        <div class="chip-group" style="margin-bottom:var(--space-5);overflow-x:auto;flex-wrap:nowrap;scrollbar-width:none;" id="status-filters">
          ${[
            { key: 'all',        label: 'Todas' },
            { key: 'pendente',   label: '⏳ Pendente' },
            { key: 'enviada',    label: '📤 Enviada' },
            { key: 'em_analise', label: '🔍 Análise' },
            { key: 'em_acao',    label: '🚨 Em Ação' },
            { key: 'resolvida',  label: '✅ Resolvida' },
          ].map(f => `
            <div class="chip ${filterStatus === f.key ? 'selected' : ''}" data-filter="${f.key}" style="flex-shrink:0">${f.label}</div>
          `).join('')}
        </div>

        <!-- List -->
        ${filtered.length === 0 ? `
          <div class="empty-state">
            <div class="empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <p class="empty-title">Nenhuma denúncia</p>
            <p class="empty-desc">${filterStatus === 'all' ? 'Faça sua primeira denúncia para proteger o oceano!' : 'Nenhuma denúncia com esse status.'}</p>
            ${filterStatus === 'all' ? `<button class="btn btn-primary btn-sm" id="mr-new-btn">Nova Denúncia</button>` : ''}
          </div>
        ` : filtered.map(r => renderReportCard(r)).join('')}

        <div style="height:var(--space-4)"></div>
      </div>
    `;

    // Events
    container.querySelectorAll('[data-filter]').forEach(el => {
      el.addEventListener('click', () => {
        filterStatus = el.dataset.filter;
        render();
      });
    });

    container.querySelector('#mr-new-btn')?.addEventListener('click', () => navigate('report'));

    container.querySelectorAll('.report-item[data-id]').forEach(el => {
      el.addEventListener('click', () => showReportDetail(el.dataset.id));
    });
  };

  render();
}

function renderReportCard(r) {
  const st = STATUS_INFO[r.status] || STATUS_INFO.pendente;
  const icon = TYPE_ICONS[r.type] || '⚠️';
  const label = TYPE_LABELS[r.type] || r.type;
  const date = formatDate(r.createdAt);
  const priorityClr = { alta: 'var(--coral-500)', media: 'var(--amber-500)', baixa: 'var(--sea-500)' }[r.priority] || 'var(--ocean-300)';

  return `
    <div class="report-item card interactive" data-id="${r.id}" style="margin-bottom:var(--space-3);">
      <div style="display:flex;gap:var(--space-3);align-items:flex-start;">
        <div class="report-item-icon" style="background:rgba(255,255,255,0.05);border-radius:var(--radius-lg);width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-size:1.5rem;flex-shrink:0;">${icon}</div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;align-items:center;gap:var(--space-2);margin-bottom:4px;flex-wrap:wrap;">
            <span style="font-weight:700;font-size:var(--font-size-sm);">${label}</span>
            <span class="badge ${st.cls}">${st.label}</span>
            ${r.isMock ? '<span style="font-size:9px;color:var(--text-tertiary);font-weight:600;text-transform:uppercase;letter-spacing:0.05em;">Demo</span>' : ''}
          </div>
          <div style="font-size:var(--font-size-xs);color:var(--text-tertiary);margin-bottom:6px;">
            📍 ${r.location?.address || 'Local não informado'}
          </div>
          ${r.description ? `<div style="font-size:var(--font-size-xs);color:var(--text-secondary);line-height:1.5;">${r.description.substring(0,80)}${r.description.length > 80 ? '…' : ''}</div>` : ''}
        </div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:var(--space-3);padding-top:var(--space-3);border-top:1px solid var(--glass-border);">
        <div style="display:flex;align-items:center;gap:var(--space-3);">
          <div style="display:flex;align-items:center;gap:5px;">
            <div style="width:8px;height:8px;border-radius:50%;background:${priorityClr};"></div>
            <span style="font-size:var(--font-size-xs);color:var(--text-tertiary);text-transform:capitalize;">Prioridade ${r.priority || 'N/A'}</span>
          </div>
          ${r.anonymous ? '<span style="font-size:var(--font-size-xs);color:var(--text-tertiary);">🕶️ Anônima</span>' : ''}
        </div>
        <span style="font-size:var(--font-size-xs);color:var(--text-tertiary);">${date}</span>
      </div>
    </div>
  `;
}

function showReportDetail(id) {
  const report = store.getReport(id);
  if (!report) return;

  const st = STATUS_INFO[report.status] || STATUS_INFO.pendente;
  const icon = TYPE_ICONS[report.type] || '⚠️';
  const label = TYPE_LABELS[report.type] || report.type;

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal-sheet">
      <div class="modal-handle"></div>
      <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-4);">
        <span style="font-size:2rem;">${icon}</span>
        <div>
          <h2 class="modal-title" style="margin-bottom:4px;">${label}</h2>
          <span class="badge ${st.cls}">${st.icon} ${st.label}</span>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:var(--space-3);">
        <div class="detail-row">
          <span class="detail-label">📍 Localização</span>
          <span class="detail-val">${report.location?.address || 'Não informado'}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">🎯 Prioridade</span>
          <span class="detail-val" style="text-transform:capitalize;">${report.priority}</span>
        </div>
        ${report.description ? `
          <div class="detail-row" style="flex-direction:column;gap:4px;">
            <span class="detail-label">📝 Descrição</span>
            <span class="detail-val" style="color:var(--text-secondary);line-height:1.6;">${report.description}</span>
          </div>
        ` : ''}
        <div class="detail-row">
          <span class="detail-label">🕒 Data</span>
          <span class="detail-val">${new Date(report.createdAt).toLocaleString('pt-BR')}</span>
        </div>
        ${report.protocol ? `
          <div class="detail-row" style="background:rgba(0,137,123,0.1);border:1px solid rgba(0,137,123,0.25);border-radius:var(--radius-lg);padding:var(--space-3);">
            <span class="detail-label">🛡️ Protocolo</span>
            <span class="detail-val" style="color:var(--sea-300);font-weight:700;">${report.protocol}</span>
          </div>
        ` : ''}
      </div>

      <button class="btn btn-secondary" id="modal-close-btn" style="margin-top:var(--space-5);">Fechar</button>
    </div>
  `;

  if (!document.getElementById('detail-style')) {
    const s = document.createElement('style');
    s.id = 'detail-style';
    s.textContent = `
      .detail-row { display: flex; justify-content: space-between; gap: var(--space-3); align-items: flex-start; }
      .detail-label { font-size: var(--font-size-xs); font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-tertiary); flex-shrink: 0; }
      .detail-val { font-size: var(--font-size-sm); font-weight: 500; text-align: right; }
    `;
    document.head.appendChild(s);
  }

  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('open'));

  const close = () => {
    overlay.classList.remove('open');
    setTimeout(() => overlay.remove(), 300);
  };
  overlay.querySelector('#modal-close-btn')?.addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}
