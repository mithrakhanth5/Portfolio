/**
 * Mithran Automation — 3D WebGL Intelligent Workflow Mesh
 * Theme: Pure Black (#000000) + Electric Cyan (#38BDF8) + Deep Electric Blue (#0088FF)
 */

class AutomationMeshScene {
  constructor() {
    this.container = document.getElementById('webgl-canvas-container');
    if (!this.container || typeof THREE === 'undefined') return;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.scrollProgress = 0;

    this.colors = {
      cyan: 0x0284C7,
      blue: 0x0077FF,
      fogLight: 0xFFFFFF,
      fogDark: 0x111827
    };

    this.init();
    this.createAutomationMesh();
    this.createOrbitalPipelines();
    this.createDataParticles();
    this.bindEvents();
    this.animate();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(this.colors.fogLight, 0.022);

    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 100);
    this.camera.position.set(0, 0.5, 18);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    this.clock = new THREE.Clock();
    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);
  }

  createAutomationMesh() {
    const nodeCount = 68;
    const nodes = [];
    const spreadX = 16;
    const spreadY = 10;
    const spreadZ = 8;

    const nodeGeo = new THREE.SphereGeometry(0.058, 12, 12);
    const cyanMat = new THREE.MeshBasicMaterial({ color: this.colors.cyan, transparent: true, opacity: 0.45 });
    const blueMat = new THREE.MeshBasicMaterial({ color: this.colors.blue, transparent: true, opacity: 0.45 });

    for (let i = 0; i < nodeCount; i++) {
      const x = (Math.random() - 0.5) * spreadX;
      const y = (Math.random() - 0.5) * spreadY;
      const z = (Math.random() - 0.5) * spreadZ;
      const vec = new THREE.Vector3(x, y, z);
      nodes.push(vec);

      const mesh = new THREE.Mesh(nodeGeo, i % 2 === 0 ? cyanMat : blueMat);
      mesh.position.copy(vec);
      this.rootGroup.add(mesh);
    }

    const linePositions = [];
    const maxDist = 3.6;
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        if (nodes[i].distanceTo(nodes[j]) < maxDist) {
          linePositions.push(nodes[i].x, nodes[i].y, nodes[i].z);
          linePositions.push(nodes[j].x, nodes[j].y, nodes[j].z);
        }
      }
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    this.lineMat = new THREE.LineBasicMaterial({
      color: this.colors.blue,
      transparent: true,
      opacity: 0.13
    });

    this.networkLines = new THREE.LineSegments(lineGeo, this.lineMat);
    this.rootGroup.add(this.networkLines);
  }

  createOrbitalPipelines() {
    this.orbitals = [];
    const configs = [
      { radius: 5.5, color: this.colors.cyan, opacity: 0.18, rx: 1.15, ry: 0.35, speed: 0.0018 },
      { radius: 7.2, color: this.colors.blue, opacity: 0.14, rx: -0.75, ry: 0.9, speed: -0.0012 }
    ];

    configs.forEach(cfg => {
      const geo = new THREE.TorusGeometry(cfg.radius, 0.012, 8, 120);
      const mat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity
      });
      const ring = new THREE.Mesh(geo, mat);
      ring.rotation.x = cfg.rx;
      ring.rotation.y = cfg.ry;
      this.rootGroup.add(ring);
      this.orbitals.push({ mesh: ring, speed: cfg.speed });
    });
  }

  createDataParticles() {
    const count = 260;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particleMat = new THREE.PointsMaterial({
      size: 0.048,
      color: this.colors.cyan,
      transparent: true,
      opacity: 0.2
    });

    this.particles = new THREE.Points(geo, this.particleMat);
    this.scene.add(this.particles);
  }

  setTheme(isDark) {
    if (!this.scene) return;
    this.scene.fog.color.setHex(isDark ? this.colors.fogDark : this.colors.fogLight);
    if (this.lineMat) this.lineMat.opacity = isDark ? 0.18 : 0.13;
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(this.width, this.height);
    });

    window.addEventListener('mousemove', (e) => {
      this.mouse.targetX = (e.clientX / this.width) * 2 - 1;
      this.mouse.targetY = -(e.clientY / this.height) * 2 + 1;
    }, { passive: true });

    window.addEventListener('scroll', () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      this.scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    }, { passive: true });
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const elapsed = this.clock.getElapsedTime();
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.04;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.04;

    if (this.rootGroup) {
      this.rootGroup.rotation.y = elapsed * 0.03 + this.mouse.x * 0.18;
      this.rootGroup.rotation.x = this.mouse.y * 0.1 + this.scrollProgress * 0.35;
      this.rootGroup.position.x = window.innerWidth > 960 ? 3.8 - this.scrollProgress * 3.0 : 1.4;
      this.rootGroup.position.z = -1.8;
    }

    if (this.orbitals) {
      this.orbitals.forEach(item => {
        item.mesh.rotation.z += item.speed;
      });
    }

    if (this.particles) {
      this.particles.rotation.y = -elapsed * 0.015;
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.automationScene = new AutomationMeshScene();
});
