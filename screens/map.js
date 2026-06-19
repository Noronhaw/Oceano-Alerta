/* ============================================================
   OCEANO ALERTA — Map Screen
   ============================================================ */

import { api } from '../js/api.js';
import { navigate } from '../js/app.js';
import { showToast } from '../js/notifications.js';

const TYPE_ICONS = {
  poluicao: '🛢️', pesca_ilegal: '🎣', animal_ferido: '🐢',
  descarte_ilegal: '🗑️', rede_fantasma: '🌐', coral_bleaching: '🪸', outro: '⚠️',
};

const PRIORITY_COLORS = {
  alta: '#FF7043', media: '#FFB300', baixa: '#26a69a',
};

export function renderMap(container) {
  container.innerHTML = `
    <div id="map-container" style="position:relative;">
      <div id="leaflet-map" style="width:100%;height:calc(100dvh - 60px - 64px);"></div>
      <div class="map-legend">
        <div class="legend-item"><span style="color:#FF7043">●</span> Alta</div>
        <div class="legend-item"><span style="color:#FFB300">●</span> Média</div>
        <div class="legend-item"><span style="color:#26a69a">●</span> Baixa</div>
      </div>
      <button class="map-fab" id="map-report-btn" aria-label="Nova denúncia">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>
    </div>
  `;

  if (!document.getElementById('map-style')) {
    const s = document.createElement('style');
    s.id = 'map-style';
    s.textContent = `
      .map-legend {
        position: absolute; bottom: 80px; left: 12px; z-index: 500;
        background: rgba(4,15,29,0.9); backdrop-filter: blur(8px);
        border: 1px solid var(--glass-border); border-radius: var(--radius-lg);
        padding: var(--space-2) var(--space-3); display: flex; flex-direction: column; gap: 4px;
      }
      .legend-item { font-size: var(--font-size-xs); color: var(--text-secondary); font-weight: 600; display: flex; align-items: center; gap: 6px; }
      .map-fab {
        position: absolute; bottom: 80px; right: 12px; z-index: 500;
        width: 52px; height: 52px; border-radius: 50%;
        background: linear-gradient(135deg, var(--ocean-400), var(--sea-500));
        box-shadow: var(--shadow-glow-blue), var(--shadow-lg);
        border: none; cursor: pointer; display: flex; align-items: center; justify-content: center;
        transition: transform var(--transition-spring);
      }
      .map-fab:active { transform: scale(0.92); }
      .custom-marker { border-radius: 50%; border: 2px solid rgba(255,255,255,0.4); display: flex; align-items: center; justify-content: center; font-size: 1rem; }
      .leaflet-popup-content { margin: 8px 12px; }
      .popup-type { font-weight: 700; font-size: 14px; margin-bottom: 4px; }
      .popup-loc { font-size: 12px; opacity: 0.7; margin-bottom: 4px; }
      .popup-desc { font-size: 12px; opacity: 0.8; }
    `;
    document.head.appendChild(s);
  }

  container.querySelector('#map-report-btn')?.addEventListener('click', () => navigate('report'));

  // Initialize map after DOM is ready
  requestAnimationFrame(() => {
    initLeafletMap(container);
  });
}

async function initLeafletMap(container) {
  const mapEl = container.querySelector('#leaflet-map');
  if (!mapEl || !window.L) {
    showToast('Mapa não disponível (requer internet)', 'warning');
    return;
  }

  // Brazil center
  const map = L.map(mapEl, {
    center: [-15.0, -50.0],
    zoom: 4,
    zoomControl: true,
    attributionControl: false,
  });

  // Dark tile layer
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    maxZoom: 18,
    attribution: '© OpenStreetMap © CARTO',
  }).addTo(map);

  L.control.attribution({ position: 'bottomright', prefix: '© OSM © CARTO' }).addTo(map);

  // Load reports
  try {
    const res = await api.getMapReports();
    const reports = res.data || [];

    reports.forEach(r => {
      if (!r.location?.lat || !r.location?.lng) return;

      const color = PRIORITY_COLORS[r.priority] || '#29B6F6';
      const icon = TYPE_ICONS[r.type] || '⚠️';

      const markerIcon = L.divIcon({
        className: 'custom-marker',
        html: `<div style="width:32px;height:32px;background:${color}22;border:2px solid ${color};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1rem;box-shadow:0 0 8px ${color}66;">${icon}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -18],
      });

      const popup = `
        <div style="min-width:160px;">
          <div class="popup-type">${icon} ${(r.type || '').replace(/_/g, ' ')}</div>
          <div class="popup-loc">📍 ${r.location.address || `${r.location.lat.toFixed(3)}, ${r.location.lng.toFixed(3)}`}</div>
          ${r.description ? `<div class="popup-desc">${r.description.substring(0, 80)}</div>` : ''}
          <div style="margin-top:6px;font-size:11px;opacity:0.6;">${new Date(r.createdAt).toLocaleDateString('pt-BR')}</div>
        </div>
      `;

      L.marker([r.location.lat, r.location.lng], { icon: markerIcon })
        .addTo(map)
        .bindPopup(popup);
    });

    if (reports.length > 0) {
      showToast(`${reports.length} ocorrências no mapa`, 'info', 2000);
    }
  } catch (err) {
    console.warn('Map load error:', err);
  }
}
