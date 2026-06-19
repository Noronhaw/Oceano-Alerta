/* ============================================================
   OCEANO ALERTA — Geolocation Wrapper
   ============================================================ */

export const geo = {
  _lastPosition: null,
  _watching: null,

  isSupported() {
    return 'geolocation' in navigator;
  },

  getCurrentPosition(options = {}) {
    return new Promise((resolve, reject) => {
      if (!this.isSupported()) {
        reject(new Error('Geolocalização não suportada neste dispositivo.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this._lastPosition = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            timestamp: pos.timestamp,
          };
          resolve(this._lastPosition);
        },
        (err) => {
          const msgs = {
            1: 'Permissão de localização negada. Habilite nas configurações.',
            2: 'Localização indisponível. Verifique o GPS.',
            3: 'Tempo esgotado ao obter localização.',
          };
          reject(new Error(msgs[err.code] || 'Erro ao obter localização.'));
        },
        {
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 30000,
          ...options,
        }
      );
    });
  },

  async getPositionWithAddress() {
    const pos = await this.getCurrentPosition();
    const address = await this.reverseGeocode(pos.lat, pos.lng);
    return { ...pos, address };
  },

  async reverseGeocode(lat, lng) {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=pt-BR`,
        { headers: { 'User-Agent': 'OceanoAlertaApp/1.0' } }
      );
      const data = await res.json();
      const a = data.address || {};
      const parts = [a.road, a.suburb, a.city || a.town || a.village, a.state].filter(Boolean);
      return parts.join(', ') || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    } catch {
      return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    }
  },

  getLastPosition() {
    return this._lastPosition;
  },

  startWatching(callback) {
    if (!this.isSupported()) return;
    this._watching = navigator.geolocation.watchPosition(
      (pos) => {
        this._lastPosition = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
        };
        callback(this._lastPosition);
      },
      (err) => console.warn('Watch position error:', err),
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
  },

  stopWatching() {
    if (this._watching !== null) {
      navigator.geolocation.clearWatch(this._watching);
      this._watching = null;
    }
  },
};

export default geo;

// Named convenience export used by report-wizard
export async function getCurrentLocation() {
  return geo.getPositionWithAddress();
}
