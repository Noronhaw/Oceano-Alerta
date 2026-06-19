/* ============================================================
   OCEANO ALERTA — Store (Estado Global + localStorage)
   ============================================================ */

const STORE_KEY = 'oceano_alerta_data';

const defaultState = {
  user: {
    id: null,
    name: null,
    anonymous: false,
    reputation: 0,
    badges: [],
    joinedAt: null,
  },
  reports: [],
  settings: {
    notifications: true,
    anonymousDefault: false,
    offlineMode: true,
    language: 'pt-BR',
  },
  onboardingDone: false,
};

class Store {
  constructor() {
    this._state = this._load();
    this._listeners = {};
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return this._init();
      const saved = JSON.parse(raw);
      // Deep merge with defaults
      return {
        ...defaultState,
        ...saved,
        user: { ...defaultState.user, ...(saved.user || {}) },
        settings: { ...defaultState.settings, ...(saved.settings || {}) },
      };
    } catch {
      return this._init();
    }
  }

  _init() {
    const state = {
      ...defaultState,
      user: {
        ...defaultState.user,
        id: this._uuid(),
        joinedAt: new Date().toISOString(),
      },
      reports: this._seedMockData(),
    };
    this._save(state);
    return state;
  }

  _save(state) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Store: falha ao salvar', e);
    }
  }

  _uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  get(key) {
    if (!key) return this._state;
    return key.split('.').reduce((o, k) => o?.[k], this._state);
  }

  set(key, value) {
    const keys = key.split('.');
    let obj = this._state;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!obj[keys[i]]) obj[keys[i]] = {};
      obj = obj[keys[i]];
    }
    obj[keys[keys.length - 1]] = value;
    this._save(this._state);
    this._emit(key, value);
    return this;
  }

  on(key, callback) {
    if (!this._listeners[key]) this._listeners[key] = [];
    this._listeners[key].push(callback);
    return () => { this._listeners[key] = this._listeners[key].filter(cb => cb !== callback); };
  }

  _emit(key, value) {
    (this._listeners[key] || []).forEach(cb => cb(value));
    (this._listeners['*'] || []).forEach(cb => cb(key, value));
  }

  // ── Reports ──────────────────────────────────────────
  addReport(reportData) {
    const report = {
      id: this._uuid(),
      ...reportData,
      status: 'pendente',
      synced: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const reports = [...(this._state.reports || []), report];
    this.set('reports', reports);
    // Update reputation
    this.addReputation(10);
    return report;
  }

  updateReportStatus(id, status) {
    const reports = this._state.reports.map(r =>
      r.id === id ? { ...r, status, updatedAt: new Date().toISOString() } : r
    );
    this.set('reports', reports);
  }

  getReport(id) {
    return this._state.reports.find(r => r.id === id);
  }

  getPendingReports() {
    return this._state.reports.filter(r => !r.synced);
  }

  markSynced(id) {
    const reports = this._state.reports.map(r =>
      r.id === id ? { ...r, synced: true, status: 'enviada', updatedAt: new Date().toISOString() } : r
    );
    this.set('reports', reports);
  }

  // ── User ──────────────────────────────────────────────
  addReputation(points) {
    const current = this._state.user.reputation || 0;
    this.set('user.reputation', current + points);
    this._checkBadges(current + points);
  }

  _checkBadges(reputation) {
    const badges = this._state.user.badges || [];
    const newBadges = [];
    if (reputation >= 10 && !badges.includes('iniciante')) newBadges.push('iniciante');
    if (reputation >= 50 && !badges.includes('guardiao')) newBadges.push('guardiao');
    if (reputation >= 100 && !badges.includes('sentinela')) newBadges.push('sentinela');
    if (reputation >= 200 && !badges.includes('heroi')) newBadges.push('heroi');
    if (newBadges.length > 0) {
      this.set('user.badges', [...badges, ...newBadges]);
    }
  }

  // ── Stats ─────────────────────────────────────────────
  getStats() {
    const reports = this._state.reports || [];
    return {
      total: reports.length,
      sent: reports.filter(r => r.synced || r.status !== 'pendente').length,
      analyzing: reports.filter(r => r.status === 'em_analise').length,
      action: reports.filter(r => r.status === 'em_acao').length,
      resolved: reports.filter(r => r.status === 'resolvida').length,
      pending: reports.filter(r => r.status === 'pendente' && !r.synced).length,
    };
  }

  // ── Mock Data ─────────────────────────────────────────
  _seedMockData() {
    const now = Date.now();
    return [
      {
        id: this._uuid(), type: 'poluicao', priority: 'alta',
        location: { lat: -23.0, lng: -44.3, address: 'Angra dos Reis, RJ' },
        media: [], description: 'Derramamento de óleo próximo à praia.',
        anonymous: false, status: 'em_acao', synced: true,
        createdAt: new Date(now - 2 * 86400000).toISOString(), updatedAt: new Date(now - 86400000).toISOString(),
        isMock: true,
      },
      {
        id: this._uuid(), type: 'pesca_ilegal', priority: 'media',
        location: { lat: -8.05, lng: -34.9, address: 'Recife, PE' },
        media: [], description: 'Rede de arrasto em área proibida.',
        anonymous: true, status: 'em_analise', synced: true,
        createdAt: new Date(now - 5 * 86400000).toISOString(), updatedAt: new Date(now - 3 * 86400000).toISOString(),
        isMock: true,
      },
      {
        id: this._uuid(), type: 'animal_ferido', priority: 'alta',
        location: { lat: -13.0, lng: -38.5, address: 'Morro de São Paulo, BA' },
        media: [], description: 'Tartaruga com rede presa nas nadadeiras.',
        anonymous: false, status: 'em_analise', synced: true,
        createdAt: new Date(now - 1 * 86400000).toISOString(), updatedAt: new Date(now - 12 * 3600000).toISOString(),
        isMock: true,
      },
      {
        id: this._uuid(), type: 'descarte_ilegal', priority: 'baixa',
        location: { lat: -3.7, lng: -38.5, address: 'Fortaleza, CE' },
        media: [], description: 'Descarte de lixo na praia de Iracema.',
        anonymous: true, status: 'resolvida', synced: true,
        createdAt: new Date(now - 10 * 86400000).toISOString(), updatedAt: new Date(now - 7 * 86400000).toISOString(),
        isMock: true,
      },
      {
        id: this._uuid(), type: 'rede_fantasma', priority: 'media',
        location: { lat: -2.5, lng: -44.3, address: 'São Luís, MA' },
        media: [], description: 'Rede fantasma à deriva colocando em risco a vida marinha.',
        anonymous: false, status: 'enviada', synced: true,
        createdAt: new Date(now - 3 * 86400000).toISOString(), updatedAt: new Date(now - 3 * 86400000).toISOString(),
        isMock: true,
      },
    ];
  }
}

export const store = new Store();
export default store;
