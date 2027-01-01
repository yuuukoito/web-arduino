const View3D = (() => {
  const host = document.getElementById('view3d');
  let renderer, scene, camera, controls;
  const leds = {}, clickable = [];
  let buzzer, water;

  const mat = (color, metalness = 0, roughness = .6, extra = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
  const metal = () => mat(0xc8ccd4, .8, .3);
  function add(geo, material, x, y, z, part) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    m.userData.part = part;
    scene.add(m);
    if (part) clickable.push(m);
    return m;
  }
  const box = (w, h, d, material, x, y, z, part) => add(new THREE.BoxGeometry(w, h, d), material, x, y, z, part);
  const cyl = (r, h, material, x, y, z, part) => add(new THREE.CylinderGeometry(r, r, h, 24), material, x, y, z, part);
  function wire(a, b, color, lift) {
    const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b);
    const mid = p.clone().add(q).multiplyScalar(.5); mid.y = lift;
    add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p, mid, q), 40, .07, 8), mat(color), 0, 0, 0, 'wire');
  }
  function label(t, x, y, z) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d'); g.font = 'bold 30px sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(t, 128, 42);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
    s.position.set(x, y, z); s.scale.set(2.4, .6, 1); scene.add(s);
  }

  function build() {
    box(20, .2, 12, mat(0x23304a), 0, -.3, 0);
    // Arduino Uno
    box(5, .2, 4, mat(0x0f6a9c, .2, .5), -5, 0, 0, 'arduino');
    box(1.2, .7, 1, metal(), -7.3, .45, -1, 'arduino');            // USB
    box(1.3, .7, .9, mat(0x17191d), -7.2, .45, 1.2, 'arduino');    // DC jack
    box(2.2, .3, .6, mat(0x17191d), -4.4, .25, .4, 'arduino');     // mikrokontroler
    for (let i = 0; i < 14; i++) [.05, .75].forEach(z => box(.07, .1, .15, metal(), -5.4 + i * .154, .17, z));
    box(3.4, .4, .25, mat(0x111111), -4.4, .3, -1.75, 'arduino');  // header digital
    box(2.6, .4, .25, mat(0x111111), -4.2, .3, 1.75, 'arduino');   // header daya/analog
    for (let i = 0; i < 6; i++) cyl(.15, .35, metal(), -6 + i * .45, .25, -.7, 'arduino');
    label('Arduino Uno', -5, 1.6, 0);
    // Breadboard
    box(7, .35, 3.6, mat(0xe9e6dc), 1.6, 0, 0, 'breadboard');
    for (let x = -1.6; x <= 4.8; x += .4) for (let z = -1.4; z <= 1.4; z += .4) box(.1, .02, .1, mat(0x555555), x, .19, z);
    // LED
    [['green', 0x22ee77, -.5, 'D8', -5.2], ['yellow', 0xffd21f, .9, 'D9', -4.6], ['red', 0xff3030, 2.3, 'D10', -4]].forEach(([id, color, x, pinName, px], i) => {
      const m = mat(color, 0, .25, { emissive: color, emissiveIntensity: 0, transparent: true, opacity: .85 });
      cyl(.35, .5, m, x, .9, 0, 'led');
      add(new THREE.SphereGeometry(.35, 24, 16), m, x, 1.15, 0, 'led');
      [-.15, .15].forEach(dx => cyl(.035, .5, metal(), x + dx, .42, 0));
      const light = new THREE.PointLight(color, 0, 5); light.position.set(x, 1.7, 0); scene.add(light);
      leds[id] = { m, light };
      wire([px, .5, -1.75], [x, .2, -.4], color, 2.2 + i * .35);
      wire([x, .2, .3], [x, .2, 1.4], 0x222222, .6);
      label(pinName, x, 1.9, 0);
    });
    buzzer = cyl(.6, .6, mat(0x15171b, .1, .4), 3.9, .5, 0, 'buzzer');
    cyl(.12, .02, mat(0x555555), 3.9, .81, 0);
    label('Buzzer D11', 3.9, 1.6, 0);
    wire([-3.4, .5, -1.75], [3.9, .2, -.7], 0xff922b, 3.4);
    wire([3.9, .2, .7], [3.9, .2, 1.4], 0x222222, .6);
    box(4.6, .04, .1, mat(0x222222), 1.7, .2, 1.4);                 // jalur GND
    wire([-4.5, .5, 1.75], [-.5, .2, 1.4], 0x222222, 1.6);
    // Sensor dalam wadah air
    box(.9, 3.6, .12, mat(0xa8323a), 7, 1.7, 0, 'sensor');
    for (let i = -2; i <= 2; i++) box(.07, 2.6, .03, mat(0xd9b45b, .8, .3), 7 + i * .17, 1.4, .08, 'sensor');
    const glass = box(2.2, 3.2, 1.6, mat(0x9cc8ff, 0, .1, { transparent: true, opacity: .12, depthWrite: false }), 7, 1.4, 0);
    glass.castShadow = false;
    water = box(2.1, 1, 1.5, mat(0x1e88e5, 0, .2, { transparent: true, opacity: .45, depthWrite: false }), 7, 0, 0);
    water.castShadow = false;
    label('Water Level Sensor', 7, 4.1, 0);
    wire([-3.3, .5, 1.75], [6.7, 3.4, 0], 0x4dabf7, 5);   // A0
    wire([-5, .5, 1.75], [7, 3.4, 0], 0xff6b6b, 5.8);     // 5V
    wire([4, .2, 1.4], [7.3, 3.4, 0], 0x222222, 4.5);     // GND
  }

  function resetCamera() { camera.position.set(0, 11, 15); controls.target.set(0, .5, 0); controls.update(); }
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h); camera.aspect = w / h;
    camera.zoom = Math.min(1, camera.aspect / 1.5); camera.updateProjectionMatrix();
  }
  function init(onPick) {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
      scene = new THREE.Scene(); scene.background = new THREE.Color(0x101b2e);
      camera = new THREE.PerspectiveCamera(45, 1, .1, 100);
      controls = new THREE.OrbitControls(camera, renderer.domElement);
    } catch (e) {
      host.textContent = '3D tidak dapat dimuat (periksa internet atau dukungan WebGL). Mode 2D tetap berfungsi.';
      renderer = null; return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    host.append(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, .8));
    const sun = new THREE.DirectionalLight(0xffffff, .7); sun.position.set(5, 12, 8); sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 10, bottom: -10 });
    scene.add(sun);
    build(); resetCamera(); controls.autoRotateSpeed = 2;
    addEventListener('resize', resize);
    let down;
    renderer.domElement.onpointerdown = e => down = [e.clientX, e.clientY];
    renderer.domElement.onpointerup = e => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; // itu geseran, bukan klik
      const r = renderer.domElement.getBoundingClientRect(), ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
      const hit = ray.intersectObjects(clickable)[0];
      if (hit) onPick(hit.object.userData.part);
    };
    Sim.subscribe(s => {
      for (const id in leds) { leds[id].m.emissiveIntensity = s[id] ? 1 : 0; leds[id].light.intensity = s[id] ? 2 : 0; }
      const h = Math.max(.01, s.level / 500 * 3);
      water.scale.y = h; water.position.y = h / 2 - .2;
    });
    renderer.setAnimationLoop(t => {
      const k = Sim.state.buzzer && Sim.state.running ? 1 + Math.sin(t / 50) * .07 : 1;
      buzzer.scale.set(k, 1, k);
      controls.update();
      if (!host.hidden) renderer.render(scene, camera);
    });
  }
  return {
    init, resize,
    ok: () => !!renderer,
    reset: () => renderer && resetCamera(),
    toggleRotate: () => renderer && (controls.autoRotate = !controls.autoRotate)
  };
})();
