/* ============================================================
   OCEANO ALERTA — App Router & Initialization
   ============================================================ */

import { store } from './store.js';
import { showToast } from './notifications.js';
import { api } from './api.js';
import { renderSplash } from '../screens/splash.js';
import { renderOnboarding } from '../screens/onboarding.js';
import { renderHome } from '../screens/home.js';
import { renderReportWizard } from '../screens/report-wizard.js';
import { renderMyReports } from '../screens/my-reports.js';
import { renderMap } from '../screens/map.js';
import { renderEducation } from '../screens/education.js';
import { renderProfile } from '../screens/profile.js';
import { renderSettings } from '../screens/settings.js';

// ── Route definitions ────────────────────────────────────
const ROUTES = {
  splash:    { render: renderSplash,       hasNav: false, hasHeader: false },
  onboarding:{ render: renderOnboarding,   hasNav: false, hasHeader: false },
  home:      { render: renderHome,         hasNav: true,  hasHeader: false, navIndex: 0 },
  report:    { render: renderReportWizard, hasNav: false, hasHeader: false },
  myreports: { render: renderMyReports,    hasNav: true,  hasHeader: true,  navIndex: 1, title: 'Minhas Denúncias' },
  map:       { render: renderMap,          hasNav: true,  hasHeader: true,  navIndex: 3, title: 'Mapa de Ocorrências' },
  education: { render: renderEducation,    hasNav: true,  hasHeader: true,  navIndex: 4, title: 'Educação Ambiental' },
  profile:   { render: renderProfile,      hasNav: true,  hasHeader: true,  navIndex: -1, title: 'Meu Perfil' },
  settings:  { render: renderSettings,     hasNav: true,  hasHeader: true,  navIndex: -1, title: 'Configurações' },
};

let currentScreen = null;

// ── Router ───────────────────────────────────────────────
export function navigate(screenName, params = {}) {
  const route = ROUTES[screenName];
  if (!route) { console.warn('Route not found:', screenName); return; }

  const app = document.getElementById('app');

  // Remove existing active screen
  const existing = app.querySelector('.screen.active');
  if (existing) {
    existing.classList.remove('active');
    existing.classList.add('exit-left');
    setTimeout(() => existing.remove(), 350);
  }

  // Create new screen
  const screen = document.createElement('div');
  screen.className = 'screen';
  screen.dataset.screen = screenName;
  app.appendChild(screen);

  // Render content
  route.render(screen, params);

  // Toggle nav & header
  const nav = document.getElementById('bottom-nav');
  const header = document.getElementById('app-header');
  if (nav) nav.style.display = route.hasNav ? 'flex' : 'none';
  if (header) {
    if (route.hasHeader) {
      header.style.display = 'flex';
      const titleEl = header.querySelector('h1');
      if (titleEl) titleEl.textContent = route.title || 'Oceano Alerta';
    } else {
      header.style.display = 'none';
    }
  }

  // Update nav active state
  if (route.hasNav && route.navIndex >= 0) {
    document.querySelectorAll('.nav-item').forEach((item, i) => {
      item.classList.toggle('active', i === route.navIndex);
    });
  }

  // Activate screen
  requestAnimationFrame(() => {
    requestAnimationFrame(() => { screen.classList.add('active'); });
  });

  currentScreen = screenName;
  history.pushState({ screen: screenName }, '', `#${screenName}`);
}

export function getCurrentScreen() { return currentScreen; }

// ── Bottom Navigation ─────────────────────────────────────
function buildNav() {
  const nav = document.createElement('nav');
  nav.id = 'bottom-nav';
  nav.className = 'bottom-nav';
  nav.style.display = 'none';
  nav.innerHTML = `
    <button class="nav-item" data-nav="home" aria-label="Início">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
      <span>Início</span>
    </button>
    <button class="nav-item" data-nav="myreports" aria-label="Denúncias">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
      </svg>
      <span>Denúncias</span>
    </button>
    <div class="nav-item nav-item-center" aria-label="Nova denúncia">
      <button class="nav-fab" data-nav="report" aria-label="Nova denúncia">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>
      <span>Denunciar</span>
    </div>
    <button class="nav-item" data-nav="map" aria-label="Mapa">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
        <line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>
      </svg>
      <span>Mapa</span>
    </button>
    <button class="nav-item" data-nav="education" aria-label="Educação">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/>
      </svg>
      <span>Aprender</span>
    </button>
  `;

  nav.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-nav]');
    if (btn) navigate(btn.dataset.nav);
  });

  return nav;
}

// ── App Header ────────────────────────────────────────────
function buildHeader() {
  const header = document.createElement('header');
  header.id = 'app-header';
  header.className = 'app-header';
  header.style.display = 'none';
  header.innerHTML = `
    <button class="header-btn" id="header-back" aria-label="Voltar">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
        <polyline points="15 18 9 12 15 6"/>
      </svg>
    </button>
    <h1>Oceano Alerta</h1>
    <button class="header-btn" id="header-profile" aria-label="Perfil">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
      </svg>
    </button>
  `;

  header.querySelector('#header-back').addEventListener('click', () => {
    if (history.length > 1) history.back();
    else navigate('home');
  });
  header.querySelector('#header-profile').addEventListener('click', () => navigate('profile'));

  return header;
}

// ── Offline Banner ────────────────────────────────────────
function buildOfflineBanner() {
  const banner = document.createElement('div');
  banner.id = 'offline-banner';
  banner.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
      <line x1="1" y1="1" x2="23" y2="23"/>
      <path d="M16.72 11.06A10.94 10.94 0 0119 12.55M5 12.55a10.94 10.94 0 015.17-2.39M10.71 5.05A16 16 0 0122.56 9M1.42 9a15.91 15.91 0 014.7-2.88M8.53 16.11a6 6 0 016.95 0M12 20h.01"/>
    </svg>
    Modo offline — denúncias serão salvas localmente
  `;
  return banner;
}

// ── Sync listeners ────────────────────────────────────────
function setupSyncListeners() {
  window.addEventListener('sync-started', (e) => {
    showToast(`Sincronizando ${e.detail.count} denúncia(s)...`, 'info', 3000);
  });
  window.addEventListener('sync-complete', (e) => {
    const success = e.detail.filter(r => r.success).length;
    if (success > 0) showToast(`${success} denúncia(s) enviada(s) ao IBAMA!`, 'success');
  });
  window.addEventListener('online', () => {
    const banner = document.getElementById('offline-banner');
    if (banner) banner.classList.remove('show');
  });
  window.addEventListener('offline', () => {
    const banner = document.getElementById('offline-banner');
    if (banner) banner.classList.add('show');
  });
  window.addEventListener('report-status-update', (e) => {
    const labels = { em_analise: 'Em análise', em_acao: 'Em ação' };
    showToast(`Denúncia atualizada: ${labels[e.detail.status] || e.detail.status}`, 'info');
  });
}

// ── Back button / hash ────────────────────────────────────
window.addEventListener('popstate', (e) => {
  const screen = e.state?.screen || 'home';
  if (ROUTES[screen]) navigate(screen);
});

// ── Service Worker Registration ───────────────────────────
async function registerSW() {
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('./sw.js');
      navigator.serviceWorker.addEventListener('message', (e) => {
        if (e.data?.type === 'SYNC_REQUESTED') api.syncPendingReports();
      });
    } catch (err) {
      console.warn('SW registration failed:', err);
    }
  }
}

// ── Main Init ─────────────────────────────────────────────
export async function init() {
  const app = document.getElementById('app');

  // Build shell
  const offlineBanner = buildOfflineBanner();
  const header = buildHeader();
  const nav = buildNav();
  const toastContainer = document.createElement('div');
  toastContainer.id = 'toast-container';

  app.appendChild(offlineBanner);
  app.appendChild(header);
  app.appendChild(nav);
  document.body.appendChild(toastContainer);

  // Initial offline state
  if (!navigator.onLine) {
    offlineBanner.classList.add('show');
  }

  setupSyncListeners();
  await registerSW();

  // Route to correct initial screen
  const onboardingDone = store.get('onboardingDone');
  if (!onboardingDone) {
    navigate('splash');
  } else {
    const hash = window.location.hash.replace('#', '');
    navigate(ROUTES[hash] ? hash : 'home');
  }
}
