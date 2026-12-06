const stage = document.querySelector("[data-scene]");
const motionButton = document.querySelector("[data-motion]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const canvas = document.createElement("canvas");
const context = canvas.getContext("webgl2", {
  alpha: true,
  antialias: true,
  powerPreference: "low-power",
});

if (context) {
  import("https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js")
    .then(createScene)
    .catch((error) => console.warn("Using the static scene preview.", error));
}

function createScene(THREE) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.32;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-3, 3, 2.4, -2.4, 0.1, 30);
  camera.position.set(0, 0, 8);

  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x322048);
  const panelGeometry = new THREE.PlaneGeometry();
  for (const [x, y, z, sx, sy, red, green, blue] of [
    [-3, 3, 3, 3, 5, 3.8, 2.7, 4.1],
    [3, 0, 4, 1.4, 5.5, 1.5, 1.7, 4.0],
    [1, -3, 1, 5, 1.5, 3.2, 1.2, 2.9],
    [1, 3, -4, 4, 3, 2.1, 1.5, 3.1],
  ]) {
    const light = new THREE.Mesh(panelGeometry, new THREE.MeshBasicMaterial({
      color: new THREE.Color(red, green, blue),
      side: THREE.DoubleSide,
    }));
    light.position.set(x, y, z);
    light.scale.set(sx, sy, 1);
    light.lookAt(0, 0, 0);
    studio.add(light);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, 0.08, 0.1, 20, { size: 128 });
  scene.environment = environment.texture;
  studio.traverse((object) => object.material?.dispose());
  panelGeometry.dispose();
  pmrem.dispose();

  const sculpture = new THREE.Group();
  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.99, 0.31, 180, 28, 2, 3),
    new THREE.MeshPhysicalMaterial({
      color: 0xcbb4f5,
      metalness: 0.73,
      roughness: 0.27,
      clearcoat: 0.72,
      clearcoatRoughness: 0.22,
      iridescence: 0.55,
      iridescenceThicknessMinimum: 110,
      iridescenceThicknessMaximum: 380,
    }),
  );
  sculpture.add(knot);
  scene.add(sculpture);

  const orbit = new THREE.Group();
  orbit.rotation.set(0.98, -0.18, -0.42);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.04, 0.008, 6, 128),
    new THREE.MeshBasicMaterial({ color: 0xdebcff, transparent: true, opacity: 0.58 }),
  );
  const bead = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0xfcd5ff }),
  );
  orbit.add(ring, bead);
  scene.add(orbit);

  let visible = false;
  let paused = reducedMotion.matches;
  let frame = 0;
  let lastTime = null;
  let angle = 0.15;
  let pointerX = 0;
  let pointerY = 0;
  let pitch = 0.38;
  let yaw = angle;

  function paint() {
    sculpture.rotation.set(pitch, yaw, -0.22);
    bead.position.set(2.04 * Math.cos(angle * 1.4), 2.04 * Math.sin(angle * 1.4), 0);
    renderer.render(scene, camera);
  }

  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const halfHeight = Math.max(2.32, 2.37 / aspect);
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    paint();
  }

  function tick(now) {
    const delta = lastTime === null ? 0 : Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    angle += delta * 0.34;
    const ease = 1 - Math.exp(-6 * delta);
    pitch += (0.38 + pointerY * 0.45 - pitch) * ease;
    yaw += (angle + pointerX * 0.64 - yaw) * ease;
    paint();
    frame = requestAnimationFrame(tick);
  }

  function syncAnimation() {
    const running = visible && !paused && !document.hidden;
    if (running && !frame) frame = requestAnimationFrame(tick);
    if (!running && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = null;
    }
  }

  function setPaused(value) {
    paused = value;
    motionButton.textContent = paused ? "Play motion" : "Pause motion";
    syncAnimation();
  }

  resize();
  stage.append(canvas);
  stage.setAttribute("data-rendered", "");
  motionButton.hidden = false;
  setPaused(paused);

  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncAnimation();
  }).observe(stage);
  document.addEventListener("visibilitychange", syncAnimation);
  reducedMotion.addEventListener("change", (event) => setPaused(event.matches));
  motionButton.addEventListener("click", () => setPaused(!paused));

  stage.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const rect = stage.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointerY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
  });
  stage.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
  });
  canvas.addEventListener("webglcontextlost", () => {
    setPaused(true);
    canvas.hidden = true;
    motionButton.hidden = true;
    stage.removeAttribute("data-rendered");
  });
}
