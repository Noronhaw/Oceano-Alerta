/* ============================================================
   OCEANO ALERTA — Profile Screen
   ============================================================ */

import { store } from '../js/store.js';
import { navigate } from '../js/app.js';
import { showToast } from '../js/notifications.js';

const BADGES_INFO = {
  iniciante:  { icon: '🌱', label: 'Iniciante',  desc: '10+ pontos de reputação' },
  guardiao:   { icon: '🛡️', label: 'Guardião',  desc: '50+ pontos de reputação' },
  sentinela:  { icon: '👁️', label: 'Sentinela', desc: '100+ pontos de reputação' },
  heroi:      { icon: '🦸', label: 'Herói',      desc: '200+ pontos de reputação' },
};

export function renderProfile(container) {
  const user = store.get('user');
  const stats = store.getStats();
  const badges = user.badges || [];
  const reputation = user.reputation || 0;
  const nextMilestone = [10, 50, 100, 200].find(m => m > reputation) || 200;
  const progress = Math.min((reputation / nextMilestone) * 100, 100);
  const joinedDate = user.joinedAt ? new Date(user.joinedAt).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : 'Hoje';

  container.innerHTML = `
    <div class="screen-content">
      <!-- Profile Card -->
      <div class="profile-card">
        <div class="profile-avatar-wrap">
          <div class="avatar avatar-lg" style="font-size:2rem;">🌊</div>
          ${user.anonymous ? '<span class="profile-anon-badge">🕶️ Anônimo</span>' : ''}
        </div>
        <div class="profile-info">
          <h2 class="profile-name">${user.anonymous ? 'Guardião Anônimo' : (user.name || 'Guardião do Oceano')}</h2>
          <p class="profile-join">Membro desde ${joinedDate}</p>
          <div class="profile-rep">
            <span class="rep-value">${reputation}</span>
            <span class="rep-label">pontos de reputação</span>
          </div>
        </div>

        <!-- Reputation progress -->
        <div class="rep-progress-wrap">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
            <span style="font-size:var(--font-size-xs);color:var(--text-tertiary);">${reputation} pts</span>
            <span style="font-size:var(--font-size-xs);color:var(--text-tertiary);">Próximo: ${nextMilestone} pts</span>
          </div>
          <div class="progress-bar-wrap"><div class="progress-bar" style="width:${progress}%"></div></div>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-grid" style="margin-bottom:var(--space-5);">
        <div class="stat-card">
          <span class="stat-value">${stats.total}</span>
          <span class="stat-label">Denúncias</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">${stats.resolved}</span>
          <span class="stat-label">Resolvidas</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">${stats.action}</span>
          <span class="stat-label">Em Ação</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">${badges.length}</span>
          <span class="stat-label">Conquistas</span>
        </div>
      </div>

      <!-- Badges -->
      <div class="section-header">
        <span class="section-title">Conquistas</span>
      </div>
      <div class="badges-grid">
        ${Object.entries(BADGES_INFO).map(([key, info]) => {
          const earned = badges.includes(key);
          return `
            <div class="badge-card ${earned ? 'earned' : 'locked'}">
              <span class="badge-icon" style="${earned ? '' : 'filter:grayscale(1);opacity:0.3;'}">${info.icon}</span>
              <div class="badge-info">
                <div class="badge-name">${info.label}</div>
                <div class="badge-desc">${info.desc}</div>
              </div>
              ${earned ? '<span style="color:var(--green-300);font-size:1rem;">✓</span>' : '<span style="color:var(--text-tertiary);font-size:0.75rem;">🔒</span>'}
            </div>
          `;
        }).join('')}
      </div>

      <!-- Impact -->
      <div class="impact-card card card-ocean" style="margin-top:var(--space-5);">
        <h3 style="font-weight:700;margin-bottom:var(--space-3);">🌍 Seu Impacto</h3>
        <p style="font-size:var(--font-size-sm);color:var(--text-secondary);line-height:1.6;">
          Com ${stats.total} denúncia${stats.total !== 1 ? 's' : ''}, você ajudou a proteger a vida marinha do Brasil.
          ${stats.resolved > 0 ? `<strong style="color:var(--green-300);"> ${stats.resolved} caso${stats.resolved !== 1 ? 's' : ''} já foi${stats.resolved !== 1 ? 'foram' : ''} resolvido${stats.resolved !== 1 ? 's'  : ''}!</strong>` : ''}
        </p>
      </div>

      <!-- Actions -->
      <div style="display:flex;flex-direction:column;gap:var(--space-3);margin-top:var(--space-5);">
        <button class="btn btn-secondary" id="prof-settings-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
          Configurações
        </button>
        <button class="btn btn-secondary" id="prof-share-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
          Compartilhar App
        </button>
      </div>

      <div style="height:var(--space-4)"></div>
    </div>
  `;

  if (!document.getElementById('profile-style')) {
    const s = document.createElement('style');
    s.id = 'profile-style';
    s.textContent = `
      .profile-card {
        background: linear-gradient(135deg, rgba(21,101,192,0.2), rgba(0,137,123,0.15));
        border: 1px solid rgba(41,182,246,0.2); border-radius: var(--radius-2xl);
        padding: var(--space-6); margin-bottom: var(--space-5); text-align: center;
      }
      .profile-avatar-wrap { position: relative; display: inline-block; margin-bottom: var(--space-4); }
      .profile-anon-badge {
        position: absolute; bottom: -4px; right: -4px;
        background: var(--surface-400); border: 1px solid var(--glass-border);
        border-radius: var(--radius-full); font-size: var(--font-size-xs);
        padding: 2px 6px; font-weight: 600;
      }
      .profile-name { font-size: var(--font-size-xl); font-weight: 800; letter-spacing: -0.03em; margin-bottom: 4px; }
      .profile-join { font-size: var(--font-size-xs); color: var(--text-tertiary); margin-bottom: var(--space-3); }
      .profile-rep { display: flex; align-items: baseline; gap: 6px; justify-content: center; margin-bottom: var(--space-4); }
      .rep-value { font-size: var(--font-size-2xl); font-weight: 900; background: linear-gradient(135deg, var(--ocean-300), var(--sea-300)); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
      .rep-label { font-size: var(--font-size-xs); color: var(--text-tertiary); font-weight: 600; }
      .rep-progress-wrap { text-align: left; }
      .badges-grid { display: flex; flex-direction: column; gap: var(--space-3); margin-bottom: var(--space-2); }
      .badge-card {
        display: flex; align-items: center; gap: var(--space-4);
        background: var(--glass-bg); border: 1px solid var(--glass-border);
        border-radius: var(--radius-xl); padding: var(--space-4);
      }
      .badge-card.earned { border-color: rgba(41,182,246,0.3); background: rgba(41,182,246,0.05); }
      .badge-icon { font-size: 1.75rem; flex-shrink: 0; }
      .badge-info { flex: 1; }
      .badge-name { font-weight: 700; font-size: var(--font-size-sm); margin-bottom: 2px; }
      .badge-desc { font-size: var(--font-size-xs); color: var(--text-tertiary); }
    `;
    document.head.appendChild(s);
  }

  container.querySelector('#prof-settings-btn')?.addEventListener('click', () => navigate('settings'));
  container.querySelector('#prof-share-btn')?.addEventListener('click', () => {
    if (navigator.share) {
      navigator.share({
        title: 'Oceano Alerta',
        text: 'Ajude a proteger os oceanos do Brasil! 🌊',
        url: window.location.href,
      }).catch(() => {});
    } else {
      showToast('Link copiado! Compartilhe com amigos.', 'success');
    }
  });
}
