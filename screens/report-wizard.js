/* ============================================================
   OCEANO ALERTA — Report Wizard Screen
   ============================================================ */

import { store } from '../js/store.js';
import { navigate } from '../js/app.js';
import { api } from '../js/api.js';
import { showToast } from '../js/notifications.js';
import { getCurrentLocation } from '../js/geolocation.js';

const TYPES = [
  { key: 'poluicao',       icon: '🛢️', label: 'Poluição Marinha',    desc: 'Óleo, químicos, esgotos' },
  { key: 'pesca_ilegal',   icon: '🎣', label: 'Pesca Ilegal',         desc: 'Redes ilegais, arrasto' },
  { key: 'animal_ferido',  icon: '🐢', label: 'Animal Ferido',        desc: 'Encalhado ou preso em rede' },
  { key: 'descarte_ilegal',icon: '🗑️', label: 'Descarte Ilegal',     desc: 'Lixo, resíduos na praia' },
  { key: 'rede_fantasma',  icon: '🌐', label: 'Rede Fantasma',        desc: 'Rede abandonada à deriva' },
  { key: 'coral_bleaching',icon: '🪸', label: 'Branqueamento',        desc: 'Corais brancos ou mortos' },
  { key: 'outro',          icon: '⚠️', label: 'Outro',               desc: 'Outros crimes ambientais' },
];

const PRIORITIES = [
  { key: 'alta',  icon: '🔴', label: 'Alta',  desc: 'Risco imediato à vida' },
  { key: 'media', icon: '🟡', label: 'Média', desc: 'Situação grave mas estável' },
  { key: 'baixa', icon: '🟢', label: 'Baixa', desc: 'Impacto moderado' },
];

export function renderReportWizard(container) {
  let step = 1;
  const totalSteps = 4;
  const data = { type: null, priority: null, description: '', location: null, anonymous: false, media: [] };

  const render = () => {
    container.innerHTML = `
      <div class="wizard-wrap">
        <!-- Header -->
        <div class="wizard-header">
          <button class="header-btn" id="wiz-back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <div class="wizard-progress-wrap">
            <div class="wizard-step-label">Passo ${step} de ${totalSteps}</div>
            <div class="progress-bar-wrap"><div class="progress-bar" style="width:${(step/totalSteps)*100}%"></div></div>
          </div>
          <div style="width:38px"></div>
        </div>

        <!-- Content -->
        <div class="wizard-body">
          ${step === 1 ? renderStep1(data) : ''}
          ${step === 2 ? renderStep2(data) : ''}
          ${step === 3 ? renderStep3(data) : ''}
          ${step === 4 ? renderStep4(data) : ''}
        </div>
      </div>
    `;

    injectWizardStyles();
    bindWizardEvents(container, step, data, goNext, goBack);
  };

  const goNext = () => {
    if (step === 1 && !data.type) { showToast('Selecione o tipo de ocorrência', 'warning'); return; }
    if (step === 2 && !data.priority) { showToast('Selecione a prioridade', 'warning'); return; }
    if (step < totalSteps) { step++; render(); }
  };

  const goBack = () => {
    if (step > 1) { step--; render(); }
    else { navigate('home'); }
  };

  render();
}

function renderStep1(data) {
  return `
    <div class="wizard-step">
      <h2 class="wiz-title">Qual o tipo de ocorrência?</h2>
      <p class="wiz-desc">Selecione a categoria que melhor descreve o problema encontrado.</p>
      <div class="option-grid" id="type-grid">
        ${TYPES.map(t => `
          <div class="option-card ${data.type === t.key ? 'selected' : ''}" data-type="${t.key}">
            <div class="option-icon">${t.icon}</div>
            <div class="option-label">${t.label}</div>
          </div>
        `).join('')}
      </div>
      <button class="btn btn-primary" style="margin-top:var(--space-5);" id="wiz-next1">Continuar →</button>
    </div>
  `;
}

function renderStep2(data) {
  return `
    <div class="wizard-step">
      <h2 class="wiz-title">Qual a prioridade?</h2>
      <p class="wiz-desc">Avalie o nível de urgência da situação que você está reportando.</p>
      <div class="priority-list" id="priority-list">
        ${PRIORITIES.map(p => `
          <div class="priority-card ${data.priority === p.key ? 'selected' : ''}" data-priority="${p.key}">
            <span style="font-size:1.5rem">${p.icon}</span>
            <div>
              <div style="font-weight:700">${p.label}</div>
              <div style="font-size:var(--font-size-sm);color:var(--text-secondary)">${p.desc}</div>
            </div>
          </div>
        `).join('')}
      </div>
      <button class="btn btn-primary" style="margin-top:var(--space-5);" id="wiz-next2">Continuar →</button>
    </div>
  `;
}

function renderStep3(data) {
  return `
    <div class="wizard-step">
      <h2 class="wiz-title">Descreva a ocorrência</h2>
      <p class="wiz-desc">Adicione detalhes e localização para facilitar a ação das autoridades.</p>

      <div class="form-group" style="margin-bottom:var(--space-4);">
        <label class="form-label">Descrição</label>
        <textarea class="form-textarea" id="wiz-desc-input" placeholder="Ex: Derramamento de óleo próximo às pedras, área com manchas escuras de aprox. 50m²..." rows="4">${data.description}</textarea>
      </div>

      <div class="form-group" style="margin-bottom:var(--space-4);">
        <label class="form-label">Localização</label>
        <button class="btn btn-secondary" id="wiz-location-btn" style="margin-bottom:var(--space-2);">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
          </svg>
          ${data.location ? '📍 ' + (data.location.address || `${data.location.lat.toFixed(4)}, ${data.location.lng.toFixed(4)}`) : 'Usar minha localização GPS'}
        </button>
        <input class="form-input" id="wiz-location-text" placeholder="Ou descreva o local (ex: Praia de Ipanema, RJ)" value="${data.location?.address || ''}" />
      </div>

      <div class="form-group">
        <label class="form-label">Privacidade</label>
        <div class="switch-row" style="padding:0">
          <div>
            <div class="switch-label">Denúncia anônima</div>
            <div class="switch-desc">Seu nome não será exibido</div>
          </div>
          <button class="toggle ${data.anonymous ? 'on' : ''}" id="wiz-anon-toggle"></button>
        </div>
      </div>

      <button class="btn btn-primary" style="margin-top:var(--space-5);" id="wiz-next3">Continuar →</button>
    </div>
  `;
}

function renderStep4(data) {
  const type = TYPES.find(t => t.key === data.type);
  const priority = PRIORITIES.find(p => p.key === data.priority);
  return `
    <div class="wizard-step">
      <h2 class="wiz-title">Confirmar Denúncia</h2>
      <p class="wiz-desc">Revise as informações antes de enviar ao IBAMA.</p>

      <div class="confirm-card">
        <div class="confirm-row">
          <span class="confirm-icon">${type?.icon || '⚠️'}</span>
          <div>
            <div class="confirm-field-label">Tipo</div>
            <div class="confirm-field-val">${type?.label || data.type}</div>
          </div>
        </div>
        <div class="divider"></div>
        <div class="confirm-row">
          <span class="confirm-icon">${priority?.icon || '🟡'}</span>
          <div>
            <div class="confirm-field-label">Prioridade</div>
            <div class="confirm-field-val">${priority?.label || data.priority}</div>
          </div>
        </div>
        <div class="divider"></div>
        <div class="confirm-row">
          <span class="confirm-icon">📍</span>
          <div>
            <div class="confirm-field-label">Local</div>
            <div class="confirm-field-val">${data.location?.address || 'Não informado'}</div>
          </div>
        </div>
        ${data.description ? `
          <div class="divider"></div>
          <div class="confirm-row" style="align-items:flex-start">
            <span class="confirm-icon">📝</span>
            <div>
              <div class="confirm-field-label">Descrição</div>
              <div class="confirm-field-val" style="font-size:var(--font-size-sm);color:var(--text-secondary)">${data.description}</div>
            </div>
          </div>
        ` : ''}
        <div class="divider"></div>
        <div class="confirm-row">
          <span class="confirm-icon">${data.anonymous ? '🕶️' : '👤'}</span>
          <div>
            <div class="confirm-field-label">Identidade</div>
            <div class="confirm-field-val">${data.anonymous ? 'Anônima' : 'Identificada'}</div>
          </div>
        </div>
      </div>

      <div class="ibama-badge">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
        Enviado diretamente ao sistema IBAMA
      </div>

      <button class="btn btn-primary" id="wiz-submit">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
        Enviar Denúncia
      </button>
      <button class="btn btn-secondary" id="wiz-edit" style="margin-top:var(--space-3)">Editar</button>
    </div>
  `;
}

function bindWizardEvents(container, step, data, goNext, goBack) {
  container.querySelector('#wiz-back')?.addEventListener('click', goBack);

  if (step === 1) {
    container.querySelectorAll('[data-type]').forEach(el => {
      el.addEventListener('click', () => {
        container.querySelectorAll('[data-type]').forEach(e => e.classList.remove('selected'));
        el.classList.add('selected');
        data.type = el.dataset.type;
      });
    });
    container.querySelector('#wiz-next1')?.addEventListener('click', goNext);
  }

  if (step === 2) {
    container.querySelectorAll('[data-priority]').forEach(el => {
      el.addEventListener('click', () => {
        container.querySelectorAll('[data-priority]').forEach(e => e.classList.remove('selected'));
        el.classList.add('selected');
        data.priority = el.dataset.priority;
      });
    });
    container.querySelector('#wiz-next2')?.addEventListener('click', goNext);
  }

  if (step === 3) {
    const descInput = container.querySelector('#wiz-desc-input');
    descInput?.addEventListener('input', () => { data.description = descInput.value; });

    const locText = container.querySelector('#wiz-location-text');
    locText?.addEventListener('input', () => {
      if (!data.location) data.location = {};
      data.location.address = locText.value;
    });

    container.querySelector('#wiz-location-btn')?.addEventListener('click', async () => {
      const btn = container.querySelector('#wiz-location-btn');
      btn.textContent = '📡 Obtendo GPS...';
      btn.disabled = true;
      try {
        const pos = await getCurrentLocation();
        data.location = { lat: pos.lat, lng: pos.lng, address: `${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}` };
        btn.innerHTML = `📍 ${data.location.address}`;
        if (locText) locText.value = data.location.address;
        showToast('Localização obtida com sucesso!', 'success');
      } catch {
        showToast('Não foi possível obter localização', 'warning');
        btn.textContent = 'Tentar novamente';
      }
      btn.disabled = false;
    });

    const anonBtn = container.querySelector('#wiz-anon-toggle');
    anonBtn?.addEventListener('click', () => {
      data.anonymous = !data.anonymous;
      anonBtn.classList.toggle('on', data.anonymous);
    });

    container.querySelector('#wiz-next3')?.addEventListener('click', () => {
      data.description = descInput?.value || '';
      if (locText?.value && !data.location) data.location = { address: locText.value };
      goNext();
    });
  }

  if (step === 4) {
    container.querySelector('#wiz-edit')?.addEventListener('click', goBack);
    container.querySelector('#wiz-submit')?.addEventListener('click', async () => {
      const btn = container.querySelector('#wiz-submit');
      btn.disabled = true;
      btn.innerHTML = `<svg class="spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 12a9 9 0 11-6.219-8.56"/></svg> Enviando...`;

      const report = store.addReport({
        type: data.type,
        priority: data.priority,
        description: data.description,
        location: data.location || { address: 'Não informado', lat: null, lng: null },
        anonymous: data.anonymous,
        media: [],
      });

      if (navigator.onLine) {
        try {
          const res = await api.submitReport(report);
          if (res.ok) {
            showToast(`✅ Denúncia enviada! Protocolo: ${res.data?.protocol || 'N/A'}`, 'success', 5000);
          } else {
            showToast('Salvo localmente. Será enviado quando online.', 'info');
          }
        } catch {
          showToast('Salvo localmente. Será enviado quando online.', 'info');
        }
      } else {
        showToast('Salvo offline. Será enviado quando conectado.', 'info');
      }

      navigate('myreports');
    });
  }
}

function injectWizardStyles() {
  if (document.getElementById('wizard-style')) return;
  const s = document.createElement('style');
  s.id = 'wizard-style';
  s.textContent = `
    .wizard-wrap { display: flex; flex-direction: column; min-height: 100dvh; background: var(--surface-700); }
    .wizard-header {
      display: flex; align-items: center; gap: var(--space-3);
      padding: calc(var(--safe-top) + 16px) var(--space-5) var(--space-4);
      background: rgba(7,22,39,0.85); backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--glass-border); position: sticky; top: 0; z-index: 10;
    }
    .wizard-progress-wrap { flex: 1; }
    .wizard-step-label { font-size: var(--font-size-xs); color: var(--text-tertiary); font-weight: 600; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.05em; }
    .wizard-body { flex: 1; padding: var(--space-5); overflow-y: auto; }
    .wizard-step { display: flex; flex-direction: column; }
    .wiz-title { font-size: var(--font-size-xl); font-weight: 800; letter-spacing: -0.03em; margin-bottom: var(--space-2); }
    .wiz-desc { font-size: var(--font-size-sm); color: var(--text-secondary); margin-bottom: var(--space-5); line-height: 1.6; }
    .priority-list { display: flex; flex-direction: column; gap: var(--space-3); }
    .priority-card {
      display: flex; align-items: center; gap: var(--space-4);
      background: var(--glass-bg); border: 2px solid var(--glass-border);
      border-radius: var(--radius-xl); padding: var(--space-4); cursor: pointer;
      transition: all var(--transition-spring);
    }
    .priority-card:hover { background: var(--glass-bg-hover); }
    .priority-card.selected { border-color: var(--ocean-300); background: rgba(41,182,246,0.1); }
    .priority-card:active { transform: scale(0.98); }
    .confirm-card { background: var(--glass-bg); border: 1px solid var(--glass-border); border-radius: var(--radius-xl); padding: var(--space-5); margin-bottom: var(--space-4); }
    .confirm-row { display: flex; align-items: center; gap: var(--space-4); padding: var(--space-2) 0; }
    .confirm-icon { font-size: 1.25rem; flex-shrink: 0; width: 32px; text-align: center; }
    .confirm-field-label { font-size: var(--font-size-xs); color: var(--text-tertiary); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; margin-bottom: 2px; }
    .confirm-field-val { font-size: var(--font-size-sm); font-weight: 600; }
    .ibama-badge {
      display: flex; align-items: center; gap: var(--space-2);
      background: rgba(0,137,123,0.1); border: 1px solid rgba(0,137,123,0.25);
      border-radius: var(--radius-full); padding: var(--space-2) var(--space-4);
      font-size: var(--font-size-xs); color: var(--sea-300); font-weight: 600;
      margin-bottom: var(--space-5);
    }
    .spin { animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `;
  document.head.appendChild(s);
}
