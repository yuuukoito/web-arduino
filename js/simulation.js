// Satu sumber data untuk dashboard, 2D, 3D, dan Serial Monitor
const PINS = { sensor: 'A0', green: 'D8', yellow: 'D9', red: 'D10', buzzer: 'D11' }; // pemetaan VIRTUAL

// Aturan jurnal: >0–260 aman, >260–300 waspada, >300 bahaya
function evaluate(mm) {
  const r = { code: 'DRY', status: 'Tidak ada air', color: '#8da2c0', led: '-', green: false, yellow: false, red: false, buzzer: false };
  if (mm > 300) return { ...r, code: 'DANGER', status: 'Bahaya', color: '#ff4d4d', led: 'Merah', red: true, buzzer: true };
  if (mm > 260) return { ...r, code: 'WARNING', status: 'Waspada', color: '#ffd23f', led: 'Kuning', yellow: true };
  if (mm > 0) return { ...r, code: 'SAFE', status: 'Aman', color: '#3ddc84', led: 'Hijau', green: true };
  return r;
}

const Sim = {
  state: { level: 0, running: true, muted: false, ...evaluate(0) },
  listeners: [],
  subscribe(fn) { this.listeners.push(fn); fn(this.state); },
  emit() { this.listeners.forEach(fn => fn(this.state)); },
  setLevel(mm) {
    if (!this.state.running) return;
    const level = Math.min(500, Math.max(0, Math.round(mm)));
    Object.assign(this.state, { level }, evaluate(level));
    this.emit();
  },
  setRunning(v) { this.state.running = v; this.emit(); },
  toggleMute() { this.state.muted = !this.state.muted; this.emit(); }
};
