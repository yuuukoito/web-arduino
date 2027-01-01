const Serial = (() => {
  const box = document.getElementById('serial'), auto = document.getElementById('auto');
  let lastCode, lastLevel, lastRun = true, timer;
  function log(tag, msg) {
    const line = `${new Date().toLocaleTimeString('id-ID', { hour12: false })} [${tag}] ${msg}\n`;
    box.append(line);
    while (box.childNodes.length > 300) box.firstChild.remove();
    if (auto.checked) box.scrollTop = box.scrollHeight;
  }
  log('INFO', 'Arduino Uno initialized (virtual).');
  log('INFO', 'Water Level Sensor initialized (virtual).');
  document.getElementById('bClear').onclick = () => box.textContent = '';
  Sim.subscribe(s => {
    if (s.running !== lastRun) log('INFO', s.running ? 'Simulation started.' : 'Simulation stopped.');
    lastRun = s.running;
    if (s.code !== lastCode) {
      lastCode = s.code;
      log('STATUS', s.code + '.');
      log('LED', (s.green ? 'GREEN ON' : s.yellow ? 'YELLOW ON' : s.red ? 'RED ON' : 'ALL OFF') + '.');
      log('BUZZER', (s.buzzer ? 'ON' : 'OFF') + '.');
    }
    if (s.level !== lastLevel) { // tunggu slider berhenti sebentar
      lastLevel = s.level;
      clearTimeout(timer);
      timer = setTimeout(() => log('SENSOR', `Water level: ${s.level} mm.`), 200);
    }
  });
  return { log };
})();
