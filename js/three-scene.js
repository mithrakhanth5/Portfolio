/**
 * Mithran Automations — 3D WebGL Intelligent Workflow Mesh
 * Built with Three.js (r128)
 * Aesthetic: Deep Obsidian + Warm Champagne Gold (#E4BE83) + Electric Blue (#3B82F6)
 * Executive, restrained, high-contrast background choreography.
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
      gold: 0xE4BE83,
      blue: 0x3B82F6,
      emerald: 0x25D366,
      fogDark: 0x0A0C10,
      fogLight: 0xF8FAFC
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
    this.scene.fog = new THREE.FogExp2(this.colors.fogDark, 0.025);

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
    // Interconnected neural/workflow node network
    const nodeCount = 65;
    const nodes = [];
    const spreadX = 16;
    const spreadY = 10;
    const spreadZ = 8;

    const nodeGeo = new THREE.SphereGeometry(0.065, 12, 12);
    const goldMat = new THREE.MeshBasicMaterial({ color: this.colors.gold, transparent: true, opacity: 0.75 });
    const blueMat = new THREE.MeshBasicMaterial({ color: this.colors.blue, transparent: true, opacity: 0.7 });

    this.nodeMeshes = [];

    for (let i = 0; i < nodeCount; i++) {
      const x = (Math.random() - 0.5) * spreadX;
      const y = (Math.random() - 0.5) * spreadY;
      const z = (Math.random() - 0.5) * spreadZ;
      const vec = new THREE.Vector3(x, y, z);
      nodes.push(vec);

      const mesh = new THREE.Mesh(nodeGeo, i % 3 === 0 ? blueMat : goldMat);
      mesh.position.copy(vec);
      mesh.userData = {
        baseY: y,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.6
      };
      this.rootGroup.add(mesh);
      this.nodeMeshes.push(mesh);
    }

    // Connect nearby nodes with crisp 1px lines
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
      color: this.colors.gold,
      transparent: true,
      opacity: 0.14
    });

    this.networkLines = new THREE.LineSegments(lineGeo, this.lineMat);
    this.rootGroup.add(this.networkLines);
  }

  createOrbitalPipelines() {
    // Two subtle architectural orbital rings representing continuous 24/7 pipelines
    this.orbitals = [];

    const configs = [
      { radius: 5.5, color: this.colors.gold, opacity: 0.16, rx: 1.15, ry: 0.35, speed: 0.0018 },
      { radius: 7.2, color: this.colors.blue, opacity: 0.12, rx: -0.75, ry: 0.9, speed: -0.0012 }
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
      size: 0.055,
      color: this.colors.gold,
      transparent: true,
      opacity: 0.35
    });

    this.particles = new THREE.Points(geo, this.particleMat);
    this.scene.add(this.particles);
  }

  setTheme(isLight) {
    if (!this.scene) return;
    this.scene.fog.color.setHex(isLight ? this.colors.fogLight : this.colors.fogDark);
    if (this.lineMat) this.lineMat.opacity = isLight ? 0.22 : 0.14;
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

    // Gentle executive rotation & scroll parallax
    if (this.rootGroup) {
      this.rootGroup.rotation.y = elapsed * 0.03 + this.mouse.x * 0.18;
      this.rootGroup.rotation.x = this.mouse.y * 0.1 + this.scrollProgress * 0.35;
      this.rootGroup.position.x = window.innerWidth > 960 ? 2.5 - this.scrollProgress * 4.5 : 0;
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
