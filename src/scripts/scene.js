// Cena 3D de fundo: um núcleo na abertura e uma estação para cada projeto marcado com
// data-station no HTML. A câmera acompanha a rolagem. Puramente decorativa (aria-hidden).
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  DynamicDrawUsage,
  EdgesGeometry,
  FogExp2,
  GridHelper,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  Object3D,
  OctahedronGeometry,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  TorusGeometry,
  TorusKnotGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';

const STATION_GAP = 16;
const BASE_FOV = 43;

export function mountScene(host, { reducedMotion = false } = {}) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ alpha: false, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return { failed: true, destroy() {} };
  }
  const motion = reducedMotion ? 0 : 1;
  let disposed = false;
  let frame = 0;
  let last = 0;
  let elapsed = 0;
  let pointerX = 0;
  let pointerY = 0;
  let route = [];
  let progress = scrollY;
  let returning = null;
  let particleShape = 0;
  let frameAverage = 16.67;
  let resolutionCheck = 0;

  const scene = new Scene();
  const camera = new PerspectiveCamera(BASE_FOV, 1, 0.1, 160);
  let fov = BASE_FOV;
  let lastScroll = scrollY;
  let speed = 0;
  let roll = 0;
  let pointerSeen = 0;
  const darkColor = new Color('#050913');
  const lightColor = new Color('#e5eaf4');
  scene.background = darkColor.clone();
  scene.fog = new FogExp2(darkColor, 0.045);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  const hemi = new HemisphereLight(0x8cabff, 0x111126, 3);
  const key = new DirectionalLight(0xc2d6ff, 4);
  key.position.set(-7, 9, 5);
  const rim = new DirectionalLight(0x7966ff, 5);
  rim.position.set(8, 3, -8);
  scene.add(hemi, key, rim);
  // A luz principal segue o cursor (sem luz extra: uma luz a mais encarece todos os shaders).
  const keyHome = key.position.clone();

  // Tudo em estrutura de arame: é a identidade visual do site.
  const metal = new MeshLambertMaterial({ color: 0x506381, wireframe: true });
  const edge = new MeshStandardMaterial({ color: 0x89aaff, metalness: 0.55, roughness: 0.25, emissive: 0x3459a9, emissiveIntensity: 0.4, wireframe: true });
  const blue = new MeshBasicMaterial({ color: 0x6f9fff });
  const purple = new MeshBasicMaterial({ color: 0x9a78ff });
  const floorMaterial = new MeshBasicMaterial({ color: 0x101b30, vertexColors: true, wireframe: true });

  const stationElements = [...document.querySelectorAll('[data-station]')];
  const depth = STATION_GAP * (stationElements.length + 3);

  // Terreno com relevo nas laterais; a luz é "assada" nas cores dos vértices.
  const terrainGeometry = new PlaneGeometry(100, depth + 60, 65, Math.round((depth + 60) / 1.5));
  terrainGeometry.rotateX(-Math.PI / 2);
  const tp = terrainGeometry.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i);
    const z = tp.getZ(i);
    const bank = Math.min(1, Math.abs(x) / 14);
    tp.setY(i, -3.1 + bank * (Math.sin(x * 0.34 + z * 0.13) * 1.5 + Math.cos(z * 0.28 - x * 0.19) * 1.1));
  }
  terrainGeometry.computeVertexNormals();
  const normals = terrainGeometry.attributes.normal;
  const terrainColors = new Float32Array(tp.count * 3);
  for (let i = 0; i < tp.count; i++) {
    const shade = 0.65 + Math.max(0, normals.getY(i) * 0.7 - normals.getX(i) * 0.4 + normals.getZ(i) * 0.2) * 0.65;
    terrainColors.set([shade * 0.8, shade * 0.9, shade * 1.3], i * 3);
  }
  terrainGeometry.setAttribute('color', new BufferAttribute(terrainColors, 3));
  const terrain = new Mesh(terrainGeometry, floorMaterial);
  terrain.position.z = -depth / 2 + 10;
  scene.add(terrain);
  const grid = new GridHelper(depth + 60, 65, 0x42649b, 0x273650);
  grid.position.set(0, -3.05, terrain.position.z);
  grid.material.transparent = true;
  grid.material.opacity = 0.16;
  scene.add(grid);

  // Núcleo da abertura.
  const core = new Group();
  core.position.set(0, 0.15, 0);
  scene.add(core);
  const shell = new InstancedMesh(new BoxGeometry(0.76, 0.43, 0.5), metal, 96);
  shell.instanceMatrix.setUsage(DynamicDrawUsage);
  const transform = new Object3D();
  const blockSeeds = Array.from({ length: 96 }, (_, i) => {
    const row = Math.floor(i / 16);
    return { angle: ((i % 16) / 16) * Math.PI * 2 + (row % 2) * 0.12, latitude: (row / 5 - 0.5) * Math.PI * 0.8, radius: 2.18, wave: i * 0.73 };
  });
  core.add(shell);
  const nucleus = new Mesh(new IcosahedronGeometry(1.13, 1), edge);
  nucleus.add(new LineSegments(new EdgesGeometry(nucleus.geometry), new LineBasicMaterial({ color: 0xc4d6ff, transparent: true, opacity: 0.65 })));
  core.add(nucleus);
  const torusGeometry = new TorusGeometry(2.95, 0.025, 6, 100);
  const coreRings = [0, 1, 2].map((i) => {
    const ring = new Mesh(torusGeometry, i === 1 ? purple : blue);
    ring.rotation.set(0.6 + i * 0.7, i * 0.5, i * 0.8);
    core.add(ring);
    return ring;
  });

  // Estações dos projetos.
  const textures = new Set();
  const loader = new TextureLoader();
  const platformGeometry = new CylinderGeometry(2.65, 2.95, 0.22, 48);
  const logoGeometry = new PlaneGeometry(1.65, 1.65);
  const palette = [0x8e83ff, 0x7b9fff, 0x77d5f1, 0x9eaaff, 0x86b8ff, 0xa58bff];
  function sculpture(shape, material) {
    const group = new Group();
    if (shape === 'octahedron') {
      const octa = new Mesh(new OctahedronGeometry(1.7, 0), material);
      octa.scale.y = 1.2;
      group.add(octa, new LineSegments(new EdgesGeometry(new IcosahedronGeometry(2.15, 0)), new LineBasicMaterial({ color: 0x91b3ff })));
    } else if (shape === 'frames') {
      const frameGeometry = new TorusGeometry(1.65, 0.16, 6, 4);
      const a = new Mesh(frameGeometry, material);
      const b = new Mesh(frameGeometry, edge);
      a.rotation.z = Math.PI / 4;
      b.rotation.set(0, Math.PI / 2, Math.PI / 4);
      group.add(a, b);
    } else if (shape === 'page') {
      const page = new Mesh(new BoxGeometry(3.3, 2.2, 0.25), material);
      const bar = new Mesh(new BoxGeometry(3.3, 0.18, 0.3), edge);
      bar.position.y = 0.8;
      group.add(page, bar);
    } else if (shape === 'rings') {
      const ringGeometry = new TorusGeometry(1.4, 0.06, 6, 48);
      for (let i = 0; i < 3; i++) {
        const ring = new Mesh(ringGeometry, i === 1 ? edge : material);
        ring.rotation.set(i * 0.9, i * 0.6, 0);
        ring.scale.setScalar(1 + i * 0.22);
        group.add(ring);
      }
    } else {
      const shardGeometry = new BoxGeometry(0.5, 2.2, 0.5);
      for (let i = 0; i < 5; i++) {
        const shard = new Mesh(shardGeometry, material);
        const a = (i * Math.PI * 2) / 5;
        shard.position.set(Math.cos(a) * 1.3, Math.sin(i * 2) * 0.25, Math.sin(a) * 0.8);
        shard.rotation.z = -Math.cos(a) * 0.3;
        group.add(shard);
      }
    }
    return group;
  }
  const stations = stationElements.map((element, index) => {
    const color = palette[index % palette.length];
    const group = new Group();
    const z = -STATION_GAP * (index + 1);
    group.position.set(index % 2 ? -2.8 : 2.8, 0, z);
    scene.add(group);
    const material = new MeshStandardMaterial({ color, metalness: 0.25, roughness: 0.3, emissive: color, emissiveIntensity: 0.08, wireframe: true });
    const plinth = new Mesh(platformGeometry, metal);
    plinth.position.y = -2.55;
    const shape = sculpture(element.dataset.station, material);
    const texture = loader.load(element.dataset.icon, (loaded) => disposed && loaded.dispose());
    texture.colorSpace = SRGBColorSpace;
    textures.add(texture);
    const logo = new Mesh(logoGeometry, new MeshBasicMaterial({ map: texture, transparent: true, side: DoubleSide, toneMapped: false }));
    logo.position.set(0, 0.05, 1.9);
    const halo = new Mesh(torusGeometry, index === 0 ? purple : blue);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = -2.39;
    group.add(plinth, shape, logo, halo);
    return { element, group, shape, logo, halo, material, z, focus: 0, target: 0, spin: 0 };
  });
  function focusStation(event) {
    const station = stations.find((s) => s.element.id === event.detail.id);
    if (station) station.target = event.detail.on ? 1 : 0;
  }

  // Estrelas, portal (arquitetura e stack) e constelação (contato).
  const lastZ = -STATION_GAP * (stations.length + 1);
  const starPositions = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    starPositions[i * 3] = Math.sin(i * 127.1) * 38;
    starPositions[i * 3 + 1] = Math.cos(i * 311.7) * 15 + 3;
    starPositions[i * 3 + 2] = -((i * 17.13) % (depth + 20));
  }
  const starGeometry = new BufferGeometry();
  starGeometry.setAttribute('position', new BufferAttribute(starPositions, 3));
  const starMaterial = new PointsMaterial({ color: 0x9bafff, size: 0.035, transparent: true, opacity: 0.65 });
  scene.add(new Points(starGeometry, starMaterial));
  const portal = new Mesh(new TorusKnotGeometry(1.7, 0.12, 90, 8, 2, 3), edge);
  portal.position.set(4.2, 0, lastZ);
  scene.add(portal);
  const constellation = new Group();
  constellation.position.set(2, 0, lastZ - 13);
  scene.add(constellation);
  const count = 1600;
  const shapes = [0, 1, 2, 3].map((shape) => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = i / count;
      const a = i * 2.39996323;
      let x;
      let y;
      let z;
      if (shape === 0) {
        const r = Math.sqrt(1 - (u * 2 - 1) ** 2) * 2.6;
        x = Math.cos(a) * r;
        y = (u * 2 - 1) * 2.6;
        z = Math.sin(a) * r;
      } else if (shape === 1) {
        const r = 1.8 + Math.sin(i * 2.1) * 0.3;
        x = Math.cos(a) * r;
        y = Math.sin(a) * r;
        z = Math.sin(i * 0.63) * 0.6;
      } else if (shape === 2) {
        const side = i % 4;
        const t = ((i % 400) / 399) * 4 - 2;
        x = side < 2 ? t : side === 2 ? -2 : 2;
        y = side < 2 ? (side === 0 ? -1.4 : 1.4) : t * 0.7;
        z = Math.sin(i * 0.9) * 0.45;
      } else {
        x = (((i * 0.6180339) % 1) - 0.5) * 4;
        y = (u - 0.5) * 3;
        z = Math.sin(x * 2 + y * 2) * 0.7;
      }
      positions.set([x, y, z], i * 3);
    }
    return positions;
  });
  const particlePositions = new Float32Array(shapes[0]);
  const particleGeometry = new BufferGeometry();
  particleGeometry.setAttribute('position', new BufferAttribute(particlePositions, 3).setUsage(DynamicDrawUsage));
  const particleMaterial = new PointsMaterial({ color: 0x8fafff, size: 0.055, transparent: true, opacity: 0.9 });
  const particles = new Points(particleGeometry, particleMaterial);
  constellation.add(particles);

  // Cubo de tecnologias (o mesmo do cubo CSS): gira sozinho e segue o cursor na seção Stack.
  const techCube = new Group();
  techCube.position.set(3.4, 0.4, lastZ - 6.5);
  scene.add(techCube);
  const faceData = (() => {
    try {
      return JSON.parse(document.getElementById('cube-data')?.textContent || '[]');
    } catch {
      return [];
    }
  })();
  const faceTextures = faceData.map((face, i) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    const draw = () => {
      const g = canvas.getContext('2d');
      g.fillStyle = i % 2 ? '#211943' : '#121d44';
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(159,175,255,.75)';
      g.lineWidth = 6;
      g.strokeRect(10, 10, 236, 236);
      g.fillStyle = '#a9bfff';
      g.textAlign = 'center';
      g.font = '500 76px "Instrument Sans", "Segoe UI", sans-serif';
      g.fillText(face.symbol, 128, 138);
      g.fillStyle = '#edf2ff';
      g.font = '24px "DM Mono", Consolas, monospace';
      g.fillText(face.name, 128, 196);
      texture.needsUpdate = true;
    };
    draw();
    document.fonts?.ready.then(() => !disposed && draw());
    textures.add(texture);
    return texture;
  });
  let cubeMesh = null;
  if (faceTextures.length === 6) {
    cubeMesh = new Mesh(
      new BoxGeometry(2.3, 2.3, 2.3),
      faceTextures.map((map) => new MeshStandardMaterial({ map, metalness: 0.2, roughness: 0.55, emissive: 0x1a2a66, emissiveIntensity: 0.35 })),
    );
    cubeMesh.add(new LineSegments(new EdgesGeometry(cubeMesh.geometry), new LineBasicMaterial({ color: 0x9fb4ff })));
    techCube.add(cubeMesh);
  }
  const cubeOrbits = [0, 1].map((i) => {
    const orbit = new Mesh(new TorusGeometry(2.4 + i * 0.35, 0.018, 6, 96), i ? purple : blue);
    orbit.rotation.set(1.1 + i * 0.5, i * 0.8, 0.4);
    techCube.add(orbit);
    return orbit;
  });
  let cubeTurnX = 0;
  let cubeTurnY = 0;

  const lookAt = new Vector3();
  const destination = new Vector3();
  function refreshRoute() {
    const offsetOf = (id, offset) => {
      const element = document.getElementById(id);
      if (!element || element.hidden) return null;
      const rect = element.getBoundingClientRect();
      return Math.max(0, rect.top + scrollY + rect.height * offset - innerHeight * 0.35);
    };
    const stops = [
      { scroll: 0, object: core },
      ...stations.filter((s) => !s.element.hidden).map((s) => ({ scroll: offsetOf(s.element.id, 0.3), object: s.group })),
      { scroll: offsetOf('arquitetura', 0.1), object: portal },
      { scroll: offsetOf('stack', 0.02), object: techCube },
      { scroll: offsetOf('contato', 0.3), object: constellation },
    ];
    route = stops.filter((s) => s.scroll !== null).sort((a, b) => a.scroll - b.scroll);
  }
  function resize() {
    if (disposed) return;
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    refreshRoute();
  }
  function animate(now) {
    frame = 0;
    if (disposed || document.hidden) return;
    frame = requestAnimationFrame(animate);
    const frameMs = now - (last || now - 16.67);
    const dt = Math.min(frameMs / 1000, 0.05);
    frameAverage += (Math.min(frameMs, 120) - frameAverage) * 0.08;
    // Se o quadro ficar caro, baixa a resolução do canvas em vez de parar o movimento.
    if (elapsed > 2 && now - resolutionCheck > 1200) {
      resolutionCheck = now;
      const ratio = renderer.getPixelRatio();
      const ceiling = Math.min(devicePixelRatio, innerWidth < 600 ? 1.2 : 1.35);
      const next = frameAverage > 23 ? Math.max(Math.min(0.6, ceiling), ratio * 0.82) : frameAverage < 18 ? Math.min(ceiling, ratio * 1.08) : ratio;
      if (Math.abs(next - ratio) > 0.02) {
        renderer.setPixelRatio(next);
        renderer.setSize(innerWidth, innerHeight, false);
      }
    }
    last = now;
    elapsed += dt * motion;
    const damp = 1 - Math.exp(-8 * dt);
    if (returning) {
      // Volta da viagem: a câmera refaz o caminho até o início em vez de saltar.
      const k = MathUtils.smoothstep(now - returning.start, 0, 1300);
      progress = returning.from * (1 - k);
      if (k === 1 && scrollY < 16) returning = null;
    } else progress += (scrollY - progress) * (motion ? damp : 1);
    let a = route[0];
    let b = a;
    let t = 0;
    for (let i = 0; i < route.length - 1; i++) {
      if (progress >= route[i].scroll) {
        a = route[i];
        b = route[i + 1];
        t = MathUtils.clamp((progress - a.scroll) / Math.max(1, b.scroll - a.scroll), 0, 1);
      }
    }
    t = t * t * (3 - 2 * t);
    // Velocidade da rolagem: rolar rápido abre o campo de visão, estica as estrelas e inclina
    // a câmera na direção do movimento, como numa viagem. Parado, tudo volta ao normal.
    const moved = scrollY - lastScroll;
    lastScroll = scrollY;
    const instant = dt > 0 ? moved / dt : 0;
    speed += (instant - speed) * (1 - Math.exp(-6 * dt));
    const warp = motion ? MathUtils.clamp(Math.abs(speed) / 4200, 0, 1) : 0;
    const nextFov = BASE_FOV + warp * 9;
    if (Math.abs(nextFov - fov) > 0.05) {
      fov = nextFov;
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    starMaterial.size = 0.035 + warp * 0.06;
    roll += (Math.sign(speed) * warp * 0.05 - roll) * damp;
    destination.lerpVectors(a.object.position, b.object.position, t);
    const narrow = innerWidth < 760;
    const departure = MathUtils.smoothstep(-destination.z, 0, 12);
    const distance = narrow ? 19 : Math.max(10.8 + departure * 1.6, 6.6 / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.aspect));
    const shift = narrow ? 0 : -2.6 - departure * 0.25;
    const lift = narrow ? 0.9 - MathUtils.smoothstep(-destination.z, 3, 13) * 3.7 : 0.4;
    camera.position.set(destination.x + shift + Math.sin(t * Math.PI) * 0.8 + pointerX * 0.22, destination.y + 1.1 + pointerY * 0.12, destination.z + distance);
    lookAt.set(destination.x + shift, destination.y + lift, destination.z);
    camera.lookAt(lookAt);
    camera.rotateZ(roll);
    const pointing = motion && now - pointerSeen < 2500 ? 1 : 0;
    key.position.set(keyHome.x + pointerX * 9 * pointing, keyHome.y - pointerY * 6 * pointing, keyHome.z);
    key.target.position.copy(destination);
    key.target.updateMatrixWorld();
    rim.intensity += (5 + pointing * 2.5 - rim.intensity) * damp;

    const coreScale = 1 - MathUtils.smoothstep(-destination.z, 3, 7);
    core.visible = coreScale > 0.001;
    core.scale.setScalar(coreScale);
    const spread = MathUtils.clamp(progress / Math.max(1, innerHeight * 1.2), 0, 1);
    if (core.visible) {
      blockSeeds.forEach((seed, i) => {
        const wave = Math.sin(elapsed * 0.75 + seed.wave) * 0.045;
        const r = seed.radius + spread * (1.5 + Math.sin(seed.wave) * 0.6) + wave;
        transform.position.set(
          Math.cos(seed.angle) * Math.cos(seed.latitude) * r,
          Math.sin(seed.latitude) * r,
          Math.sin(seed.angle) * Math.cos(seed.latitude) * r,
        );
        transform.rotation.set(0, -seed.angle + Math.PI / 2, seed.latitude * 0.25 + spread * 0.25);
        transform.updateMatrix();
        shell.setMatrixAt(i, transform.matrix);
      });
      shell.instanceMatrix.needsUpdate = true;
      core.rotation.set(pointerY * 0.08, elapsed * 0.06, -0.12);
      nucleus.rotation.set(elapsed * 0.13, elapsed * 0.2, 0.2);
      coreRings.forEach((ring, i) => {
        ring.rotation.z = elapsed * (0.06 + i * 0.015);
      });
    }
    stations.forEach((station, index) => {
      station.focus += (station.target - station.focus) * damp;
      station.group.visible = !station.element.hidden && station.z <= destination.z + 4 && station.z >= destination.z - 24;
      if (!station.group.visible) return;
      // Projeto em foco no HTML (mouse ou teclado): a peça acelera, cresce um pouco e brilha.
      station.spin += dt * motion * (index % 2 ? -1 : 1) * (0.17 + station.focus * 0.55);
      station.shape.rotation.y = station.spin + pointerX * 0.35;
      station.shape.rotation.x = pointerY * 0.18;
      station.shape.scale.setScalar(1 + station.focus * 0.1);
      station.material.emissiveIntensity = 0.08 + station.focus * 0.55;
      station.halo.scale.setScalar(0.9 + station.focus * 0.12 + Math.sin(elapsed * 2.4) * 0.02 * station.focus);
      station.shape.position.y = Math.sin(elapsed * 0.9 + index) * 0.14;
      station.logo.rotation.y = camera.position.x > station.group.position.x ? 0.18 : -0.18;
    });
    // Portal, cubo e constelação ficam perto uns dos outros no fim da rota: cada um cresce
    // quando a câmera chega e encolhe quando ela segue, para não se sobreporem na tela.
    const near = (z, inner, outer) => 1 - MathUtils.smoothstep(Math.abs(destination.z - z), inner, outer);
    const portalSize = near(lastZ, 2.5, 6);
    portal.visible = portalSize > 0.01;
    portal.scale.setScalar(Math.max(0.001, portalSize));
    portal.rotation.set(elapsed * 0.12, elapsed * 0.18, 0);
    const cubeSize = near(techCube.position.z, 2.5, 6);
    techCube.visible = cubeSize > 0.01;
    techCube.scale.setScalar(Math.max(0.001, cubeSize));
    if (techCube.visible && cubeMesh) {
      cubeTurnX += (pointerY * 0.5 - cubeTurnX) * damp;
      cubeTurnY += (pointerX * 0.9 - cubeTurnY) * damp;
      cubeMesh.rotation.set(-0.3 + cubeTurnX + Math.sin(elapsed * 0.4) * 0.1, elapsed * 0.32 + cubeTurnY, 0);
      techCube.position.y = 0.4 + Math.sin(elapsed * 0.8) * 0.12;
      cubeOrbits.forEach((orbit, i) => {
        orbit.rotation.z = elapsed * (0.2 + i * 0.07) * (i ? -1 : 1);
      });
    }
    const starsSize = MathUtils.smoothstep(-destination.z, -(lastZ - 9), -(lastZ - 12.5));
    constellation.visible = starsSize > 0.01;
    constellation.scale.setScalar(Math.max(0.001, starsSize));
    if (constellation.visible) {
      const target = shapes[particleShape];
      for (let i = 0; i < particlePositions.length; i++) particlePositions[i] += (target[i] - particlePositions[i]) * damp;
      particleGeometry.attributes.position.needsUpdate = true;
      particles.rotation.y = Math.sin(elapsed * 0.18) * 0.3 + pointerX * 0.15;
    }
    renderer.render(scene, camera);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!disposed && !document.hidden) frame = requestAnimationFrame(animate);
  }
  function move(event) {
    if (event.pointerType === 'touch' || !motion) return;
    pointerX = (event.clientX / innerWidth) * 2 - 1;
    pointerY = (event.clientY / innerHeight) * 2 - 1;
    pointerSeen = performance.now();
  }
  function theme() {
    const light = document.documentElement.dataset.theme === 'light';
    scene.background.copy(light ? lightColor : darkColor);
    scene.fog.color.copy(scene.background);
    floorMaterial.color.set(light ? 0xb7c5db : 0x101b30);
    metal.color.set(light ? 0x8c9cb5 : 0x506381);
    hemi.intensity = light ? 4 : 3;
    starMaterial.opacity = light ? 0.3 : 0.65;
    particleMaterial.color.set(light ? 0x3155b4 : 0x8fafff);
  }
  const contactLinks = [...document.querySelectorAll('.social-link, .email-link')];
  const morphers = contactLinks.map((link, index) => {
    const handler = () => {
      particleShape = (index + 1) % shapes.length;
    };
    link.addEventListener('pointerenter', handler);
    link.addEventListener('focus', handler);
    return [link, handler];
  });
  function lost(event) {
    event.preventDefault();
    destroy();
    document.querySelector('.world')?.classList.remove('is-3d');
  }

  host.append(renderer.domElement);
  renderer.domElement.addEventListener('webglcontextlost', lost);
  addEventListener('pointermove', move, { passive: true });
  addEventListener('resize', resize, { passive: true });
  const layoutObserver = new ResizeObserver(refreshRoute);
  layoutObserver.observe(document.querySelector('main'));
  document.addEventListener('portfolio:layout', refreshRoute);
  document.addEventListener('portfolio:theme', theme);
  document.addEventListener('portfolio:reenter', reenter);
  document.addEventListener('portfolio:focus', focusStation);
  document.addEventListener('visibilitychange', sync);
  document.fonts?.ready.then(() => !disposed && refreshRoute());
  resize();
  theme();
  sync();

  function reenter() {
    returning = { start: performance.now(), from: progress };
  }
  function destroy() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    layoutObserver.disconnect();
    removeEventListener('pointermove', move);
    removeEventListener('resize', resize);
    document.removeEventListener('portfolio:layout', refreshRoute);
    document.removeEventListener('portfolio:theme', theme);
    document.removeEventListener('portfolio:reenter', reenter);
    document.removeEventListener('portfolio:focus', focusStation);
    document.removeEventListener('visibilitychange', sync);
    morphers.forEach(([link, handler]) => {
      link.removeEventListener('pointerenter', handler);
      link.removeEventListener('focus', handler);
    });
    renderer.domElement.removeEventListener('webglcontextlost', lost);
    const geometries = new Set();
    const materials = new Set();
    scene.traverse((object) => {
      if (object.geometry) geometries.add(object.geometry);
      if (object.material) [object.material].flat().forEach((material) => materials.add(material));
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    textures.forEach((texture) => texture.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  }
  return { failed: false, destroy };
}
