/* ============================================================
   OCEANO ALERTA — Settings Screen
   ============================================================ */

import { store } from '../js/store.js';
import { showToast } from '../js/notifications.js';
import { notifications } from '../js/notifications.js';

export function renderSettings(container) {
  const settings = store.get('settings') || {};

  const render = () => {
    container.innerHTML = `
      <div class="screen-content">
        <!-- Notifications -->
        <div class="settings-section">
          <h3 class="settings-section-title">Notificações</h3>
          <div class="card" style="padding:var(--space-4);">
            <div class="switch-row">
              <div>
                <div class="switch-label">Notificações Push</div>
                <div class="switch-desc">Atualizações sobre suas denúncias</div>
              </div>
              <button class="toggle ${settings.notifications ? 'on' : ''}" id="toggle-notifs"></button>
            </div>
          </div>
        </div>

        <!-- Privacy -->
        <div class="settings-section">
          <h3 class="settings-section-title">Privacidade</h3>
          <div class="card" style="padding:var(--space-4);">
            <div class="switch-row">
              <div>
                <div class="switch-label">Denúncias anônimas por padrão</div>
                <div class="switch-desc">Seu nome não será exibido em novas denúncias</div>
              </div>
              <button class="toggle ${settings.anonymousDefault ? 'on' : ''}" id="toggle-anon"></button>
            </div>
          </div>
        </div>

        <!-- Offline -->
        <div class="settings-section">
          <h3 class="settings-section-title">Conectividade</h3>
          <div class="card" style="padding:var(--space-4);">
            <div class="switch-row">
              <div>
                <div class="switch-label">Modo offline</div>
                <div class="switch-desc">Salvar denúncias localmente quando sem internet</div>
              </div>
              <button class="toggle ${settings.offlineMode ? 'on' : ''}" id="toggle-offline"></button>
            </div>
          </div>
        </div>

        <!-- Data -->
        <div class="settings-section">
          <h3 class="settings-section-title">Dados</h3>
          <div class="card" style="padding:var(--space-4);display:flex;flex-direction:column;gap:var(--space-3);">
            <button class="btn btn-secondary" id="export-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Exportar Denúncias (JSON)
            </button>
            <button class="btn btn-danger" id="clear-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
              </svg>
              Limpar Dados de Demonstração
            </button>
          </div>
        </div>

        <!-- About -->
        <div class="settings-section">
          <h3 class="settings-section-title">Sobre</h3>
          <div class="card">
            <div class="about-row">
              <span>Versão</span>
              <span style="color:var(--text-tertiary);">1.0.0</span>
            </div>
            <div class="divider"></div>
            <div class="about-row">
              <span>ODS</span>
              <span style="color:var(--ocean-300);font-weight:700;">14 · Vida na Água</span>
            </div>
            <div class="divider"></div>
            <div class="about-row">
              <span>Dados enviados a</span>
              <span style="color:var(--text-tertiary);">Sistema IBAMA (simulado)</span>
            </div>
            <div class="divider"></div>
            <div class="about-row">
              <span>Desenvolvido para</span>
              <span style="color:var(--text-tertiary);">ODS Hackathon 2026</span>
            </div>
          </div>
        </div>

        <div style="height:var(--space-4)"></div>
      </div>
    `;

    if (!document.getElementById('settings-style')) {
      const s = document.createElement('style');
      s.id = 'settings-style';
      s.textContent = `
        .settings-section { margin-bottom: var(--space-5); }
        .settings-section-title {
          font-size: var(--font-size-xs); font-weight: 700;
          text-transform: uppercase; letter-spacing: 0.08em;
          color: var(--ocean-300); margin-bottom: var(--space-3);
        }
        .about-row {
          display: flex; justify-content: space-between; align-items: center;
          padding: var(--space-3) var(--space-5);
          font-size: var(--font-size-sm);
        }
      `;
      document.head.appendChild(s);
    }

    // Events
    container.querySelector('#toggle-notifs')?.addEventListener('click', async (e) => {
      const newVal = !settings.notifications;
      if (newVal) {
        const granted = await notifications.request();
        if (!granted) { showToast('Permissão negada pelo navegador', 'warning'); return; }
      }
      settings.notifications = newVal;
      store.set('settings.notifications', newVal);
      e.target.classList.toggle('on', newVal);
      showToast(`Notificações ${newVal ? 'ativadas' : 'desativadas'}`, 'info');
    });

    container.querySelector('#toggle-anon')?.addEventListener('click', (e) => {
      settings.anonymousDefault = !settings.anonymousDefault;
      store.set('settings.anonymousDefault', settings.anonymousDefault);
      e.target.classList.toggle('on', settings.anonymousDefault);
      showToast(`Modo anônimo ${settings.anonymousDefault ? 'ativado' : 'desativado'}`, 'info');
    });

    container.querySelector('#toggle-offline')?.addEventListener('click', (e) => {
      settings.offlineMode = !settings.offlineMode;
      store.set('settings.offlineMode', settings.offlineMode);
      e.target.classList.toggle('on', settings.offlineMode);
      showToast(`Modo offline ${settings.offlineMode ? 'ativado' : 'desativado'}`, 'info');
    });

    container.querySelector('#export-btn')?.addEventListener('click', () => {
      const reports = store.get('reports') || [];
      const blob = new Blob([JSON.stringify(reports, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'oceano-alerta-denuncias.json';
      a.click(); URL.revokeObjectURL(url);
      showToast('Dados exportados com sucesso!', 'success');
    });

    container.querySelector('#clear-btn')?.addEventListener('click', () => {
      const reports = store.get('reports') || [];
      const realReports = reports.filter(r => !r.isMock);
      store.set('reports', realReports);
      showToast('Dados de demonstração removidos', 'info');
      render();
    });
  };

  render();
}
