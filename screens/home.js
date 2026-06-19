/* ============================================================
   OCEANO ALERTA — Home Screen
   ============================================================ */

import { store } from '../js/store.js';
import { navigate } from '../js/app.js';

const TYPE_LABELS = {
  poluicao: 'Poluição',
  pesca_ilegal: 'Pesca Ilegal',
  animal_ferido: 'Animal Ferido',
  descarte_ilegal: 'Descarte Ilegal',
  rede_fantasma: 'Rede Fantasma',
  coral_bleaching: 'Branqueamento',
  outro: 'Outro',
};

const STATUS_BADGE = {
  pendente:    { cls: 'badge-info',     label: 'Pendente' },
  enviada:     { cls: 'badge-sent',     label: 'Enviada' },
  em_analise:  { cls: 'badge-analyzing',label: 'Em análise' },
  em_acao:     { cls: 'badge-action',   label: 'Em ação' },
  resolvida:   { cls: 'badge-resolved', label: 'Resolvida' },
};

export function renderHome(container) {
  const user = store.get('user');
  const stats = store.getStats();
  const reports = (store.get('reports') || []).slice(-3).reverse();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';

  container.innerHTML = `
    <div class="screen-content" style="padding-top: 0;">
      <!-- Hero Banner -->
      <div class="home-hero">
        <div class="hero-particles" id="home-particles"></div>
        <div class="hero-content">
          <div class="hero-top">
            <div>
              <p class="hero-greeting">${greeting} 👋</p>
              <h1 class="hero-title">Oceano <span>Alerta</span></h1>
              <p class="hero-sub">ODS 14 · Vida na Água</p>
            </div>
            <button class="header-btn" id="home-profile-btn" aria-label="Perfil">
              <div class="avatar" style="width:38px;height:38px;font-size:1rem;">🌊</div>
            </button>
          </div>

          <!-- Stats row -->
          <div class="stats-row">
            <div class="stat-pill">
              <span class="stat-pill-val">${stats.total}</span>
              <span class="stat-pill-lbl">Total</span>
            </div>
            <div class="stat-pill">
              <span class="stat-pill-val">${stats.sent + stats.analyzing + stats.action + stats.resolved}</span>
              <span class="stat-pill-lbl">Enviadas</span>
            </div>
            <div class="stat-pill stat-pill-action">
              <span class="stat-pill-val">${stats.action}</span>
              <span class="stat-pill-lbl">Em ação</span>
            </div>
            <div class="stat-pill stat-pill-resolved">
              <span class="stat-pill-val">${stats.resolved}</span>
              <span class="stat-pill-lbl">Resolvidas</span>
            </div>
          </div>
        </div>
      </div>

      <!-- CTA Report -->
      <div class="cta-section">
        <button class="btn btn-primary cta-btn" id="home-report-btn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Nova Denúncia
        </button>
        <button class="btn btn-secondary cta-btn-map" id="home-map-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/></svg>
          Ver Mapa
        </button>
      </div>

      <!-- Impact Categories -->
      <div class="section-header" style="margin-top: var(--space-6);">
        <span class="section-title">Tipos de Ocorrência</span>
      </div>
      <div class="category-scroll">
        ${[
          { icon: '🛢️', label: 'Poluição', key: 'poluicao' },
          { icon: '🎣', label: 'Pesca Ilegal', key: 'pesca_ilegal' },
          { icon: '🐢', label: 'Animal Ferido', key: 'animal_ferido' },
          { icon: '🗑️', label: 'Descarte', key: 'descarte_ilegal' },
          { icon: '🌐', label: 'Rede Fantasma', key: 'rede_fantasma' },
          { icon: '🪸', label: 'Corais', key: 'coral_bleaching' },
        ].map(c => `
          <div class="category-chip" data-type="${c.key}">
            <div class="category-icon">${c.icon}</div>
            <span>${c.label}</span>
          </div>
        `).join('')}
      </div>

      <!-- Recent Reports -->
      <div class="section-header" style="margin-top: var(--space-6);">
        <span class="section-title">Denúncias Recentes</span>
        <button class="section-action" id="home-see-all">Ver todas</button>
      </div>

      ${reports.length === 0 ? `
        <div class="empty-state" style="padding: var(--space-8) 0;">
          <div class="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <p class="empty-title">Nenhuma denúncia ainda</p>
          <p class="empty-desc">Faça sua primeira denúncia e ajude a proteger o oceano.</p>
        </div>
      ` : reports.map(r => {
        const st = STATUS_BADGE[r.status] || STATUS_BADGE.pendente;
        return `
          <div class="report-card card interactive" data-id="${r.id}">
            <div class="report-card-header">
              <div class="report-type-icon">${typeIcon(r.type)}</div>
              <div class="report-card-info">
                <span class="report-type-label">${TYPE_LABELS[r.type] || r.type}</span>
                <span class="report-location">${r.location?.address || 'Local não informado'}</span>
              </div>
              <span class="badge ${st.cls}">${st.label}</span>
            </div>
            ${r.description ? `<p class="report-desc">${r.description.substring(0,90)}${r.description.length > 90 ? '…' : ''}</p>` : ''}
            <div class="report-card-footer">
              <span class="report-date">${timeAgo(r.createdAt)}</span>
              ${r.anonymous ? '<span class="report-anon">🕶️ Anônima</span>' : ''}
            </div>
          </div>
        `;
      }).join('')}

      <!-- Education Banner -->
      <div class="edu-banner card card-ocean" style="margin-top:var(--space-6); cursor:pointer;" id="home-edu-btn">
        <div style="display:flex;gap:var(--space-4);align-items:center;">
          <div style="font-size:2.5rem;">📚</div>
          <div>
            <p style="font-weight:700;margin-bottom:4px;">Sabia que…</p>
            <p style="font-size:var(--font-size-sm);color:var(--text-secondary);">8 milhões de toneladas de plástico entram no oceano todo ano. Aprenda como ajudar!</p>
          </div>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ocean-300)" stroke-width="2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>

      <div style="height: var(--space-8)"></div>
    </div>
  `;

  // Styles
  if (!document.getElementById('home-style')) {
    const s = document.createElement('style');
    s.id = 'home-style';
    s.textContent = `
      .home-hero {
        position: relative; overflow: hidden;
        background: linear-gradient(180deg, #020d1a 0%, #0A2342 60%, var(--surface-700) 100%);
        padding: calc(var(--safe-top) + 24px) var(--space-5) var(--space-6);
      }
      .hero-particles { position: absolute; inset: 0; pointer-events: none; }
      .hero-content { position: relative; z-index: 1; }
      .hero-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: var(--space-5); }
      .hero-greeting { font-size: var(--font-size-sm); color: var(--text-tertiary); margin-bottom: 4px; }
      .hero-title { font-size: 2rem; font-weight: 900; letter-spacing: -0.04em; line-height: 1; }
      .hero-title span { background: linear-gradient(135deg, #29B6F6, #4db6ac); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
      .hero-sub { font-size: var(--font-size-xs); color: rgba(41,182,246,0.8); font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; margin-top: 6px; }
      .stats-row { display: flex; gap: var(--space-2); }
      .stat-pill {
        flex: 1; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.1);
        border-radius: var(--radius-lg); padding: var(--space-2) var(--space-3);
        display: flex; flex-direction: column; align-items: center; gap: 2px;
      }
      .stat-pill-action { border-color: rgba(255,112,67,0.3); background: rgba(255,112,67,0.1); }
      .stat-pill-resolved { border-color: rgba(67,160,71,0.3); background: rgba(67,160,71,0.1); }
      .stat-pill-val { font-size: 1.25rem; font-weight: 900; color: var(--ocean-200); line-height: 1; }
      .stat-pill-action .stat-pill-val { color: var(--coral-300); }
      .stat-pill-resolved .stat-pill-val { color: var(--green-300); }
      .stat-pill-lbl { font-size: 9px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-tertiary); font-weight: 600; }
      .cta-section { display: flex; gap: var(--space-3); padding: var(--space-5); }
      .cta-btn { flex: 1; padding: var(--space-4); }
      .cta-btn-map { flex: 0 0 auto; width: auto; padding: var(--space-4) var(--space-5); background: rgba(255,255,255,0.07); border: 1px solid var(--glass-border-strong); }
      .category-scroll { display: flex; gap: var(--space-3); overflow-x: auto; padding-bottom: var(--space-2); scrollbar-width: none; }
      .category-scroll::-webkit-scrollbar { display: none; }
      .category-chip {
        flex-shrink: 0; display: flex; flex-direction: column; align-items: center; gap: 6px;
        background: var(--glass-bg); border: 1px solid var(--glass-border); border-radius: var(--radius-xl);
        padding: var(--space-3) var(--space-4); cursor: pointer; transition: all var(--transition-fast);
        font-size: var(--font-size-xs); color: var(--text-secondary); font-weight: 600;
      }
      .category-chip:hover { background: var(--glass-bg-hover); border-color: var(--ocean-300); color: var(--ocean-200); }
      .category-icon { font-size: 1.5rem; }
      .report-card { margin-bottom: var(--space-3); }
      .report-card-header { display: flex; align-items: center; gap: var(--space-3); margin-bottom: var(--space-3); }
      .report-type-icon { font-size: 1.5rem; flex-shrink: 0; }
      .report-card-info { flex: 1; min-width: 0; }
      .report-type-label { display: block; font-weight: 700; font-size: var(--font-size-sm); }
      .report-location { font-size: var(--font-size-xs); color: var(--text-tertiary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }
      .report-desc { font-size: var(--font-size-sm); color: var(--text-secondary); line-height: 1.5; margin-bottom: var(--space-3); }
      .report-card-footer { display: flex; align-items: center; gap: var(--space-3); }
      .report-date { font-size: var(--font-size-xs); color: var(--text-tertiary); }
      .report-anon { font-size: var(--font-size-xs); color: var(--text-tertiary); }
    `;
    document.head.appendChild(s);
  }

  // Events
  container.querySelector('#home-report-btn')?.addEventListener('click', () => navigate('report'));
  container.querySelector('#home-map-btn')?.addEventListener('click', () => navigate('map'));
  container.querySelector('#home-see-all')?.addEventListener('click', () => navigate('myreports'));
  container.querySelector('#home-profile-btn')?.addEventListener('click', () => navigate('profile'));
  container.querySelector('#home-edu-btn')?.addEventListener('click', () => navigate('education'));

  container.querySelectorAll('.report-card[data-id]').forEach(el => {
    el.addEventListener('click', () => navigate('myreports'));
  });

  container.querySelectorAll('.category-chip').forEach(el => {
    el.addEventListener('click', () => navigate('report'));
  });

  // Particle animation
  animateHomeParticles(container.querySelector('#home-particles'));
}

function typeIcon(type) {
  const icons = { poluicao: '🛢️', pesca_ilegal: '🎣', animal_ferido: '🐢', descarte_ilegal: '🗑️', rede_fantasma: '🌐', coral_bleaching: '🪸', outro: '⚠️' };
  return icons[type] || '⚠️';
}

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}min atrás`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h atrás`;
  const d = Math.floor(h / 24);
  return `${d}d atrás`;
}

function animateHomeParticles(canvas) {
  if (!canvas) return;
  const c = document.createElement('canvas');
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
  canvas.appendChild(c);
  const ctx = c.getContext('2d');
  let W, H, particles = [], running = true;

  function resize() {
    W = c.width = canvas.offsetWidth || 430;
    H = c.height = canvas.offsetHeight || 200;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 20; i++) {
    particles.push({
      x: Math.random() * 430, y: Math.random() * 200,
      r: Math.random() * 1.5 + 0.5,
      dx: (Math.random() - 0.5) * 0.4,
      dy: -Math.random() * 0.5 - 0.1,
      alpha: Math.random() * 0.5 + 0.1,
    });
  }

  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(41,182,246,${p.alpha})`;
      ctx.fill();
      p.x += p.dx; p.y += p.dy;
      if (p.y < 0) { p.y = H; p.x = Math.random() * W; }
    });
    requestAnimationFrame(draw);
  }
  draw();

  const obs = new MutationObserver(() => {
    if (!document.contains(c)) { running = false; obs.disconnect(); }
  });
  obs.observe(document.body, { childList: true, subtree: true });
}
