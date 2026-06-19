/* ============================================================
   OCEANO ALERTA — Splash Screen
   ============================================================ */

import { store } from '../js/store.js';
import { navigate } from '../js/app.js';

export function renderSplash(container) {
  container.innerHTML = `
    <div class="splash-screen">
      <canvas id="splash-canvas"></canvas>
      <div class="splash-content">
        <div class="splash-logo">
          <div class="splash-icon">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="30" fill="rgba(41,182,246,0.15)" stroke="rgba(41,182,246,0.5)" stroke-width="1.5"/>
              <path d="M12 38 Q20 30 28 35 Q36 40 44 30 Q52 20 56 28" stroke="#29B6F6" stroke-width="3" fill="none" stroke-linecap="round"/>
              <path d="M10 44 Q18 36 26 41 Q34 46 42 36 Q50 26 56 34" stroke="rgba(0,137,123,0.7)" stroke-width="2.5" fill="none" stroke-linecap="round"/>
              <ellipse cx="32" cy="24" rx="10" ry="7" fill="rgba(41,182,246,0.3)" stroke="#29B6F6" stroke-width="1.5"/>
              <circle cx="29" cy="23" r="1.5" fill="#29B6F6"/>
              <path d="M42 24 L45 21 L45 27 Z" fill="#29B6F6"/>
            </svg>
          </div>
        </div>
        <div class="splash-brand">
          <h1 class="splash-title">Oceano <span>Alerta</span></h1>
          <p class="splash-tagline">Proteja a vida marinha do Brasil</p>
        </div>
        <div class="splash-ods">
          <div class="ods-badge">
            <span class="ods-number">14</span>
            <span class="ods-label">ODS · Vida na Água</span>
          </div>
        </div>
        <div class="splash-loader">
          <div class="loader-track">
            <div class="loader-fill" id="splash-progress"></div>
          </div>
          <p class="loader-text">Carregando...</p>
        </div>
      </div>
      <div class="wave-container">
        <div class="wave wave-1"></div>
        <div class="wave wave-2"></div>
        <div class="wave wave-3"></div>
      </div>
    </div>
  `;

  const style = document.createElement('style');
  style.textContent = `
    .splash-screen {
      min-height: 100dvh;
      background: linear-gradient(180deg, #020d1a 0%, #041526 40%, #0A2342 100%);
      display: flex; align-items: center; justify-content: center;
      position: relative; overflow: hidden;
    }
    #splash-canvas {
      position: absolute; inset: 0; pointer-events: none;
    }
    .splash-content {
      display: flex; flex-direction: column; align-items: center;
      gap: 28px; z-index: 2; padding: 40px 24px;
      animation: fadeIn 0.6s ease forwards;
    }
    .splash-logo { animation: float 4s ease-in-out infinite; }
    .splash-icon {
      width: 120px; height: 120px;
      background: radial-gradient(circle at 40% 40%, rgba(41,182,246,0.2), rgba(0,137,123,0.1));
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      border: 1.5px solid rgba(41,182,246,0.3);
      box-shadow: 0 0 40px rgba(41,182,246,0.25), 0 0 80px rgba(0,137,123,0.1);
      animation: glowPulse 3s ease-in-out infinite;
    }
    .splash-brand { text-align: center; }
    .splash-title {
      font-size: 2.5rem; font-weight: 900;
      color: white; letter-spacing: -0.04em;
      line-height: 1; margin-bottom: 8px;
    }
    .splash-title span {
      background: linear-gradient(135deg, #29B6F6, #4db6ac);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
    }
    .splash-tagline {
      font-size: 1rem; color: rgba(255,255,255,0.6);
      font-weight: 400; letter-spacing: 0.02em;
    }
    .ods-badge {
      display: flex; align-items: center; gap: 10px;
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.12);
      border-radius: 50px;
      padding: 8px 20px;
      backdrop-filter: blur(8px);
    }
    .ods-number {
      font-size: 1.5rem; font-weight: 900;
      background: linear-gradient(135deg, #29B6F6, #26a69a);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
    }
    .ods-label { font-size: 0.8rem; color: rgba(255,255,255,0.7); font-weight: 600; letter-spacing: 0.05em; }
    .splash-loader { width: 200px; display: flex; flex-direction: column; gap: 10px; align-items: center; }
    .loader-track { width: 100%; height: 3px; background: rgba(255,255,255,0.1); border-radius: 99px; overflow: hidden; }
    .loader-fill { height: 100%; background: linear-gradient(90deg, #29B6F6, #26a69a); border-radius: 99px; width: 0%; transition: width 0.1s linear; }
    .loader-text { font-size: 0.75rem; color: rgba(255,255,255,0.4); font-weight: 500; }
  `;
  document.head.appendChild(style);

  // Animate progress bar
  let progress = 0;
  const fill = container.querySelector('#splash-progress');
  const texts = ['Carregando...', 'Verificando GPS...', 'Conectando ao IBAMA...', 'Pronto!'];
  let textIdx = 0;
  const textEl = container.querySelector('.loader-text');

  const tick = setInterval(() => {
    progress += Math.random() * 12 + 4;
    if (progress >= 100) {
      progress = 100;
      clearInterval(tick);
    }
    if (fill) fill.style.width = `${Math.min(progress, 100)}%`;
    const newIdx = Math.floor((progress / 100) * texts.length);
    if (newIdx !== textIdx && newIdx < texts.length) {
      textIdx = newIdx;
      if (textEl) textEl.textContent = texts[textIdx];
    }
  }, 80);

  // Navigate after splash
  setTimeout(() => {
    const onboardingDone = store.get('onboardingDone');
    navigate(onboardingDone ? 'home' : 'onboarding');
  }, 2800);

  // Particles
  animateParticles(container);
}

function animateParticles(container) {
  const canvas = container.querySelector('#splash-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width  = container.offsetWidth  || window.innerWidth;
    H = canvas.height = container.offsetHeight || window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 35; i++) {
    particles.push({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 2 + 0.5,
      dx: (Math.random() - 0.5) * 0.6,
      dy: -Math.random() * 0.8 - 0.2,
      alpha: Math.random() * 0.6 + 0.2,
      hue: Math.random() > 0.5 ? '41,182,246' : '0,137,123',
    });
  }

  let running = true;
  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue},${p.alpha})`;
      ctx.fill();
      p.x += p.dx; p.y += p.dy;
      if (p.y < 0) { p.y = H; p.x = Math.random() * W; }
    });
    requestAnimationFrame(draw);
  }
  draw();

  // Stop when screen is removed
  const obs = new MutationObserver(() => {
    if (!document.contains(canvas)) { running = false; obs.disconnect(); }
  });
  obs.observe(document.body, { childList: true, subtree: true });
}
