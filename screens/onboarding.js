/* ============================================================
   OCEANO ALERTA — Onboarding Screen
   ============================================================ */

import { store } from '../js/store.js';
import { navigate } from '../js/app.js';
import { notifications } from '../js/notifications.js';

const SLIDES = [
  {
    emoji: '🌊',
    color: 'linear-gradient(135deg, #0A2342, #1565C0)',
    glow: 'rgba(41,182,246,0.4)',
    title: 'Proteja o Oceano',
    subtitle: 'Vida na Água — ODS 14',
    desc: 'O Brasil possui mais de 7.400 km de costa e uma das maiores biodiversidades marinhas do mundo. Juntos podemos protegê-la.',
  },
  {
    emoji: '📸',
    color: 'linear-gradient(135deg, #00251a, #00897B)',
    glow: 'rgba(0,137,123,0.4)',
    title: 'Denuncie com Facilidade',
    subtitle: 'Guiado e rápido',
    desc: 'Registre crimes ambientais marinhos em poucos passos. Fotos, localização GPS e envio direto ao IBAMA.',
  },
  {
    emoji: '🐢',
    color: 'linear-gradient(135deg, #0d1b2a, #1a3048)',
    glow: 'rgba(255,112,67,0.3)',
    title: 'Cada Denúncia Conta',
    subtitle: 'Juntos fazemos diferença',
    desc: 'Suas denúncias são analisadas por órgãos ambientais. Acompanhe o status e veja o impacto das suas ações.',
  },
];

export function renderOnboarding(container) {
  let currentSlide = 0;

  const render = () => {
    const slide = SLIDES[currentSlide];
    const isLast = currentSlide === SLIDES.length - 1;

    container.innerHTML = `
      <div class="onboarding-screen" style="background: ${slide.color}">
        <div class="onboarding-skip">
          ${!isLast ? `<button class="skip-btn" id="ob-skip">Pular</button>` : ''}
        </div>

        <div class="onboarding-hero">
          <div class="hero-glow" style="background: radial-gradient(circle, ${slide.glow} 0%, transparent 70%)"></div>
          <div class="hero-emoji">${slide.emoji}</div>
        </div>

        <div class="onboarding-body">
          <div class="ob-dots">
            ${SLIDES.map((_, i) => `<div class="ob-dot ${i === currentSlide ? 'active' : ''}"></div>`).join('')}
          </div>

          <div class="ob-text">
            <span class="ob-subtitle">${slide.subtitle}</span>
            <h2 class="ob-title">${slide.title}</h2>
            <p class="ob-desc">${slide.desc}</p>
          </div>

          <div class="ob-actions">
            ${isLast ? `
              <button class="btn btn-primary" id="ob-start">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="5 12 19 12"/><polyline points="12 5 19 12 12 19"/></svg>
                Começar agora
              </button>
              <button class="btn btn-secondary" style="margin-top:8px;" id="ob-anon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22"/></svg>
                Entrar anonimamente
              </button>
            ` : `
              <button class="btn btn-primary" id="ob-next">
                Continuar
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="5 12 19 12"/><polyline points="12 5 19 12 12 19"/></svg>
              </button>
            `}
          </div>
        </div>
      </div>
    `;

    // Inject styles once
    if (!document.getElementById('ob-style')) {
      const s = document.createElement('style');
      s.id = 'ob-style';
      s.textContent = `
        .onboarding-screen {
          min-height: 100dvh; display: flex; flex-direction: column;
          transition: background 0.5s ease;
        }
        .onboarding-skip {
          padding: 20px 20px 0; display: flex; justify-content: flex-end; min-height: 44px;
        }
        .skip-btn {
          background: rgba(255,255,255,0.1); border: none; color: rgba(255,255,255,0.7);
          padding: 8px 16px; border-radius: 99px; font-size: 0.875rem;
          font-weight: 600; cursor: pointer; font-family: var(--font-family);
          transition: background 0.2s;
        }
        .skip-btn:hover { background: rgba(255,255,255,0.18); }
        .onboarding-hero {
          flex: 1; display: flex; align-items: center; justify-content: center;
          position: relative; padding: 40px;
        }
        .hero-glow {
          position: absolute; inset: 0; pointer-events: none;
          transition: background 0.5s ease;
        }
        .hero-emoji {
          font-size: 120px; line-height: 1; z-index: 1;
          animation: float 4s ease-in-out infinite, scaleIn 0.5s ease forwards;
          filter: drop-shadow(0 20px 40px rgba(0,0,0,0.4));
        }
        .onboarding-body {
          background: rgba(2, 13, 26, 0.85);
          backdrop-filter: blur(20px);
          border-radius: 32px 32px 0 0;
          border-top: 1px solid rgba(255,255,255,0.12);
          padding: 32px 28px 48px;
          display: flex; flex-direction: column; gap: 24px;
        }
        .ob-dots { display: flex; gap: 8px; justify-content: center; }
        .ob-dot {
          height: 4px; width: 24px; border-radius: 99px;
          background: rgba(255,255,255,0.2);
          transition: all 0.35s cubic-bezier(0.34,1.56,0.64,1);
        }
        .ob-dot.active {
          width: 36px;
          background: linear-gradient(90deg, #29B6F6, #26a69a);
        }
        .ob-subtitle {
          font-size: 0.75rem; color: rgba(41,182,246,0.9);
          font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
          display: block; margin-bottom: 8px;
        }
        .ob-title {
          font-size: 1.875rem; font-weight: 900; color: white;
          letter-spacing: -0.03em; line-height: 1.1; margin-bottom: 12px;
        }
        .ob-desc {
          font-size: 0.9375rem; color: rgba(255,255,255,0.65);
          line-height: 1.65; font-weight: 400;
        }
        .ob-actions { display: flex; flex-direction: column; }
      `;
      document.head.appendChild(s);
    }

    // Events
    container.querySelector('#ob-next')?.addEventListener('click', () => {
      currentSlide++;
      render();
    });

    container.querySelector('#ob-skip')?.addEventListener('click', () => {
      currentSlide = SLIDES.length - 1;
      render();
    });

    container.querySelector('#ob-start')?.addEventListener('click', async () => {
      await finishOnboarding(false);
    });

    container.querySelector('#ob-anon')?.addEventListener('click', async () => {
      await finishOnboarding(true);
    });

    // Swipe support
    let touchStartX = 0;
    container.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    container.addEventListener('touchend', e => {
      const dx = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(dx) > 60) {
        if (dx > 0 && currentSlide < SLIDES.length - 1) { currentSlide++; render(); }
        else if (dx < 0 && currentSlide > 0) { currentSlide--; render(); }
      }
    }, { passive: true });
  };

  render();
}

async function finishOnboarding(anonymous) {
  store.set('onboardingDone', true);
  store.set('user.anonymous', anonymous);
  await notifications.request();
  navigate('home');
}
