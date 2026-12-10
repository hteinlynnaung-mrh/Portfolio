const TECHNOLOGIES = [
  ["HTML5", "devicon-html5-plain", "#e34f26"],
  ["CSS3", "devicon-css3-plain", "#1572b6"],
  ["Bootstrap", "devicon-bootstrap-plain", "#7952b3"],
  ["JavaScript", "devicon-javascript-plain", "#f7df1e"],
  ["TypeScript", "devicon-typescript-plain", "#3178c6"],
  ["PHP", "devicon-php-plain", "#777bb4"],
  ["Laravel", "devicon-laravel-original", "#ff2d20"],
  ["Java", "devicon-java-plain", "#ed8b00"],
  ["Spring Boot", "devicon-spring-plain", "#6db33f"],
  ["Git", "devicon-git-plain", "#f05032"],
  ["GitHub", "devicon-github-original", "#181717"],
  ["Docker", "devicon-docker-plain", "#2496ed"],
  ["React", "devicon-react-original", "#61dafb"],
  ["React Native", "devicon-react-original", "#61dafb"],
  ["Tailwind CSS", "devicon-tailwindcss-plain", "#06b6d4"],
  ["Next.js", "devicon-nextjs-plain", "#111111"],
  ["Express.js", "devicon-express-original", "#555555"],
  ["Python", "devicon-python-plain", "#3776ab"],
  ["MongoDB", "devicon-mongodb-plain", "#47a248"],
  ["MySQL", "devicon-mysql-plain", "#4479a1"],
  ["PostgreSQL", "devicon-postgresql-plain", "#4169e1"],
];

const ORBITS = [
  { radius: 2.24, tilt: 1.12, heading: -0.44, speed: 0.26, phase: 0.15, firstSkill: 0, dark: 0x69c9ff, light: 0x356caa },
  { radius: 2.77, tilt: 0.88, heading: 0.36, speed: 0.19, phase: 0.45, firstSkill: 5, dark: 0xb598ff, light: 0x7957af },
  { radius: 3.27, tilt: 1.16, heading: -0.13, speed: 0.14, phase: 0.5, firstSkill: 12, dark: 0x67e6e4, light: 0x27818a },
];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

class TechnologySkillsGlobe {
  constructor() {
    this.container = document.getElementById("technology-skills-globe");
    this.host = document.getElementById("technology-skills-canvas");
    this.tooltip = document.getElementById("technology-skills-tooltip");
    if (!this.container || !this.host) return;
    if (!window.THREE) {
      this.showFallback();
      return;
    }

    this.nodes = [];
    this.orbits = [];
    this.nodePosition = new THREE.Vector3();
    this.pointer = new THREE.Vector2();
    this.raycaster = new THREE.Raycaster();
    this.drag = { active: false, x: 0, y: 0 };
    this.velocity = { x: 0, y: 0 };
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.hidden = document.hidden;
    this.hoveredNode = null;
    this.touchTooltipTimer = null;
    this.refreshTheme = this.refreshTheme.bind(this);
    this.resize = this.resize.bind(this);
    this.pointerMove = this.pointerMove.bind(this);
    this.pointerDown = this.pointerDown.bind(this);
    this.pointerUp = this.pointerUp.bind(this);
    this.visibilityChange = this.visibilityChange.bind(this);
  }

  async start() {
    if (!window.THREE) return;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (error) {
      this.showFallback();
      return;
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    this.renderer.setClearColor(0x000000, 0);
    this.host.appendChild(this.renderer.domElement);

    this.globeWorld = new THREE.Group();
    this.scene.add(this.globeWorld);
    this.addGlobe();
    this.addStars();
    this.addTwinkleStars();
    this.addShootingStars();
    this.addOrbits();
    this.themeObserver = new MutationObserver(this.refreshTheme);
    this.themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    await document.fonts.ready;
    await this.addNodes();
    this.applyThemeToScene();
    this.bindEvents();
    this.resize();
    this.animate();
  }

  addGlobe() {
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(1.9, 64, 48),
      new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: true,
      })
    );
    earth.visible = false;
    const textureUrl = new URL("../images/earth-blue-marble.webp", import.meta.url);
    earth.material.map = new THREE.TextureLoader().load(textureUrl.href, () => {
      earth.visible = true;
    });
    this.globeWorld.rotation.set(0.25, -1.95, 0);
    this.globeWorld.add(earth);

    const atmosphere = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.radialTexture(),
        color: 0x3478ff,
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    atmosphere.scale.set(5.9, 5.9, 1);
    atmosphere.renderOrder = -1;
    this.scene.add(atmosphere);
    this.earth = earth;
    this.atmosphere = atmosphere;
    this.applyThemeToScene();
  }

  applyThemeToScene() {
    const light = document.documentElement.dataset.theme === "light";
    if (!this.earth || !this.atmosphere) return;
    const blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    this.earth.material.opacity = light ? 0.54 : 0.68;
    this.atmosphere.material.color.set(light ? 0xc7d2df : 0x3478ff);
    this.atmosphere.material.opacity = light ? 0.18 : 0.2;
    this.atmosphere.material.blending = blending;
    this.atmosphere.material.needsUpdate = true;

    if (this.stars) {
      this.stars.material.color.set(light ? 0x9aa8b8 : 0x9bcaff);
      this.stars.material.opacity = light ? 0.3 : 0.55;
    }
    this.twinkleStars?.forEach((star, index) => {
      star.material.color.set(light ? (index % 2 ? 0x6f89a8 : 0x8b6bb8) : (index % 2 ? 0x9fd9ff : 0xd8b6ff));
      star.material.opacity = light ? 0.42 : 0.78;
      star.material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      star.material.needsUpdate = true;
    });
    this.shootingStars?.forEach((shootingStar, index) => {
      const color = light ? (index % 2 ? 0x5f83ad : 0x8062b5) : (index % 2 ? 0xb9e7ff : 0xe7c6ff);
      [shootingStar.line.material, shootingStar.head.material].forEach((material) => {
        material.color.set(color);
        material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
        material.needsUpdate = true;
      });
    });
    this.orbits.forEach((orbit) => {
      const color = light ? orbit.light : orbit.dark;
      orbit.paths.forEach((path, index) => {
        path.material.color.set(color);
        path.material.opacity = index === 0 ? 0.45 : 0.24;
        path.material.blending = blending;
      });
      orbit.sparks.forEach((spark) => {
        spark.material.color.set(color);
        spark.material.blending = blending;
      });
    });
  }

  refreshTheme() {
    if (this.atmosphere) {
      const previousMap = this.atmosphere.material.map;
      this.atmosphere.material.map = this.radialTexture();
      this.atmosphere.material.needsUpdate = true;
      previousMap?.dispose();
    }
    this.applyThemeToScene();
    this.nodes.forEach((node) => {
      if (!node.mesh) return;
      const previousMap = node.mesh.material.map;
      node.mesh.material.map = this.tileTexture(node.name, node.icon, node.color);
      node.mesh.material.needsUpdate = true;
      previousMap?.dispose();
    });
  }

  radialTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const context = canvas.getContext("2d");
    const gradient = context.createRadialGradient(64, 64, 2, 64, 64, 64);
    const light = document.documentElement.dataset.theme === "light";
    gradient.addColorStop(0, light ? "rgba(255, 255, 255, .7)" : "rgba(48, 142, 255, .62)");
    gradient.addColorStop(0.42, light ? "rgba(190, 205, 222, .2)" : "rgba(81, 70, 224, .18)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
  }

  addStars() {
    const positions = new Float32Array(320 * 3);
    for (let index = 0; index < positions.length; index += 3) {
      positions[index] = (Math.random() - 0.5) * 13;
      positions[index + 1] = (Math.random() - 0.5) * 8;
      positions[index + 2] = (Math.random() - 0.5) * 4 - 2;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    this.stars = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color: 0x9bcaff,
        size: 0.018,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthTest: false,
        depthWrite: false,
      })
    );
    this.stars.renderOrder = -2;
    this.scene.add(this.stars);
  }

  addTwinkleStars() {
    const texture = this.twinkleTexture();
    const light = document.documentElement.dataset.theme === "light";
    this.twinkleStars = [];
    for (let index = 0; index < 64; index += 1) {
      const star = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: texture,
          color: light ? (index % 2 ? 0x6f89a8 : 0x8b6bb8) : (index % 2 ? 0x9fd9ff : 0xd8b6ff),
          transparent: true,
          opacity: light ? 0.42 : 0.78,
          blending: light ? THREE.NormalBlending : THREE.AdditiveBlending,
          depthTest: false,
          depthWrite: false,
        })
      );
      const angle = index * 2.39996;
      const radius = 2.8 + (index % 6) * 0.72;
      star.position.set(
        Math.cos(angle) * radius * 1.25,
        Math.sin(angle) * radius * 0.62,
        -3.4 - (index % 4) * 0.25
      );
      const size = 0.1 + (index % 4) * 0.035;
      star.scale.set(size, size, 1);
      star.userData.phase = index * 0.91;
      star.userData.baseSize = size;
      star.renderOrder = -2;
      this.scene.add(star);
      this.twinkleStars.push(star);
    }
  }

  addShootingStars() {
    const texture = this.twinkleTexture();
    const light = document.documentElement.dataset.theme === "light";
    this.shootingStars = [];
    for (let index = 0; index < 6; index += 1) {
      const color = light ? (index % 2 ? 0x5f83ad : 0x8062b5) : (index % 2 ? 0xb9e7ff : 0xe7c6ff);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
      const line = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({
          color,
          transparent: true,
          opacity: 0,
          blending: light ? THREE.NormalBlending : THREE.AdditiveBlending,
          depthTest: false,
          depthWrite: false,
        })
      );
      const head = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: texture,
          color,
          transparent: true,
          opacity: 0,
          blending: light ? THREE.NormalBlending : THREE.AdditiveBlending,
          depthTest: false,
          depthWrite: false,
        })
      );
      head.scale.set(0.16, 0.16, 1);
      line.renderOrder = -1;
      head.renderOrder = -1;
      this.scene.add(line, head);
      this.shootingStars.push({ line, head, phase: index * 0.71, speed: 0.09 + (index % 3) * 0.018 });
    }
  }

  twinkleTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const context = canvas.getContext("2d");
    const center = 64;
    const glow = context.createRadialGradient(center, center, 0, center, center, 58);
    glow.addColorStop(0, "rgba(255,255,255,1)");
    glow.addColorStop(0.12, "rgba(255,255,255,.95)");
    glow.addColorStop(0.34, "rgba(190,225,255,.4)");
    glow.addColorStop(1, "rgba(190,225,255,0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, 128, 128);
    context.save();
    context.translate(center, center);
    context.rotate(Math.PI / 4);
    const ray = context.createLinearGradient(0, -54, 0, 54);
    ray.addColorStop(0, "rgba(255,255,255,0)");
    ray.addColorStop(0.5, "rgba(255,255,255,.95)");
    ray.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = ray;
    context.fillRect(-1.5, -54, 3, 108);
    context.restore();
    return new THREE.CanvasTexture(canvas);
  }

  async getIcon(className) {
    if (!className) return null;
    const classNames = [className];
    if (className.endsWith("-original")) classNames.push(className.replace("-original", "-plain"));
    for (const candidate of classNames) {
      const element = document.createElement("i");
      element.className = `${candidate} colored`;
      element.style.cssText = "position:absolute;visibility:hidden;";
      document.body.appendChild(element);
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const style = getComputedStyle(element, "::before");
      const content = style.content.replace(/["']/g, "");
      const family = style.fontFamily || "Arial";
      element.remove();
      if (!content || content === "none") continue;
      const fonts = await document.fonts.load(`112px ${family}`, content).catch(() => []);
      if (fonts.length) return { content, family };
    }
    return null;
  }

  async addNodes() {
    this.orbits.forEach((orbit) => {
      orbit.technologies.forEach((technology, index) => {
        const phase = orbit.phase + index * orbit.spacing;
        this.createNode(technology, orbit, phase);
      });
    });
    await Promise.all(this.nodes.map((node) => node.ready));
  }

  createNode(technology, orbit, phase) {
    const [name, iconClass, color] = technology;
    const group = new THREE.Group();
    const node = {
      group,
      orbit,
      phase,
      color,
      name,
      icon: null,
      mesh: null,
      ready: null,
    };
    node.ready = this.getIcon(iconClass).then((icon) => {
      node.icon = icon;
      const texture = this.tileTexture(name, icon, color);
      const mesh = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: texture,
          transparent: true,
          depthTest: true,
          depthWrite: false,
          color: 0xffffff,
        })
      );
      // Draw icons after the Earth so its depth clips them at the horizon.
      mesh.renderOrder = 1;
      mesh.userData.node = node;
      node.mesh = mesh;
      group.add(mesh);
      orbit.plane.add(group);
    });
    this.nodes.push(node);
  }

  tileTexture(name, icon, color) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 512;
    const context = canvas.getContext("2d");
    context.scale(2, 2);
    const center = 128;
    const radius = 108;
    context.beginPath();
    for (let index = 0; index < 6; index += 1) {
      const angle = Math.PI / 3 * index + Math.PI / 6;
      const x = center + Math.cos(angle) * radius;
      const y = center + Math.sin(angle) * radius;
      index ? context.lineTo(x, y) : context.moveTo(x, y);
    }
    context.closePath();
    const light = document.documentElement.dataset.theme === "light";
    if (name === "JLPT N2") {
      const jlptGradient = context.createLinearGradient(32, 32, 224, 224);
      if (light) {
        jlptGradient.addColorStop(0, "#fff0f0");
        jlptGradient.addColorStop(0.52, "#ffd0d0");
        jlptGradient.addColorStop(1, "#ff9d9d");
      } else {
        jlptGradient.addColorStop(0, "#8d3445");
        jlptGradient.addColorStop(0.52, "#5a1f2b");
        jlptGradient.addColorStop(1, "#32101a");
      }
      context.fillStyle = jlptGradient;
    } else {
      context.fillStyle = light ? "rgba(248, 252, 255, .98)" : "rgba(2, 2, 4, 1)";
    }
    context.shadowColor = color;
    context.shadowBlur = 12;
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = color;
    context.lineWidth = 5;
    context.stroke();

    if (name === "JLPT N2") {
      context.beginPath();
      for (let index = 0; index < 6; index += 1) {
        const angle = Math.PI / 3 * index + Math.PI / 6;
        const innerRadius = 88;
        const x = center + Math.cos(angle) * innerRadius;
        const y = center + Math.sin(angle) * innerRadius;
        index ? context.lineTo(x, y) : context.moveTo(x, y);
      }
      context.closePath();
      context.strokeStyle = light ? "rgba(145, 34, 49, .42)" : "rgba(255, 224, 224, .45)";
      context.lineWidth = 3;
      context.stroke();
      context.beginPath();
      context.moveTo(72, 128);
      context.lineTo(94, 128);
      context.moveTo(162, 128);
      context.lineTo(184, 128);
      context.strokeStyle = light ? "rgba(145, 34, 49, .56)" : "rgba(255, 224, 224, .58)";
      context.lineWidth = 4;
      context.stroke();
    }

    context.beginPath();
    for (let index = 0; index < 6; index += 1) {
      const angle = Math.PI / 3 * index + Math.PI / 6;
      const innerRadius = 96;
      const x = center + Math.cos(angle) * innerRadius;
      const y = center + Math.sin(angle) * innerRadius;
      index ? context.lineTo(x, y) : context.moveTo(x, y);
    }
    context.closePath();
    context.strokeStyle = light ? "rgba(16, 33, 58, .24)" : "rgba(235, 248, 255, .24)";
    context.lineWidth = 1.5;
    context.stroke();

    if (name === "JLPT N2") {
      context.font = "800 27px Montserrat, sans-serif";
      context.fillStyle = light ? "#10213a" : "#ffffff";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText("JLPT-N2", center, 128);
    } else {
      const label = icon?.content ?? name.slice(0, 3).toUpperCase();
      context.font = icon ? `112px ${icon.family}` : "700 50px sans-serif";
      const neutralBrand = ["GitHub", "Next.js", "Express.js"].includes(name);
      context.fillStyle = neutralBrand ? (light ? "#10213a" : "#ffffff") : color;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.shadowColor = color;
      context.shadowBlur = 14;
      context.strokeStyle = light ? "rgba(255, 255, 255, .7)" : "rgba(0, 0, 0, .55)";
      context.lineWidth = 2;
      context.strokeText(label, center, 128);
      context.fillText(label, center, 128);
    }
    context.shadowBlur = 0;
    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    return texture;
  }

  addOrbits() {
    const texture = this.twinkleTexture();
    this.orbits = ORBITS.map((orbit, index) => {
      const technologies = TECHNOLOGIES.slice(orbit.firstSkill, ORBITS[index + 1]?.firstSkill);
      const spacing = 2 * Math.PI / Math.max(1, technologies.length);
      const plane = new THREE.Group();
      plane.rotation.set(orbit.tilt, 0, orbit.heading, "ZXY");
      const paths = [0, Math.PI].map((startAngle) => {
        const segments = 64;
        const positions = new Float32Array((segments + 1) * 3);
        for (let vertex = 0; vertex <= segments; vertex += 1) {
          const angle = startAngle + vertex * Math.PI / segments;
          positions[vertex * 3] = Math.cos(angle) * orbit.radius;
          positions[vertex * 3 + 1] = Math.sin(angle) * orbit.radius;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const path = new THREE.Line(geometry, new THREE.LineBasicMaterial({
          transparent: true,
          depthTest: false,
          depthWrite: false,
        }));
        // The rear half of the orbit shows through the Earth.
        path.renderOrder = startAngle === 0 ? 0 : -0.5;
        return path;
      });
      const sparks = [1.5, technologies.length - 1.5].map((slot) => {
        const spark = new THREE.Sprite(new THREE.SpriteMaterial({
          map: texture,
          transparent: true,
          depthTest: false,
          depthWrite: false,
        }));
        spark.userData.phase = orbit.phase + slot * spacing;
        return spark;
      });
      plane.add(...paths, ...sparks);
      this.scene.add(plane);
      return { ...orbit, plane, paths, sparks, technologies, spacing };
    });
  }

  bindEvents() {
    this.resizeObserver = new ResizeObserver(this.resize);
    this.resizeObserver.observe(this.host);
    document.addEventListener("visibilitychange", this.visibilityChange);
    this.host.addEventListener("pointermove", this.pointerMove);
    this.host.addEventListener("pointerdown", this.pointerDown);
    this.host.addEventListener("pointerup", this.pointerUp);
    this.host.addEventListener("pointerleave", this.pointerUp);
  }

  pointerMove(event) {
    const bounds = this.host.getBoundingClientRect();
    this.pointer.x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
    this.pointer.y = -(event.clientY - bounds.top) / bounds.height * 2 + 1;
    if (this.drag.active) {
      this.velocity.y = (event.clientX - this.drag.x) * 0.004;
      this.velocity.x = (event.clientY - this.drag.y) * 0.003;
      this.drag.x = event.clientX;
      this.drag.y = event.clientY;
    }
    this.updateHover();
  }

  pointerDown(event) {
    const bounds = this.host.getBoundingClientRect();
    this.pointer.x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
    this.pointer.y = -(event.clientY - bounds.top) / bounds.height * 2 + 1;
    this.drag.active = true;
    this.drag.x = event.clientX;
    this.drag.y = event.clientY;
    this.drag.moved = false;
    this.updateHover();
    this.host.setPointerCapture?.(event.pointerId);
  }

  pointerUp(event) {
    this.drag.active = false;
    if (event.type === "pointerleave" && event.pointerType !== "touch") {
      this.setHovered(null);
    }
    if (event.pointerType === "touch" && this.hoveredNode) {
      clearTimeout(this.touchTooltipTimer);
      this.touchTooltipTimer = setTimeout(() => this.setHovered(null), 3200);
    }
    this.host.releasePointerCapture?.(event.pointerId);
  }

  updateHover() {
    if (!this.renderer || !this.nodes.length) return;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const meshes = this.nodes.filter((node) => node.mesh).map((node) => node.mesh);
    if (this.earth.visible) meshes.push(this.earth);
    const hit = this.raycaster.intersectObjects(meshes)[0];
    this.setHovered(hit?.object?.userData?.node || null);
  }

  setHovered(node) {
    if (this.hoveredNode === node) return;
    this.hoveredNode = node;
    if (!this.tooltip) return;
    if (!node) {
      this.tooltip.classList.remove("is-visible");
      this.tooltip.setAttribute("aria-hidden", "true");
      return;
    }
    this.tooltip.textContent = node.name;
    this.tooltip.classList.add("is-visible");
    this.tooltip.setAttribute("aria-hidden", "false");
    this.positionTooltip(node);
  }

  positionTooltip(node) {
    if (!this.tooltip || !node?.mesh) return;
    const point = node.group.getWorldPosition(this.nodePosition);
    const distance = point.distanceTo(this.camera.position);
    point.project(this.camera);
    if (this.earth.visible) {
      this.earth.updateWorldMatrix(true, false);
      this.raycaster.setFromCamera(point, this.camera);
      const earthHit = this.raycaster.intersectObject(this.earth)[0];
      if (earthHit && earthHit.distance < distance) {
        this.setHovered(null);
        return;
      }
    }
    const left = (point.x + 1) * 50;
    const top = (-point.y + 1) * 50;
    this.tooltip.style.left = `${Math.max(8, Math.min(92, left))}%`;
    this.tooltip.style.top = `${Math.max(8, Math.min(88, top))}%`;
  }

  visibilityChange() {
    this.hidden = document.hidden;
    if (!this.hidden) {
      this.clock.getDelta();
      this.lastFrame = performance.now();
      this.animate();
    }
  }

  showFallback() {
    this.container.classList.add("is-fallback");
    if (this.tooltip) {
      this.tooltip.textContent = "Technology skills";
      this.tooltip.classList.add("is-visible");
      this.tooltip.setAttribute("aria-hidden", "false");
    }
    this.host.innerHTML = `<div class="technology-skills-fallback">${TECHNOLOGIES.map(([name, , color]) => `<span style="--technology-color:${color}">${name}</span>`).join("")}</div>`;
  }

  resize() {
    const width = this.host.clientWidth;
    const height = this.host.clientHeight;
    if (!width || !height) return;
    this.camera.aspect = width / height;
    // Fit the outer orbit without moving individual icons off their paths.
    const halfWidth = Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5)) * this.camera.aspect;
    const framedRadius = ORBITS[ORBITS.length - 1].radius + 0.52;
    this.camera.position.z = Math.max(11.6, framedRadius / halfWidth);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  animate() {
    if (this.hidden) return;
    this.frame = requestAnimationFrame(() => this.animate());
    const delta = Math.min(this.clock.getDelta(), 0.05);
    const staticMode = reduceMotion.matches;
    if (!staticMode) this.elapsed += delta;
    const time = this.elapsed;
    if (!staticMode && !this.drag.active) this.velocity.y += 0.000015;
    this.velocity.x *= 0.94;
    this.velocity.y *= 0.985;
    // Dragging rotates the Earth independently of the orbiting icons.
    this.globeWorld.rotation.x += this.velocity.x;
    this.globeWorld.rotation.y += this.velocity.y;

    this.nodes.forEach((node) => {
      if (!node.mesh) return;
      const { radius, speed } = node.orbit;
      const angle = time * speed + node.phase;
      node.group.position.set(radius * Math.cos(angle), radius * Math.sin(angle), 0);
      const depth = 0.5 + node.group.getWorldPosition(this.nodePosition).z / (2 * radius);
      const selected = node === this.hoveredNode;
      node.mesh.scale.setScalar((0.38 + depth * 0.14) * (selected ? 1.18 : 1));
      node.mesh.material.opacity = Math.min(1, 0.72 + depth * 0.28 + (selected ? 0.12 : 0));
      if (selected) this.positionTooltip(node);
    });

    this.orbits.forEach(({ radius, speed, sparks }) => {
      sparks.forEach((spark) => {
        const angle = time * speed + spark.userData.phase;
        spark.position.set(radius * Math.cos(angle), radius * Math.sin(angle), 0);
        const twinkle = 0.5 + 0.5 * Math.sin(time * 3 + spark.userData.phase);
        spark.scale.setScalar(0.16 + twinkle * 0.06);
        spark.material.opacity = 0.58 + twinkle * 0.38;
      });
    });
    this.stars.rotation.y += staticMode ? 0 : 0.0001;
    this.twinkleStars?.forEach((star) => {
      const twinkle = staticMode ? 1 : 0.68 + (Math.sin(time * 1.7 + star.userData.phase) + 1) * 0.23;
      const size = star.userData.baseSize * (0.9 + twinkle * 0.18);
      star.scale.set(size, size, 1);
      star.material.opacity = (document.documentElement.dataset.theme === "light" ? 0.42 : 0.78) * twinkle;
    });
    this.shootingStars?.forEach((shootingStar) => {
      const progress = (time * shootingStar.speed + shootingStar.phase) % 1;
      const travel = progress * 18 - 9;
      const x = travel;
      const y = 3.2 - progress * 6.4;
      const tailLength = 0.95;
      const positions = shootingStar.line.geometry.attributes.position.array;
      positions[0] = x;
      positions[1] = y;
      positions[2] = -3.25;
      positions[3] = x - tailLength;
      positions[4] = y + tailLength * 0.34;
      positions[5] = -3.25;
      shootingStar.line.geometry.attributes.position.needsUpdate = true;
      shootingStar.head.position.set(x, y, -3.25);
      const visibility = Math.sin(Math.PI * progress);
      const themeOpacity = document.documentElement.dataset.theme === "light" ? 0.6 : 0.9;
      shootingStar.line.material.opacity = visibility * themeOpacity;
      shootingStar.head.material.opacity = visibility * Math.min(1, themeOpacity + 0.12);
    });
    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.resizeObserver?.disconnect();
    document.removeEventListener("visibilitychange", this.visibilityChange);
    this.host.removeEventListener("pointermove", this.pointerMove);
    this.host.removeEventListener("pointerdown", this.pointerDown);
    this.host.removeEventListener("pointerup", this.pointerUp);
    this.host.removeEventListener("pointerleave", this.pointerUp);
    clearTimeout(this.touchTooltipTimer);
    this.themeObserver?.disconnect();
    this.scene?.traverse((object) => {
      object.geometry?.dispose();
      if (object.material) {
        object.material.map?.dispose();
        object.material.dispose();
      }
    });
    this.renderer?.dispose();
  }
}

function initializeTechnologySkillsGlobe(attempt = 0) {
  if (!window.THREE) {
    if (attempt < 50) {
      window.setTimeout(() => initializeTechnologySkillsGlobe(attempt + 1), 100);
    }
    return;
  }

  const globe = new TechnologySkillsGlobe();
  if (globe.container) {
    window.__technologySkillsGlobe = globe;
    globe.start().catch(() => globe.showFallback());
  }
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", () => initializeTechnologySkillsGlobe(), { once: true });
} else {
  initializeTechnologySkillsGlobe();
}
