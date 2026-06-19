/* ============================================================
   OCEANO ALERTA — Education Screen
   ============================================================ */

import { navigate } from '../js/app.js';

const ARTICLES = [
  {
    id: 'plastico',
    emoji: '♻️',
    category: 'Poluição',
    title: 'Plástico nos Oceanos',
    subtitle: 'Um problema global de proporções imensas',
    color: 'linear-gradient(135deg, #0A2342, #1565C0)',
    readTime: '3 min',
    content: `
      <p>Aproximadamente <strong>8 milhões de toneladas</strong> de plástico entram nos oceanos a cada ano. Isso equivale a despejar um caminhão de lixo a cada minuto.</p>
      <h3>Impactos na Vida Marinha</h3>
      <ul>
        <li>Mais de 1 milhão de aves marinhas morrem por ingestão de plástico anualmente</li>
        <li>700+ espécies de animais marinhos já foram afetadas por resíduos plásticos</li>
        <li>Microplásticos foram encontrados até nas fossas mais profundas do oceano</li>
      </ul>
      <h3>O Que Você Pode Fazer</h3>
      <ul>
        <li>Recuse plásticos descartáveis como canudos e sacolas</li>
        <li>Participe de mutirões de limpeza de praias</li>
        <li>Denuncie descarte irregular pelo Oceano Alerta</li>
        <li>Prefira produtos com embalagem reciclável</li>
      </ul>
    `,
  },
  {
    id: 'corais',
    emoji: '🪸',
    category: 'Ecossistemas',
    title: 'Branqueamento dos Corais',
    subtitle: 'A floresta tropical do oceano em perigo',
    color: 'linear-gradient(135deg, #1a0a2e, #7B1FA2)',
    readTime: '4 min',
    content: `
      <p>Os recifes de coral cobrem menos de <strong>1% do fundo oceânico</strong>, mas abrigam <strong>25% de todas as espécies marinhas</strong>.</p>
      <h3>O Que é o Branqueamento?</h3>
      <p>Quando a temperatura da água sobe, os corais expulsam as algas simbióticas que vivem em seus tecidos, tornando-se brancos e vulneráveis à morte.</p>
      <h3>Causas</h3>
      <ul>
        <li>Aquecimento global e aumento da temperatura oceânica</li>
        <li>Acidificação do oceano por absorção de CO₂</li>
        <li>Poluição por escoamento agrícola</li>
        <li>Turismo predatório e pesca com explosivos</li>
      </ul>
      <h3>Situação no Brasil</h3>
      <p>O Banco dos Abrolhos (BA) é o maior recife de coral do Atlântico Sul. Já sofreu eventos significativos de branqueamento em anos recentes.</p>
    `,
  },
  {
    id: 'tartarugas',
    emoji: '🐢',
    category: 'Espécies Ameaçadas',
    title: 'Tartarugas Marinhas',
    subtitle: 'Navegando pelos mares há 100 milhões de anos',
    color: 'linear-gradient(135deg, #00251a, #00897B)',
    readTime: '3 min',
    content: `
      <p>As tartarugas marinhas existem há mais de <strong>100 milhões de anos</strong>, mas hoje 6 das 7 espécies estão ameaçadas de extinção.</p>
      <h3>Principais Ameaças</h3>
      <ul>
        <li><strong>Pesca incidental:</strong> captura acidental em redes de pesca</li>
        <li><strong>Poluição:</strong> ingestão de plástico confundido com água-viva</li>
        <li><strong>Destruição de habitat:</strong> perturbação de praias de desova</li>
        <li><strong>Aquecimento global:</strong> afeta a proporção sexual dos filhotes</li>
      </ul>
      <h3>Como Ajudar</h3>
      <ul>
        <li>Nunca perturbe tartarugas na praia ou no mar</li>
        <li>Reduza o uso de plástico, especialmente canudos</li>
        <li>Apoie o Projeto TAMAR (maior programa de conservação do mundo)</li>
        <li>Denuncie redes ilegais e animais feridos pelo app</li>
      </ul>
    `,
  },
  {
    id: 'pesca-ilegal',
    emoji: '🎣',
    category: 'Crime Ambiental',
    title: 'Pesca Ilegal no Brasil',
    subtitle: 'Uma ameaça silenciosa aos nossos mares',
    color: 'linear-gradient(135deg, #1a0d00, #E65100)',
    readTime: '5 min',
    content: `
      <p>O Brasil perde bilhões por ano com a <strong>pesca ilegal, não declarada e não regulamentada (INDR)</strong>. Nossos 7.400km de costa são altamente vulneráveis.</p>
      <h3>Tipos de Pesca Ilegal</h3>
      <ul>
        <li><strong>Redes de arrasto:</strong> destroem o fundo marinho e capturam espécies não-alvo</li>
        <li><strong>Pesca em áreas protegidas:</strong> em épocas de defeso ou em santuários marinhos</li>
        <li><strong>Redes fantasma:</strong> redes abandonadas que continuam pescando indefinidamente</li>
        <li><strong>Pesca com explosivos ou veneno:</strong> destrói ecossistemas inteiros</li>
      </ul>
      <h3>O Que Fazer ao Encontrar</h3>
      <ul>
        <li>Registre fotos e vídeos com segurança</li>
        <li>Anote horário, local e descrição da embarcação</li>
        <li>Denuncie pelo Oceano Alerta (vai direto ao IBAMA)</li>
        <li>Ligue para a Marinha: 185</li>
      </ul>
    `,
  },
  {
    id: 'ods14',
    emoji: '🌊',
    category: 'ODS 14',
    title: 'Vida na Água — ODS 14',
    subtitle: 'Objetivos de Desenvolvimento Sustentável da ONU',
    color: 'linear-gradient(135deg, #020d1a, #0A2342)',
    readTime: '4 min',
    content: `
      <p>O <strong>Objetivo de Desenvolvimento Sustentável 14</strong> da ONU busca conservar e usar de forma sustentável os oceanos, mares e recursos marinhos.</p>
      <h3>Metas do ODS 14 para 2030</h3>
      <ul>
        <li>Reduzir significativamente a poluição marinha</li>
        <li>Gerir e proteger os ecossistemas marinhos e costeiros</li>
        <li>Minimizar os impactos da acidificação dos oceanos</li>
        <li>Acabar com a pesca excessiva, ilegal e destrutiva</li>
        <li>Conservar pelo menos 10% das zonas costeiras e marinhas</li>
      </ul>
      <h3>O Brasil e o ODS 14</h3>
      <p>O Brasil possui a maior extensão de costa do Atlântico Sul. O país tem papel fundamental na preservação dos oceanos do hemisfério sul.</p>
      <h3>Como o Oceano Alerta Contribui</h3>
      <p>Cada denúncia feita através do app ajuda as autoridades a agir mais rapidamente, contribuindo diretamente para as metas do ODS 14.</p>
    `,
  },
];

export function renderEducation(container) {
  container.innerHTML = `
    <div class="screen-content">
      <!-- Hero -->
      <div class="edu-hero">
        <div class="edu-hero-bg"></div>
        <div class="edu-hero-content">
          <span style="font-size:2.5rem;">📚</span>
          <h2 style="font-size:1.5rem;font-weight:800;letter-spacing:-0.03em;margin:8px 0 4px;">Educação Ambiental</h2>
          <p style="font-size:var(--font-size-sm);color:var(--text-secondary);">Aprenda sobre a vida marinha e como protegê-la</p>
        </div>
      </div>

      <!-- ODS Badge -->
      <div class="ods-banner">
        <div style="font-size:1.75rem;font-weight:900;background:linear-gradient(135deg,#29B6F6,#26a69a);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;">14</div>
        <div>
          <div style="font-weight:700;font-size:var(--font-size-sm);">ODS 14 · Vida na Água</div>
          <div style="font-size:var(--font-size-xs);color:var(--text-secondary);">Objetivos de Desenvolvimento Sustentável — ONU 2030</div>
        </div>
        <div style="font-size:1.5rem;">🌊</div>
      </div>

      <!-- Articles -->
      <div class="section-header">
        <span class="section-title">Artigos</span>
      </div>

      ${ARTICLES.map(a => `
        <div class="edu-article-card" data-id="${a.id}" style="background:${a.color};">
          <div class="edu-article-content">
            <div style="display:flex;align-items:center;gap:var(--space-2);margin-bottom:var(--space-2);">
              <span class="edu-category-pill">${a.category}</span>
              <span style="font-size:var(--font-size-xs);color:rgba(255,255,255,0.5);">⏱ ${a.readTime}</span>
            </div>
            <div style="font-size:2rem;margin-bottom:var(--space-2);">${a.emoji}</div>
            <h3 style="font-size:var(--font-size-lg);font-weight:800;letter-spacing:-0.03em;margin-bottom:4px;">${a.title}</h3>
            <p style="font-size:var(--font-size-sm);color:rgba(255,255,255,0.65);">${a.subtitle}</p>
          </div>
          <div class="edu-article-arrow">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </div>
      `).join('')}

      <!-- Quick facts -->
      <div class="section-header" style="margin-top:var(--space-6);">
        <span class="section-title">Sabia que…?</span>
      </div>
      <div class="facts-grid">
        ${[
          { emoji: '🌊', fact: '71% da superfície da Terra é coberta por oceanos' },
          { emoji: '🐟', fact: '3 bilhões de pessoas dependem do oceano como fonte de proteína' },
          { emoji: '💨', fact: 'Os oceanos produzem mais de 50% do oxigênio que respiramos' },
          { emoji: '🌡️', fact: 'O oceano absorveu 90% do calor extra gerado pelo homem' },
        ].map(f => `
          <div class="fact-card card">
            <span style="font-size:1.5rem;display:block;margin-bottom:var(--space-2);">${f.emoji}</span>
            <p style="font-size:var(--font-size-xs);color:var(--text-secondary);line-height:1.5;">${f.fact}</p>
          </div>
        `).join('')}
      </div>

      <div style="height:var(--space-4)"></div>
    </div>
  `;

  if (!document.getElementById('edu-style')) {
    const s = document.createElement('style');
    s.id = 'edu-style';
    s.textContent = `
      .edu-hero { position: relative; overflow: hidden; border-radius: var(--radius-2xl); margin-bottom: var(--space-5); padding: var(--space-8) var(--space-5); text-align: center; }
      .edu-hero-bg { position: absolute; inset: 0; background: linear-gradient(135deg, #020d1a, #0A2342 60%, #041526); }
      .edu-hero-content { position: relative; z-index: 1; }
      .ods-banner {
        display: flex; align-items: center; gap: var(--space-4);
        background: linear-gradient(135deg, rgba(41,182,246,0.1), rgba(0,137,123,0.1));
        border: 1px solid rgba(41,182,246,0.2); border-radius: var(--radius-xl);
        padding: var(--space-4); margin-bottom: var(--space-5);
      }
      .edu-article-card {
        border-radius: var(--radius-xl); margin-bottom: var(--space-3); padding: var(--space-5);
        cursor: pointer; display: flex; align-items: center; justify-content: space-between;
        border: 1px solid rgba(255,255,255,0.1); position: relative; overflow: hidden;
        transition: transform var(--transition-fast), box-shadow var(--transition-fast);
      }
      .edu-article-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); }
      .edu-article-card:active { transform: scale(0.98); }
      .edu-article-content { flex: 1; }
      .edu-article-arrow { flex-shrink: 0; }
      .edu-category-pill {
        font-size: var(--font-size-xs); font-weight: 700; letter-spacing: 0.05em;
        background: rgba(255,255,255,0.15); border-radius: var(--radius-full);
        padding: 3px 10px; color: rgba(255,255,255,0.85); text-transform: uppercase;
      }
      .facts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
      .fact-card { padding: var(--space-4); }
    `;
    document.head.appendChild(s);
  }

  // Article click -> show detail
  container.querySelectorAll('.edu-article-card[data-id]').forEach(el => {
    el.addEventListener('click', () => {
      const article = ARTICLES.find(a => a.id === el.dataset.id);
      if (article) showArticle(article);
    });
  });
}

function showArticle(article) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.style.alignItems = 'flex-start';
  overlay.innerHTML = `
    <div class="modal-sheet" style="border-radius:var(--radius-2xl) var(--radius-2xl) 0 0;max-height:90dvh;overflow-y:auto;">
      <div class="modal-handle"></div>
      <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-4);">
        <span style="font-size:2rem;">${article.emoji}</span>
        <div>
          <span style="font-size:var(--font-size-xs);color:var(--ocean-300);font-weight:700;text-transform:uppercase;letter-spacing:0.05em;">${article.category} · ${article.readTime}</span>
          <h2 style="font-size:var(--font-size-xl);font-weight:800;letter-spacing:-0.03em;line-height:1.1;">${article.title}</h2>
        </div>
      </div>
      <div class="article-body">${article.content}</div>
      <button class="btn btn-primary" id="article-close" style="margin-top:var(--space-5);">Fechar artigo</button>
    </div>
  `;

  if (!document.getElementById('article-style')) {
    const s = document.createElement('style');
    s.id = 'article-style';
    s.textContent = `
      .article-body { font-size: var(--font-size-sm); line-height: 1.75; color: var(--text-secondary); }
      .article-body p { margin-bottom: var(--space-4); }
      .article-body h3 { font-size: var(--font-size-base); font-weight: 700; color: var(--text-primary); margin: var(--space-4) 0 var(--space-2); }
      .article-body ul { padding-left: var(--space-4); display: flex; flex-direction: column; gap: var(--space-2); margin-bottom: var(--space-4); }
      .article-body li { color: var(--text-secondary); }
      .article-body strong { color: var(--ocean-200); font-weight: 700; }
    `;
    document.head.appendChild(s);
  }

  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('open'));

  const close = () => {
    overlay.classList.remove('open');
    setTimeout(() => overlay.remove(), 300);
  };
  overlay.querySelector('#article-close')?.addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
}
