/* ============================================================
   FORME — Living by Design
   Main Script: Three.js 3D, Animations, Interactions
   ============================================================ */

'use strict';

/* ── Wait for DOM ── */
document.addEventListener('DOMContentLoaded', () => {

  /* ────────────────────────────────────────────
     1. LOADER
  ──────────────────────────────────────────── */
  const loader = document.getElementById('loader');
  setTimeout(() => {
    loader.classList.add('hidden');
    // Trigger hero reveals
    document.querySelectorAll('.hero .reveal-up').forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), 200 + i * 150);
    });
  }, 1800);


  /* ────────────────────────────────────────────
     2. CUSTOM CURSOR
  ──────────────────────────────────────────── */
  const cursor     = document.getElementById('cursor');
  const cursorDot  = document.getElementById('cursorDot');
  let mouseX = -100, mouseY = -100;
  let curX = -100,   curY = -100;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top  = mouseY + 'px';
  });

  // Smooth cursor lag
  (function animateCursor() {
    curX += (mouseX - curX) * 0.14;
    curY += (mouseY - curY) * 0.14;
    cursor.style.left = curX + 'px';
    cursor.style.top  = curY + 'px';
    requestAnimationFrame(animateCursor);
  })();

  // Hover states
  document.querySelectorAll('a, button, .product-card, .testimonial-card, .dot').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
  });
  document.addEventListener('mousedown', () => cursor.classList.add('click'));
  document.addEventListener('mouseup',   () => cursor.classList.remove('click'));


  /* ────────────────────────────────────────────
     3. NAVIGATION
  ──────────────────────────────────────────── */
  const nav       = document.getElementById('nav');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu= document.getElementById('mobileMenu');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  });

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });

  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });


  /* ────────────────────────────────────────────
     4. DARK MODE TOGGLE
  ──────────────────────────────────────────── */
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme  = localStorage.getItem('forme-theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next    = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('forme-theme', next);
    // Update Three.js scenes on theme switch
    updateSceneThemes(next);
  });


  /* ────────────────────────────────────────────
     5. SCROLL REVEAL ANIMATIONS
  ──────────────────────────────────────────── */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal-up').forEach(el => observer.observe(el));


  /* ────────────────────────────────────────────
     6. COUNTER ANIMATION
  ──────────────────────────────────────────── */
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el     = entry.target;
        const target = parseInt(el.dataset.count);
        const dur    = 1800;
        const step   = target / (dur / 16);
        let current  = 0;
        const timer  = setInterval(() => {
          current = Math.min(current + step, target);
          el.textContent = Math.round(current) + (target >= 100 ? '+' : '');
          if (current >= target) clearInterval(timer);
        }, 16);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-num').forEach(el => counterObserver.observe(el));


  /* ────────────────────────────────────────────
     7. PRODUCT FILTER
  ──────────────────────────────────────────── */
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      document.querySelectorAll('.product-card').forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        if (match) {
          card.style.display = '';
          card.style.animation = 'fadeIn 0.4s ease forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Add CSS animation keyframe dynamically
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `@keyframes fadeIn { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }`;
  document.head.appendChild(styleSheet);


  /* ────────────────────────────────────────────
     8. TESTIMONIALS SLIDER
  ──────────────────────────────────────────── */
  const track   = document.getElementById('testimonialsTrack');
  const dots    = document.querySelectorAll('.dot');
  let current   = 0;
  const total   = document.querySelectorAll('.testimonial-card').length;
  const perView = window.innerWidth > 900 ? 3 : 1;

  function goTo(idx) {
    current = Math.max(0, Math.min(idx, total - perView));
    const cardW = track.querySelector('.testimonial-card').offsetWidth + 28;
    track.style.transform = `translateX(-${current * cardW}px)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  document.getElementById('tPrev').addEventListener('click', () => goTo(current - 1));
  document.getElementById('tNext').addEventListener('click', () => goTo(current + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

  // Auto-advance
  setInterval(() => goTo(current + 1 < total - perView + 1 ? current + 1 : 0), 5000);


  /* ────────────────────────────────────────────
     9. NEWSLETTER FORM
  ──────────────────────────────────────────── */
  const form    = document.getElementById('newsletterForm');
  const success = document.getElementById('formSuccess');
  form.addEventListener('submit', e => {
    e.preventDefault();
    form.style.opacity = '0';
    form.style.transform = 'translateY(-10px)';
    setTimeout(() => {
      form.style.display = 'none';
      success.classList.add('show');
    }, 400);
  });


  /* ────────────────────────────────────────────
     10. CART TOAST
  ──────────────────────────────────────────── */
  const toast = document.getElementById('cartToast');
  function showToast() {
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2600);
  }
  document.querySelectorAll('.add-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.textContent = '✓ Added';
      btn.style.background = 'var(--accent)';
      btn.style.color = 'white';
      showToast();
      setTimeout(() => {
        btn.textContent = '+ Add';
        btn.style.background = '';
        btn.style.color = '';
      }, 2000);
    });
  });


  /* ────────────────────────────────────────────
     11. QUICK VIEW MODAL
  ──────────────────────────────────────────── */
  const overlay   = document.getElementById('modalOverlay');
  const modalEl   = document.getElementById('modal');
  const modalClose= document.getElementById('modalClose');

  // Product data
  const products = {
    1: { name: 'Husk Lounge Chair', cat: 'Seating', price: '₹1,24,000', desc: 'Hand-sculpted in sustainably sourced teak with hand-stitched natural leather upholstery. Each piece is unique — a slight variation in grain is the mark of genuine craft.', mat: 'Teak + Leather', dim: '82 × 74 × 90 cm', shape: 'chair', color: '#c4a882' },
    2: { name: 'Arc Dining Table', cat: 'Tables', price: '₹2,18,000', desc: 'A sweeping arc in solid walnut. The Arc table is the centrepiece of every meal, every conversation, every silence.', mat: 'Solid Walnut', dim: '220 × 90 × 76 cm', shape: 'table', color: '#8b7355' },
    3: { name: 'Dune Modular Sofa', cat: 'Seating', price: '₹3,86,000', desc: 'Organically shaped modules that can be composed freely. The Dune sofa adapts to your space, your family, your mood.', mat: 'Natural Linen + Oak', dim: 'Modular, from 180 cm', shape: 'sofa', color: '#b5a090' },
    4: { name: 'Strata Wall Unit', cat: 'Storage', price: '₹1,72,000', desc: 'Layers of solid oak that seem to float on the wall. Strata brings both function and texture to any room.', mat: 'Solid Oak', dim: '180 × 30 × 200 cm', shape: 'shelf', color: '#7a6a5a' },
    5: { name: 'Orb Pendant Light', cat: 'Lighting', price: '₹48,000', desc: 'A hand-blown glass sphere with a warm filament within. The Orb pendant casts shadows that become decoration.', mat: 'Hand-blown Glass + Brass', dim: 'Ø 32 cm, cord 150 cm', shape: 'lamp', color: '#d4b896' },
    6: { name: 'Pebble Side Table', cat: 'Tables', price: '₹64,000', desc: 'Smooth-edged and organically proportioned, the Pebble table works equally as a bedside companion or living room accent.', mat: 'Travertine + Steel', dim: 'Ø 40 × H 52 cm', shape: 'sidetable', color: '#9e8a76' },
  };

  let modalScene = null;

  function openModal(id) {
    const p = products[id];
    if (!p) return;
    modalEl.querySelector('.modal-category').textContent = p.cat;
    modalEl.querySelector('.modal-name').textContent = p.name;
    modalEl.querySelector('.modal-desc').textContent = p.desc;
    modalEl.querySelector('.modal-price').textContent = p.price;
    const metas = modalEl.querySelectorAll('.meta-item strong');
    metas[0].textContent = p.mat;
    metas[1].textContent = p.dim;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      if (modalScene) { modalScene.dispose(); modalScene = null; }
      const container = document.getElementById('modal3d');
      container.innerHTML = '';
      modalScene = createMiniScene(container, p.shape, p.color, true);
    }, 100);
  }

  document.querySelectorAll('.quick-view').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      openModal(btn.dataset.id);
    });
  });

  function closeModal() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    if (modalScene) { setTimeout(() => { if (modalScene) { modalScene.dispose(); modalScene = null; } }, 500); }
  }
  modalClose.addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });


  /* ════════════════════════════════════════════
     12. THREE.JS — HERO SCENE (Rotating Lounge Chair)
  ════════════════════════════════════════════ */

  function getThemeColors() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      bg:        dark ? 0x0f0d0b : 0xf5f1eb,
      light:     dark ? 0xc4a882 : 0xc4a882,
      ambient:   dark ? 0x3a2e26 : 0xe8e0d4,
      accent:    dark ? 0x8b6c4a : 0x8b6c4a,
    };
  }

  const heroCanvas    = document.getElementById('heroCanvas');
  const heroContainer = document.getElementById('hero3d');
  const allScenes     = [];   // track active Three.js scenes

  /* ── Helper: create renderer ── */
  function makeRenderer(canvas, w, h) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type    = THREE.PCFSoftShadowMap;
    renderer.toneMapping       = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    return renderer;
  }

  /* ── Build full hero chair scene ── */
  function buildHeroScene() {
    const W = heroContainer.clientWidth  || 560;
    const H = heroContainer.clientHeight || 600;
    const colors = getThemeColors();

    const renderer = makeRenderer(heroCanvas, W, H);
    renderer.setClearColor(0x000000, 0);

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 100);
    camera.position.set(0, 1.1, 5.2);

    // Lights
    const ambient = new THREE.AmbientLight(colors.ambient, 1.4);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffd4a0, 2.2);
    dirLight.position.set(3, 6, 4);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    scene.add(dirLight);
    const fillLight = new THREE.DirectionalLight(0xc0d8e8, 0.8);
    fillLight.position.set(-4, 2, -2);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xffe0b0, 0.6);
    rimLight.position.set(0, -1, -4);
    scene.add(rimLight);

    // Ground plane
    const groundGeo  = new THREE.PlaneGeometry(10, 10);
    const groundMat  = new THREE.ShadowMaterial({ opacity: 0.12 });
    const ground     = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.3;
    ground.receiveShadow = true;
    scene.add(ground);

    // Chair group
    const chair = buildChair(colors);
    chair.position.y = -0.3;
    scene.add(chair);

    // Floating particles
    const particles = buildParticles(scene);

    // Orbit controls (manual)
    let isDragging = false, prevX = 0, prevY = 0;
    let rotY = 0.4, rotX = 0.12;
    let targetRotY = rotY, targetRotX = rotX;

    heroCanvas.addEventListener('mousedown', e => { isDragging = true; prevX = e.clientX; prevY = e.clientY; });
    window.addEventListener('mouseup', () => isDragging = false);
    window.addEventListener('mousemove', e => {
      if (!isDragging) return;
      targetRotY += (e.clientX - prevX) * 0.012;
      targetRotX += (e.clientY - prevY) * 0.008;
      targetRotX  = Math.max(-0.5, Math.min(0.55, targetRotX));
      prevX = e.clientX; prevY = e.clientY;
    });

    // Touch
    heroCanvas.addEventListener('touchstart', e => { isDragging = true; prevX = e.touches[0].clientX; prevY = e.touches[0].clientY; });
    heroCanvas.addEventListener('touchend',   () => isDragging = false);
    heroCanvas.addEventListener('touchmove',  e => {
      if (!isDragging) return;
      targetRotY += (e.touches[0].clientX - prevX) * 0.012;
      prevX = e.touches[0].clientX;
    });

    // Zoom
    let camZ = 5.2, targetCamZ = 5.2;
    heroCanvas.addEventListener('wheel', e => {
      e.preventDefault();
      targetCamZ = Math.max(3, Math.min(8.5, targetCamZ + e.deltaY * 0.012));
    }, { passive: false });

    let clock = new THREE.Clock();
    let frameId;

    function animate() {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth rotation
      rotY += (targetRotY - rotY) * 0.08;
      rotX += (targetRotX - rotX) * 0.08;
      chair.rotation.y = rotY;
      chair.rotation.x = rotX;

      // Subtle bob
      if (!isDragging) {
        targetRotY += 0.004;
        chair.position.y = -0.3 + Math.sin(elapsed * 0.5) * 0.03;
      }

      // Smooth zoom
      camZ += (targetCamZ - camZ) * 0.06;
      camera.position.z = camZ;

      // Particles
      particles.rotation.y = elapsed * 0.04;
      particles.rotation.x = elapsed * 0.02;

      renderer.render(scene, camera);
    }
    animate();

    // Resize
    function onResize() {
      const w = heroContainer.clientWidth;
      const h = heroContainer.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);

    return {
      scene, renderer,
      dispose() {
        cancelAnimationFrame(frameId);
        window.removeEventListener('resize', onResize);
        renderer.dispose();
      },
      updateTheme(colors) {
        ambient.color.setHex(colors.ambient);
      }
    };
  }

  /* ── Build lounge chair geometry ── */
  function buildChair(colors) {
    const group   = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x8b6c4a, roughness: 0.55, metalness: 0.05 });
    const cushMat = new THREE.MeshStandardMaterial({ color: 0xc4a882, roughness: 0.8, metalness: 0 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x3d2e22, roughness: 0.5, metalness: 0 });

    function addMesh(geo, mat, x, y, z, rx=0, ry=0, rz=0, sx=1, sy=1, sz=1) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.scale.set(sx, sy, sz);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
      return m;
    }

    // Seat cushion (rounded box approximation)
    const seatGeo = new THREE.BoxGeometry(1.7, 0.28, 1.5);
    addMesh(seatGeo, cushMat, 0, 0, 0);

    // Seat base
    const baseGeo = new THREE.BoxGeometry(1.8, 0.08, 1.6);
    addMesh(baseGeo, woodMat, 0, -0.18, 0);

    // Back rest
    const backGeo  = new THREE.BoxGeometry(1.7, 1.1, 0.22);
    const backMesh = addMesh(backGeo, cushMat, 0, 0.62, -0.65);
    backMesh.rotation.x = -0.18;

    // Back frame
    const bFrameGeo = new THREE.BoxGeometry(1.8, 1.15, 0.1);
    const bFrame    = addMesh(bFrameGeo, woodMat, 0, 0.62, -0.74);
    bFrame.rotation.x = -0.18;

    // Arm rests
    [-0.88, 0.88].forEach(xp => {
      const armGeo = new THREE.BoxGeometry(0.12, 0.1, 1.5);
      addMesh(armGeo, woodMat, xp, 0.35, -0.02);
      // Arm curve top
      const capGeo = new THREE.BoxGeometry(0.14, 0.06, 0.4);
      addMesh(capGeo, darkMat, xp, 0.42, 0.55);
    });

    // Legs (tapered using scaled boxes)
    const legPositions = [[-0.72, -0.68], [0.72, -0.68], [-0.72, 0.68], [0.72, 0.68]];
    legPositions.forEach(([xp, zp]) => {
      const legGeo = new THREE.CylinderGeometry(0.045, 0.025, 0.9, 8);
      addMesh(legGeo, darkMat, xp, -0.63, zp);
    });

    // Cross stretcher
    const strGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.45, 8);
    const str1   = addMesh(strGeo, darkMat, 0, -0.92, 0);
    str1.rotation.z = Math.PI / 2;
    const str2   = addMesh(strGeo, darkMat, 0, -0.92, 0);
    str2.rotation.x = Math.PI / 2;
    str2.scale.z     = 1.35;

    return group;
  }

  /* ── Floating particles ── */
  function buildParticles(scene) {
    const geo    = new THREE.BufferGeometry();
    const count  = 90;
    const posArr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      posArr[i * 3]     = (Math.random() - 0.5) * 6;
      posArr[i * 3 + 1] = (Math.random() - 0.5) * 5;
      posArr[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const mat  = new THREE.PointsMaterial({ color: 0xc4a882, size: 0.022, transparent: true, opacity: 0.55 });
    const pts  = new THREE.Points(geo, mat);
    scene.add(pts);
    return pts;
  }

  /* ════════════════════════════════════════════
     13. MINI SCENES (product cards + modal + about)
  ════════════════════════════════════════════ */

  function createMiniScene(container, shape, color, interactive = false) {
    const canvas   = document.createElement('canvas');
    container.appendChild(canvas);
    const W = container.clientWidth  || 300;
    const H = container.clientHeight || 280;

    const renderer = makeRenderer(canvas, W, H);
    renderer.setClearColor(0x000000, 0);

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 100);
    camera.position.set(0, 0.6, 3.8);

    const ambient = new THREE.AmbientLight(0xe8e0d4, 1.8);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffd4a0, 2.6);
    dir.position.set(3, 5, 4);
    dir.castShadow = true;
    scene.add(dir);
    const fill = new THREE.DirectionalLight(0xb0c4de, 0.9);
    fill.position.set(-3, 2, -3);
    scene.add(fill);

    const obj = buildMiniObject(shape, color);
    scene.add(obj);

    let isDragging = false, prevX = 0;
    let targetRotY = 0, rotY = 0;

    if (interactive) {
      canvas.addEventListener('mousedown',  e => { isDragging = true; prevX = e.clientX; });
      window.addEventListener('mouseup',    () => isDragging = false);
      window.addEventListener('mousemove',  e => {
        if (!isDragging) return;
        targetRotY += (e.clientX - prevX) * 0.015;
        prevX = e.clientX;
      });
      canvas.addEventListener('touchstart', e => { isDragging = true; prevX = e.touches[0].clientX; });
      canvas.addEventListener('touchend',   () => isDragging = false);
      canvas.addEventListener('touchmove',  e => {
        targetRotY += (e.touches[0].clientX - prevX) * 0.015;
        prevX = e.touches[0].clientX;
      });
    }

    let frameId;
    let elapsed = 0;
    function animate() {
      frameId = requestAnimationFrame(animate);
      elapsed += 0.016;
      if (!isDragging) targetRotY += 0.006;
      rotY += (targetRotY - rotY) * 0.1;
      obj.rotation.y = rotY;
      obj.position.y = Math.sin(elapsed * 0.7) * 0.05;
      renderer.render(scene, camera);
    }
    animate();

    return {
      dispose() {
        cancelAnimationFrame(frameId);
        renderer.dispose();
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      }
    };
  }

  /* ── Mini object builder by shape ── */
  function buildMiniObject(shape, color) {
    const group = new THREE.Group();
    const col   = parseInt(color.replace('#', '0x'));
    const mainMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.55, metalness: 0.05 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x3d2e22, roughness: 0.5, metalness: 0 });
    const cushMat = new THREE.MeshStandardMaterial({ color: parseInt('0xd4bfa0'), roughness: 0.82, metalness: 0 });

    function add(geo, mat, x=0, y=0, z=0, rx=0, ry=0, rz=0) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.castShadow = true;
      group.add(m);
    }

    switch (shape) {

      case 'chair': {
        add(new THREE.BoxGeometry(1.1, 0.2, 0.9),  mainMat, 0, 0, 0);     // seat
        add(new THREE.BoxGeometry(1.1, 0.85, 0.16), cushMat, 0, 0.52, -0.4, -0.12); // back
        add(new THREE.BoxGeometry(1.16, 0.07, 0.95), darkMat, 0, -0.14, 0); // base
        [[-0.48, -0.5], [0.48, -0.5], [-0.48, 0.45], [0.48, 0.45]].forEach(([x,z]) =>
          add(new THREE.CylinderGeometry(0.032, 0.018, 0.7, 8), darkMat, x, -0.52, z));
        break;
      }

      case 'table': {
        add(new THREE.BoxGeometry(1.6, 0.08, 0.9), mainMat, 0, 0.25, 0);   // top
        add(new THREE.BoxGeometry(0.08, 0.7, 0.08), darkMat, -0.72, -0.12, -0.37); // legs
        add(new THREE.BoxGeometry(0.08, 0.7, 0.08), darkMat,  0.72, -0.12, -0.37);
        add(new THREE.BoxGeometry(0.08, 0.7, 0.08), darkMat, -0.72, -0.12,  0.37);
        add(new THREE.BoxGeometry(0.08, 0.7, 0.08), darkMat,  0.72, -0.12,  0.37);
        add(new THREE.BoxGeometry(1.44, 0.05, 0.05), darkMat, 0, -0.2, -0.37);
        add(new THREE.BoxGeometry(1.44, 0.05, 0.05), darkMat, 0, -0.2,  0.37);
        break;
      }

      case 'sofa': {
        // Base
        add(new THREE.BoxGeometry(1.7, 0.22, 0.85), mainMat, 0, -0.18, 0);
        // Seat cushions
        add(new THREE.BoxGeometry(0.78, 0.2, 0.78), cushMat, -0.44, 0.07, 0.03);
        add(new THREE.BoxGeometry(0.78, 0.2, 0.78), cushMat,  0.44, 0.07, 0.03);
        // Back
        add(new THREE.BoxGeometry(1.7, 0.65, 0.2), mainMat, 0, 0.41, -0.33, -0.1);
        // Arms
        add(new THREE.BoxGeometry(0.2, 0.45, 0.85), mainMat, -0.75, 0.11, 0);
        add(new THREE.BoxGeometry(0.2, 0.45, 0.85), mainMat,  0.75, 0.11, 0);
        // Feet
        [[-0.75, -0.3], [0.75, -0.3], [-0.75, 0.35], [0.75, 0.35]].forEach(([x,z]) =>
          add(new THREE.CylinderGeometry(0.04, 0.03, 0.14, 8), darkMat, x, -0.32, z));
        break;
      }

      case 'shelf': {
        // Back panel
        add(new THREE.BoxGeometry(1.3, 1.7, 0.06), mainMat, 0, 0, -0.2);
        // Shelves
        [-0.7, -0.18, 0.38, 0.88].forEach(y =>
          add(new THREE.BoxGeometry(1.28, 0.05, 0.3), darkMat, 0, y, 0));
        // Side panels
        [-0.64, 0.64].forEach(x =>
          add(new THREE.BoxGeometry(0.05, 1.7, 0.3), mainMat, x, 0, 0));
        // Decorative items
        add(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 12), cushMat, -0.3, -0.05, 0.06);
        add(new THREE.BoxGeometry(0.12, 0.18, 0.08), darkMat, 0.2, -0.05, 0.06);
        break;
      }

      case 'lamp': {
        // Shade
        const shadeGeo = new THREE.ConeGeometry(0.42, 0.55, 16, 1, true);
        add(shadeGeo, cushMat, 0, 0.4, 0);
        // Inner glow
        const glowGeo = new THREE.SphereGeometry(0.12, 12, 12);
        const glowMat = new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xffe080, emissiveIntensity: 1.2 });
        const glow    = new THREE.Mesh(glowGeo, glowMat);
        glow.position.y = 0.18;
        group.add(glow);
        // Stem
        add(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8), darkMat, 0, -0.2, 0);
        // Base
        add(new THREE.CylinderGeometry(0.26, 0.22, 0.08, 20), mainMat, 0, -0.72, 0);
        break;
      }

      case 'sidetable': {
        // Travertine top (oval-ish)
        const topGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.08, 24);
        const stMat  = new THREE.MeshStandardMaterial({ color: parseInt(color.replace('#','0x')), roughness: 0.65 });
        add(topGeo, stMat, 0, 0.36, 0);
        // Single column leg
        add(new THREE.CylinderGeometry(0.06, 0.08, 0.6, 12), darkMat, 0, -0.02, 0);
        // Base
        add(new THREE.CylinderGeometry(0.32, 0.28, 0.06, 20), darkMat, 0, -0.35, 0);
        break;
      }

      default: {
        const geo = new THREE.IcosahedronGeometry(0.5, 1);
        add(geo, mainMat, 0, 0, 0);
      }
    }

    return group;
  }


  /* ════════════════════════════════════════════
     14. ABOUT SCENE (floating sofa + environment)
  ════════════════════════════════════════════ */

  function buildAboutScene() {
    const container = document.getElementById('about3d');
    if (!container) return;
    const W = container.clientWidth  || 600;
    const H = container.clientHeight || 600;

    const canvas   = document.createElement('canvas');
    container.appendChild(canvas);
    const renderer = makeRenderer(canvas, W, H);
    renderer.setClearColor(0x000000, 0);

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 100);
    camera.position.set(0.5, 0.8, 5.4);

    const ambient = new THREE.AmbientLight(0xe0d4c0, 1.6);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffd090, 2.2);
    dir.position.set(4, 6, 5);
    dir.castShadow = true;
    scene.add(dir);
    const fill = new THREE.DirectionalLight(0x8fa8c0, 0.7);
    fill.position.set(-4, 2, -3);
    scene.add(fill);

    // Ground shadow plane
    const gndMat = new THREE.ShadowMaterial({ opacity: 0.1 });
    const gnd    = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), gndMat);
    gnd.rotation.x = -Math.PI / 2;
    gnd.position.y = -1.1;
    gnd.receiveShadow = true;
    scene.add(gnd);

    const sofaGroup = buildMiniObject('sofa', '#b5a090');
    sofaGroup.scale.setScalar(1.3);
    sofaGroup.position.y = -0.2;
    scene.add(sofaGroup);

    // Rug geometry
    const rugGeo = new THREE.PlaneGeometry(2.8, 1.8);
    const rugMat = new THREE.MeshStandardMaterial({ color: 0xd4bfa0, roughness: 0.9, side: THREE.DoubleSide });
    const rug    = new THREE.Mesh(rugGeo, rugMat);
    rug.rotation.x = -Math.PI / 2;
    rug.position.y = -0.45;
    scene.add(rug);

    // Side table
    const st = buildMiniObject('sidetable', '#9e8a76');
    st.scale.setScalar(0.65);
    st.position.set(1.15, -0.05, 0.2);
    scene.add(st);

    // Lamp
    const lamp = buildMiniObject('lamp', '#c4a882');
    lamp.scale.setScalar(0.55);
    lamp.position.set(-1.2, 0.06, -0.1);
    scene.add(lamp);

    // Particles
    buildParticles(scene);

    let elapsed = 0;
    let frameId;
    function animate() {
      frameId = requestAnimationFrame(animate);
      elapsed += 0.012;
      sofaGroup.position.y = -0.2 + Math.sin(elapsed * 0.4) * 0.04;
      sofaGroup.rotation.y = Math.sin(elapsed * 0.15) * 0.12;
      renderer.render(scene, camera);
    }
    animate();

    // Resize
    const ro = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return { scene, renderer, dispose() { cancelAnimationFrame(frameId); renderer.dispose(); } };
  }


  /* ════════════════════════════════════════════
     15. PRODUCT CARD MINI SCENES
  ════════════════════════════════════════════ */

  function initProductMiniScenes() {
    document.querySelectorAll('.product-3d-mini').forEach(container => {
      const shape = container.dataset.shape || 'chair';
      const color = container.dataset.color || '#c4a882';
      createMiniScene(container, shape, color, false);
    });
  }


  /* ════════════════════════════════════════════
     16. UPDATE THEME FOR THREE.JS
  ════════════════════════════════════════════ */

  function updateSceneThemes(theme) {
    // Hero scene: update background tint if needed
    // (all renderers use alpha: true, so bg is transparent — no change needed)
  }


  /* ════════════════════════════════════════════
     17. SMOOTH SCROLL LINKS
  ════════════════════════════════════════════ */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });


  /* ════════════════════════════════════════════
     18. PARALLAX on hero bg text
  ════════════════════════════════════════════ */
  const heroBgText = document.querySelector('.hero-bg-text');
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (heroBgText) {
      heroBgText.style.transform = `translateY(${scrolled * 0.25}px)`;
    }
  });


  /* ════════════════════════════════════════════
     19. INIT ALL SCENES (after loader)
  ════════════════════════════════════════════ */
  setTimeout(() => {
    if (typeof THREE !== 'undefined') {
      buildHeroScene();
      initProductMiniScenes();
      buildAboutScene();
    } else {
      console.warn('Three.js not loaded yet.');
    }
  }, 600);

}); // end DOMContentLoaded