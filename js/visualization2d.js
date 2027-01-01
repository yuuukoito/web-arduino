(() => {
  const text = (x, y, t, size = 12) => `<text x="${x}" y="${y}" fill="#e7ecf4" font-size="${size}" text-anchor="middle">${t}</text>`;
  const wire = (d, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`;
  const pin = (x, y, name, dy) => `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="#111" stroke="#ddd"/>` + text(x, y + dy, name, 10);
  const led = (id, x, color) => `<g data-part="led"><path d="M${x - 7} 235V300M${x + 7} 235V215" stroke="#bbb" stroke-width="3"/>
    <circle id="glow-${id}" cx="${x}" cy="215" r="38" fill="${color}" opacity="0"/>
    <circle id="led-${id}" cx="${x}" cy="215" r="20" fill="${color}" opacity=".3" stroke="#fff"/>${text(x, 265, 'LED ' + id)}</g>`;
  let chip = '';
  for (let i = 0; i < 12; i++) chip += `<rect x="${154 + i * 10}" y="238" width="4" height="46" fill="#bbb"/>`;
  let holes = '';
  for (let x = 410; x < 720; x += 16) for (let y = 160; y <= 320; y += 20) holes += `<circle cx="${x}" cy="${y}" r="2" fill="#777"/>`;
  document.getElementById('view2d').innerHTML = `<svg viewBox="0 0 900 480" role="img" aria-label="Rangkaian 2D">
  <g data-part="arduino"><rect x="40" y="130" width="300" height="240" rx="12" fill="#126a9e"/>
    <rect x="20" y="165" width="70" height="55" fill="#c4c9d1"/><rect x="24" y="295" width="62" height="45" fill="#15171b"/>
    ${chip}<rect x="150" y="244" width="124" height="34" fill="#15171b"/>
    <circle cx="120" cy="165" r="9" fill="#c33"/><rect x="118" y="210" width="26" height="12" fill="#c4c9d1"/>
    ${text(215, 205, 'Arduino Uno R3', 18)}
    ${pin(185, 140, 'D8', 20)}${pin(215, 140, 'D9', 20)}${pin(245, 140, 'D10', 20)}${pin(275, 140, 'D11', 20)}
    ${pin(190, 360, '5V', -10)}${pin(230, 360, 'GND', -10)}${pin(290, 360, 'A0', -10)}</g>
  <g data-part="breadboard"><rect x="395" y="145" width="340" height="195" rx="6" fill="#e9e6dc"/>${holes}
    <path d="M425 300H710" stroke="#333" stroke-width="5"/>${text(565, 358, 'Breadboard (garis hitam: jalur GND)')}</g>
  <g data-part="wire">${wire('M185 140V55H447V215', '#3ddc84')}${wire('M215 140V72H527V215', '#ffd23f')}
    ${wire('M245 140V89H607V215', '#ff4d4d')}${wire('M275 140V106H690V215', '#ff922b')}
    ${wire('M230 360V395H425V300', '#999')}${wire('M190 360V440H825V375', '#ff6b6b')}
    ${wire('M290 360V418H800V375', '#4dabf7')}${wire('M710 300H750V395H850V375', '#999')}</g>
  ${led('Hijau', 440, '#3ddc84')}${led('Kuning', 520, '#ffd23f')}${led('Merah', 600, '#ff4d4d')}
  <g data-part="buzzer"><path d="M690 240V300" stroke="#bbb" stroke-width="3"/><circle cx="680" cy="220" r="28" fill="#15171b" stroke="#aaa"/><circle cx="680" cy="220" r="6" fill="#555"/>
    <g id="sound" fill="none" stroke="#ff922b" stroke-width="3" opacity="0"><path d="M715 200q14 20 0 40M727 190q24 30 0 60"/></g>${text(680, 268, 'Buzzer')}</g>
  <g data-part="sensor"><rect x="780" y="150" width="90" height="225" rx="4" fill="#a8323a"/>
    <path d="M795 165V300M810 180V315M825 165V300M840 180V315M855 165V300" stroke="#d9b45b" stroke-width="5"/>
    ${text(800, 365, 'S', 11)}${text(825, 365, '+', 14)}${text(850, 365, '−', 14)}${text(825, 135, 'Water Level Sensor')}</g>
  </svg>`;
  const $ = id => document.getElementById(id);
  Sim.subscribe(s => {
    [['Hijau', s.green], ['Kuning', s.yellow], ['Merah', s.red]].forEach(([id, on]) => {
      $('led-' + id).setAttribute('opacity', on ? 1 : .3);
      $('glow-' + id).setAttribute('opacity', on ? .35 : 0);
    });
    $('sound').setAttribute('opacity', s.buzzer ? 1 : 0);
    $('sound').innerHTML = '<path d="M715 200q14 20 0 40M727 190q24 30 0 60"/>' +
      (s.buzzer && s.running ? '<animate attributeName="opacity" values="1;.2;1" dur=".5s" repeatCount="indefinite"/>' : '');
  });
})();
