const $ = id => document.getElementById(id);
const INFO = {
  arduino: 'Arduino Uno: membaca sensor, memproses data, dan mengatur LED serta buzzer.',
  sensor: 'Water Level Sensor: mengubah bagian yang terendam menjadi sinyal analog (pin virtual A0).',
  led: 'LED: hijau aman (D8), kuning waspada (D9), merah bahaya (D10). Pin virtual.',
  buzzer: 'Buzzer: alarm suara, aktif hanya saat bahaya (pin virtual D11).',
  breadboard: 'Breadboard: papan untuk merangkai komponen tanpa solder.',
  wire: 'Kabel jumper: menghubungkan pin Arduino dengan komponen. Resistor LED tidak digambar; pada rangkaian asli pasang 220–330 Ω.'
};
const pick = part => $('info').textContent = INFO[part];
$('view2d').onclick = e => { const g = e.target.closest('[data-part]'); if (g) pick(g.dataset.part); };

// Suara buzzer (Web Audio, aktif setelah ada klik pengguna)
let audio, gain;
function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!audio) {
    audio = new AC(); gain = audio.createGain(); gain.gain.value = 0;
    const osc = audio.createOscillator(); osc.type = 'square'; osc.frequency.value = 2000;
    osc.connect(gain).connect(audio.destination); osc.start();
  }
  audio.resume(); sound(Sim.state);
}
function sound(s) { if (gain) gain.gain.value = s.buzzer && s.running && !s.muted ? .04 : 0; }
addEventListener('pointerdown', unlockAudio);
addEventListener('keydown', unlockAudio);

View3D.init(pick);

Sim.subscribe(s => {
  $('dLevel').textContent = s.level + ' mm';
  $('dStatus').textContent = s.status;
  $('dLed').textContent = s.led;
  $('dBuzz').textContent = s.buzzer ? (s.muted ? 'ON (senyap)' : 'ON') : 'OFF';
  document.querySelector('.dash').style.setProperty('--state', s.color);
  $('water').style.height = s.level / 5 + '%';
  $('slider').value = s.level; $('slider').disabled = !s.running;
  $('sVal').textContent = s.level + ' mm';
  $('run').textContent = s.running ? '🟢 Sistem berjalan' : '⚪ Berhenti';
  $('bMute').textContent = s.muted ? 'UNMUTE' : 'MUTE';
  $('bStart').classList.toggle('on', s.running);
  $('bStop').classList.toggle('on', !s.running);
  document.body.classList.toggle('stopped', !s.running);
  sound(s);
});

$('slider').oninput = e => Sim.setLevel(+e.target.value);
$('bStart').onclick = () => Sim.setRunning(true);
$('bStop').onclick = () => { Sim.setRunning(false); if (View3D.ok() && $('bRot').classList.contains('on')) $('bRot').click(); };
$('bReset').onclick = () => { Sim.setRunning(true); Sim.setLevel(0); View3D.reset(); renderTests(); Serial.log('INFO', 'Simulation reset.'); };
$('bMute').onclick = () => Sim.toggleMute();

function mode(three) {
  $('view2d').hidden = three; $('view3d').hidden = !three; $('tools3d').hidden = !three;
  $('b2d').classList.toggle('on', !three); $('b3d').classList.toggle('on', three);
  if (three && View3D.ok()) View3D.resize();
}
$('b2d').onclick = () => mode(false);
$('b3d').onclick = () => mode(true);
$('bCam').onclick = () => View3D.reset();
$('bRot').onclick = e => e.target.classList.toggle('on', !!View3D.toggleRotate());

// Nilai harapan ditulis terpisah dari evaluate() agar bisa dibandingkan
const TESTS = [
  { mm: 250, led: 'Hijau', buzzer: false, status: 'Aman' },
  { mm: 280, led: 'Kuning', buzzer: false, status: 'Waspada' },
  { mm: 350, led: 'Merah', buzzer: true, status: 'Bahaya' }
];
const results = [];
function renderTests() {
  results.length = 0; drawTests();
}
function drawTests() {
  $('tests').innerHTML = TESTS.map((t, i) => `<tr><td>${i + 1}</td><td>${t.mm} mm</td><td>${t.led}</td><td>${t.buzzer ? 'ON' : 'OFF'}</td><td>${t.status}</td><td>${results[i] || 'Belum diuji'}</td></tr>`).join('');
}
document.querySelectorAll('[data-test]').forEach(b => b.onclick = () => {
  const i = +b.dataset.test, t = TESTS[i];
  Sim.setRunning(true); Sim.setLevel(t.mm);
  const s = Sim.state;
  results[i] = s.led === t.led && s.buzzer === t.buzzer && s.status === t.status ? '✅ PASS' : '❌ FAIL';
  drawTests();
  Serial.log('TEST', `${t.mm} mm: ${results[i]}`);
});
drawTests();

// Layar penuh; class "max" tetap bekerja di browser tanpa Fullscreen API (mis. iPhone)
function setFull(on) {
  $('stage').classList.toggle('max', on);
  $('bFull').textContent = on ? 'Keluar Layar Penuh' : 'Layar Penuh';
  if (on && $('stage').requestFullscreen) $('stage').requestFullscreen().catch(() => {});
  else if (!on && document.fullscreenElement) document.exitFullscreen();
}
$('bFull').onclick = () => setFull(!$('stage').classList.contains('max'));
addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) setFull(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setFull(false); });
if (window.ResizeObserver) new ResizeObserver(() => View3D.ok() && View3D.resize()).observe($('view3d'));
