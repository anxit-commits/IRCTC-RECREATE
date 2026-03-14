/**
 * IRCTC FUTURISTIC – script.js
 * Three.js 3D Background · GSAP Animations · Full Interactivity
 */

/* ══════════════════════════════════════════════
   GSAP ScrollTrigger Registration
═══════════════════════════════════════════════ */
gsap.registerPlugin(ScrollTrigger);

/* ══════════════════════════════════════════════
   1. LOADING SCREEN
═══════════════════════════════════════════════ */
(function initLoader() {
  const loader = document.getElementById('loader');
  const bar    = document.querySelector('.loader-bar');
  let  progress = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 18;
    if (progress >= 100) { progress = 100; clearInterval(interval); }
    bar.style.width = progress + '%';

    if (progress === 100) {
      setTimeout(() => {
        loader.classList.add('hidden');
        initHeroAnimations();
      }, 400);
    }
  }, 120);
})();

/* ══════════════════════════════════════════════
   2. THREE.JS HERO BACKGROUND
═══════════════════════════════════════════════ */
(function initThreeJS() {
  const canvas   = document.getElementById('heroCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);
  camera.position.set(0, 3, 14);

  /* ── Lighting ── */
  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const dirLight = new THREE.DirectionalLight(0xFF6B35, 1.2);
  dirLight.position.set(5, 8, 5);
  scene.add(dirLight);
  const blueLight = new THREE.PointLight(0x00D4FF, 1.5, 60);
  blueLight.position.set(-8, 4, 0);
  scene.add(blueLight);

  /* ── Starfield ── */
  const starGeo  = new THREE.BufferGeometry();
  const starCount = 2000;
  const starPos  = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i++) {
    starPos[i] = (Math.random() - 0.5) * 400;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0.7 });
  scene.add(new THREE.Points(starGeo, starMat));

  /* ── Train Track ── */
  function makeTrack(z) {
    const railMat = new THREE.MeshStandardMaterial({ color: 0x334466, metalness: 0.9, roughness: 0.2 });
    const railGeo = new THREE.BoxGeometry(80, 0.1, 0.25);
    const leftRail  = new THREE.Mesh(railGeo, railMat);
    const rightRail = new THREE.Mesh(railGeo, railMat);
    leftRail.position.set(0, 0, z - 0.7);
    rightRail.position.set(0, 0, z + 0.7);
    scene.add(leftRail, rightRail);

    // Sleepers
    for (let i = -40; i <= 40; i += 2.5) {
      const sleeperGeo = new THREE.BoxGeometry(0.25, 0.08, 1.8);
      const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x553322 });
      const sleeper = new THREE.Mesh(sleeperGeo, sleeperMat);
      sleeper.position.set(i, -0.04, z);
      scene.add(sleeper);
    }
  }
  makeTrack(2);

  /* ── Train Model ── */
  const trainGroup = new THREE.Group();
  trainGroup.position.set(-30, 0.35, 2);

  // Locomotive body
  const locoGeo = new THREE.BoxGeometry(5, 1.4, 1.6);
  const locoMat = new THREE.MeshStandardMaterial({
    color: 0xFF6B35, metalness: 0.6, roughness: 0.3,
    emissive: 0xFF3300, emissiveIntensity: 0.08
  });
  const loco = new THREE.Mesh(locoGeo, locoMat);
  loco.position.set(0, 0.7, 0);
  trainGroup.add(loco);

  // Cab (front raised section)
  const cabGeo = new THREE.BoxGeometry(1.6, 0.8, 1.6);
  const cab    = new THREE.Mesh(cabGeo, new THREE.MeshStandardMaterial({ color: 0xCC4400, metalness: 0.5 }));
  cab.position.set(-1.7, 1.2, 0);
  trainGroup.add(cab);

  // Windows on loco
  [-0.5, 0.5].forEach(x => {
    const wGeo = new THREE.BoxGeometry(0.6, 0.4, 0.05);
    const wMat = new THREE.MeshStandardMaterial({ color: 0x7FDBFF, emissive: 0x00D4FF, emissiveIntensity: 0.5, metalness: 0.8 });
    const win  = new THREE.Mesh(wGeo, wMat);
    win.position.set(x, 1.05, 0.83);
    trainGroup.add(win);
  });

  // Headlight glow
  const headlightLight = new THREE.PointLight(0xFFFFAA, 2, 8);
  headlightLight.position.set(-2.8, 0.8, 0);
  trainGroup.add(headlightLight);

  // Coaches
  const coachColors = [0xFF8C5A, 0xFF7A44, 0xFF6B35];
  for (let c = 0; c < 4; c++) {
    const coachGeo = new THREE.BoxGeometry(4, 1.2, 1.55);
    const coachMat = new THREE.MeshStandardMaterial({
      color: coachColors[c % coachColors.length],
      metalness: 0.5, roughness: 0.4
    });
    const coach = new THREE.Mesh(coachGeo, coachMat);
    coach.position.set(3 + c * 4.4, 0.6, 0);
    trainGroup.add(coach);

    // Coach windows
    for (let w = -1.2; w <= 1.2; w += 0.8) {
      const cwGeo = new THREE.BoxGeometry(0.45, 0.3, 0.05);
      const cwMat = new THREE.MeshStandardMaterial({ color: 0xAAEEFF, emissive: 0x0088AA, emissiveIntensity: 0.3 });
      const cwin  = new THREE.Mesh(cwGeo, cwMat);
      cwin.position.set(3 + c * 4.4 + w, 0.7, 0.8);
      trainGroup.add(cwin);
    }
  }

  // Wheels (visible cylinders)
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222233, metalness: 0.9, roughness: 0.1 });
  for (let i = 0; i < 10; i++) {
    const wGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 12);
    const wheel = new THREE.Mesh(wGeo, wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(-1.5 + i * 2.4, 0.05, 0.7);
    trainGroup.add(wheel);

    const w2 = wheel.clone();
    w2.position.z = -0.7;
    trainGroup.add(w2);
  }

  scene.add(trainGroup);

  /* ── Floating Map Dots (cities) ── */
  const cityPositions = [
    [0, 3, -2], [-3, 2, -1], [3, 4, -3], [5, 1.5, -1], [-5, 3.5, -2], [1, 5, -4]
  ];
  const dotMat = new THREE.MeshBasicMaterial({ color: 0xFF6B35 });
  cityPositions.forEach(([x, y, z]) => {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), dotMat);
    dot.position.set(x, y, z);
    scene.add(dot);
  });

  /* ── Connection Lines between dots ── */
  const lineMat = new THREE.LineBasicMaterial({ color: 0xFF6B35, transparent: true, opacity: 0.25 });
  for (let i = 0; i < cityPositions.length - 1; i++) {
    const points = [
      new THREE.Vector3(...cityPositions[i]),
      new THREE.Vector3(...cityPositions[i + 1])
    ];
    const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
    scene.add(new THREE.Line(lineGeo, lineMat));
  }

  /* ── Animation ── */
  let frame = 0;
  const mouse = { x: 0, y: 0 };
  document.addEventListener('mousemove', e => {
    mouse.x = (e.clientX / window.innerWidth  - 0.5) * 2;
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  function animate() {
    requestAnimationFrame(animate);
    frame++;

    // Train movement
    trainGroup.position.x += 0.07;
    if (trainGroup.position.x > 50) trainGroup.position.x = -50;

    // Subtle camera parallax
    camera.position.x += (mouse.x * 1.5 - camera.position.x) * 0.04;
    camera.position.y += (-mouse.y * 1.0 + 3 - camera.position.y) * 0.04;
    camera.lookAt(0, 1, 0);

    // Pulse headlight
    headlightLight.intensity = 2 + Math.sin(frame * 0.1) * 0.4;

    // Star twinkle
    starMat.opacity = 0.6 + Math.sin(frame * 0.01) * 0.1;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

/* ══════════════════════════════════════════════
   3. HERO GSAP ANIMATIONS
═══════════════════════════════════════════════ */
function initHeroAnimations() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.to('.hero-badge',    { opacity: 1, y: 0, duration: .7, delay: .1 })
    .to('.hero-title',    { opacity: 1, y: 0, duration: .9 }, '-=.3')
    .to('.hero-subtitle', { opacity: 1, y: 0, duration: .7 }, '-=.5')
    .to('.search-card',   { opacity: 1, y: 0, duration: .8 }, '-=.4');
}

/* ══════════════════════════════════════════════
   4. FLOATING PARTICLES
═══════════════════════════════════════════════ */
(function createParticles() {
  const container = document.getElementById('particles');
  const colors    = ['#FF6B35', '#00D4FF', '#F7C59F', '#00FF88'];

  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 2;
    p.style.cssText = `
      width: ${size}px; height: ${size}px;
      left: ${Math.random() * 100}%;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration: ${Math.random() * 12 + 8}s;
      animation-delay: ${Math.random() * -12}s;
      opacity: ${Math.random() * 0.4 + 0.1};
    `;
    container.appendChild(p);
  }
})();

/* ══════════════════════════════════════════════
   5. NAVBAR SCROLL BEHAVIOUR
═══════════════════════════════════════════════ */
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  nav.classList.toggle('scrolled', window.scrollY > 50);
});

/* ══════════════════════════════════════════════
   6. MOBILE MENU
═══════════════════════════════════════════════ */
document.getElementById('hamburger').addEventListener('click', function () {
  document.getElementById('mobileNav').classList.toggle('open');
  const spans = this.querySelectorAll('span');
  this.classList.toggle('active');
  if (this.classList.contains('active')) {
    spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
    spans[1].style.opacity   = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
  } else {
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
});

/* ══════════════════════════════════════════════
   7. DARK / LIGHT THEME TOGGLE
═══════════════════════════════════════════════ */
document.getElementById('themeToggle').addEventListener('click', () => {
  const html  = document.documentElement;
  const isDark = html.dataset.theme === 'dark';
  html.dataset.theme = isDark ? 'light' : 'dark';
  gsap.from('body', { opacity: .8, duration: .3 });
});

/* ══════════════════════════════════════════════
   8. SEARCH TABS
═══════════════════════════════════════════════ */
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', function () {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    this.classList.add('active');
    const panel = document.getElementById('tab-' + this.dataset.tab);
    if (panel) panel.classList.add('active');
  });
});

/* ══════════════════════════════════════════════
   9. STATION AUTOCOMPLETE
═══════════════════════════════════════════════ */
const STATIONS = [
  { name: 'New Delhi',      code: 'NDLS' },
  { name: 'Mumbai Central', code: 'MMCT' },
  { name: 'Mumbai CST',     code: 'CSTM' },
  { name: 'Kolkata Howrah', code: 'HWH'  },
  { name: 'Chennai Central',code: 'MAS'  },
  { name: 'Bangalore City', code: 'SBC'  },
  { name: 'Hyderabad Deccan',code:'HYB'  },
  { name: 'Pune Junction',  code: 'PUNE' },
  { name: 'Ahmedabad',      code: 'ADI'  },
  { name: 'Jaipur',         code: 'JP'   },
  { name: 'Lucknow',        code: 'LKO'  },
  { name: 'Patna',          code: 'PNBE' },
  { name: 'Bhopal',         code: 'BPL'  },
  { name: 'Surat',          code: 'ST'   },
  { name: 'Nagpur',         code: 'NGP'  },
  { name: 'Varanasi',       code: 'BSB'  },
  { name: 'Amritsar',       code: 'ASR'  },
  { name: 'Guwahati',       code: 'GHY'  },
  { name: 'Agra Cantt',     code: 'AGC'  },
  { name: 'Jodhpur',        code: 'JU'   },
];

function setupAutocomplete(inputId, suggestId) {
  const input   = document.getElementById(inputId);
  const suggest = document.getElementById(suggestId);

  input.addEventListener('input', function () {
    const val = this.value.trim().toLowerCase();
    suggest.innerHTML = '';
    if (!val) { suggest.classList.remove('open'); return; }

    const matches = STATIONS.filter(s =>
      s.name.toLowerCase().includes(val) || s.code.toLowerCase().includes(val)
    ).slice(0, 6);

    if (!matches.length) { suggest.classList.remove('open'); return; }

    matches.forEach(s => {
      const item = document.createElement('div');
      item.className = 'suggest-item';
      item.innerHTML = `<span class="suggest-code">${s.code}</span> ${s.name}`;
      item.addEventListener('click', () => {
        input.value = s.name;
        input.dataset.code = s.code;
        suggest.classList.remove('open');
      });
      suggest.appendChild(item);
    });
    suggest.classList.add('open');
  });

  document.addEventListener('click', e => {
    if (!input.contains(e.target) && !suggest.contains(e.target)) {
      suggest.classList.remove('open');
    }
  });
}
setupAutocomplete('fromCity', 'fromSuggest');
setupAutocomplete('toCity',   'toSuggest');

/* Set default date to today */
const dateInput = document.getElementById('travelDate');
if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];

/* ══════════════════════════════════════════════
   10. SWAP BUTTON
═══════════════════════════════════════════════ */
document.getElementById('swapBtn').addEventListener('click', function () {
  const fromInput = document.getElementById('fromCity');
  const toInput   = document.getElementById('toCity');
  const tmp       = fromInput.value;
  const tmpCode   = fromInput.dataset.code;
  fromInput.value = toInput.value;
  fromInput.dataset.code = toInput.dataset.code || '';
  toInput.value   = tmp;
  toInput.dataset.code = tmpCode || '';

  gsap.fromTo(this, { rotation: 0 }, { rotation: 180, duration: .4, ease: 'back.out(2)' });
});

/* ══════════════════════════════════════════════
   11. SEARCH BUTTON – RIPPLE + FAKE RESULTS
═══════════════════════════════════════════════ */
const FAKE_TRAINS = [
  { num: '12951', name: 'Mumbai Rajdhani',    dep: '16:35', arr: '08:15', dur: '15h 40m', avail: ['2A: AVL 24','3A: AVL 56','SL: AVL 120'] },
  { num: '12953', name: 'August Kranti Raj.', dep: '17:40', arr: '10:22', dur: '16h 42m', avail: ['1A: AVL 4', '2A: WL 3',  'SL: AVL 80']  },
  { num: '12213', name: 'LTT Duronto',        dep: '23:00', arr: '16:35', dur: '17h 35m', avail: ['2A: AVL 10','3A: AVL 34','SL: AVL 200'] },
  { num: '12263', name: 'Pune Duronto',        dep: '11:05', arr: '04:50', dur: '17h 45m', avail: ['1A: AVL 2', '2A: AVL 8', '3A: WL 5']  },
];

document.getElementById('searchBtn').addEventListener('click', function (e) {
  addRipple(this, e);

  const from = document.getElementById('fromCity').value;
  const to   = document.getElementById('toCity').value;
  const date = document.getElementById('travelDate').value;

  if (!from || !to) {
    shakeInput(from ? 'toCity' : 'fromCity');
    return;
  }

  // Animate button
  const original = this.innerHTML;
  this.innerHTML = '<span>Searching...</span>';
  this.style.background = 'linear-gradient(135deg, #0099CC, #00D4FF)';

  setTimeout(() => {
    this.innerHTML = original;
    this.style.background = '';
    showResults(from, to, date);
  }, 1200);
});

function showResults(from, to, date) {
  const modal   = document.getElementById('resultsModal');
  const results = document.getElementById('trainResults');
  results.innerHTML = '';

  FAKE_TRAINS.forEach((t, i) => {
    const div = document.createElement('div');
    div.className = 'train-result';
    div.innerHTML = `
      <div class="train-result-top">
        <div>
          <span class="train-num">${t.num}</span>
          <span class="train-name"> ${t.name}</span>
        </div>
        <div style="font-size:.78rem;color:var(--text-m);">${date}</div>
      </div>
      <div class="train-result-route">
        <div class="res-city"><span class="res-time">${t.dep}</span><span class="res-stn">${from.slice(0,6).toUpperCase()}</span></div>
        <div class="res-mid">
          <div class="res-line"></div>
          <span class="res-dur">⏱ ${t.dur}</span>
          <div class="res-line"></div>
        </div>
        <div class="res-city"><span class="res-time">${t.arr}</span><span class="res-stn">${to.slice(0,6).toUpperCase()}</span></div>
      </div>
      <div class="train-result-bottom">
        <div class="avail-chips">
          ${t.avail.map(a => `<span class="chip ${a.includes('WL') ? 'wl' : ''}">${a}</span>`).join('')}
        </div>
        <button class="book-now-btn">Book Now</button>
      </div>
    `;
    results.appendChild(div);
    gsap.from(div, { opacity: 0, x: -20, duration: .4, delay: i * 0.1 });
  });

  modal.classList.add('open');
}

document.getElementById('modalClose').addEventListener('click', () => {
  document.getElementById('resultsModal').classList.remove('open');
});
document.getElementById('resultsModal').addEventListener('click', function (e) {
  if (e.target === this) this.classList.remove('open');
});

/* Shake animation for missing input */
function shakeInput(id) {
  const el = document.getElementById(id);
  gsap.to(el, { x: -8, duration: .07, yoyo: true, repeat: 5, ease: 'power1.inOut',
    onComplete: () => gsap.set(el, { x: 0 })
  });
  el.style.borderColor = '#ef4444';
  setTimeout(() => el.style.borderColor = '', 1200);
}

/* Ripple effect on buttons */
function addRipple(btn, e) {
  const rect = btn.getBoundingClientRect();
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  const size = Math.max(rect.width, rect.height) * 2;
  ripple.style.width  = ripple.style.height = size + 'px';
  ripple.style.left   = (e.clientX - rect.left - size / 2) + 'px';
  ripple.style.top    = (e.clientY - rect.top  - size / 2) + 'px';
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 700);
}

/* ══════════════════════════════════════════════
   12. GSAP SCROLL ANIMATIONS
═══════════════════════════════════════════════ */
// Features
gsap.utils.toArray('.feature-card').forEach((card, i) => {
  gsap.fromTo(card,
    { opacity: 0, y: 50 },
    { opacity: 1, y: 0, duration: .7, delay: i * 0.12,
      scrollTrigger: { trigger: card, start: 'top 85%', toggleActions: 'play none none none' }
    }
  );
});

// Routes
gsap.utils.toArray('.route-card').forEach((card, i) => {
  gsap.fromTo(card,
    { opacity: 0, scale: .95 },
    { opacity: 1, scale: 1, duration: .6, delay: i * 0.08,
      scrollTrigger: { trigger: card, start: 'top 88%' }
    }
  );
});

// Services
gsap.utils.toArray('.service-card').forEach((card, i) => {
  gsap.fromTo(card,
    { opacity: 0, y: 40 },
    { opacity: 1, y: 0, duration: .6, delay: i * 0.1,
      scrollTrigger: { trigger: card, start: 'top 88%' }
    }
  );
});

// Section headers
gsap.utils.toArray('.section-header').forEach(hdr => {
  gsap.fromTo(hdr,
    { opacity: 0, y: 30 },
    { opacity: 1, y: 0, duration: .7,
      scrollTrigger: { trigger: hdr, start: 'top 88%' }
    }
  );
});

// Ticket
gsap.fromTo('.ticket-showcase',
  { opacity: 0, scale: .9 },
  { opacity: 1, scale: 1, duration: .8,
    scrollTrigger: { trigger: '.ticket-section', start: 'top 80%' }
  }
);

// App section
gsap.fromTo('.app-text',
  { opacity: 0, x: -50 },
  { opacity: 1, x: 0, duration: .8,
    scrollTrigger: { trigger: '.app-section', start: 'top 80%' }
  }
);
gsap.fromTo('.app-mockup',
  { opacity: 0, x: 50 },
  { opacity: 1, x: 0, duration: .8, delay: .2,
    scrollTrigger: { trigger: '.app-section', start: 'top 80%' }
  }
);

/* ══════════════════════════════════════════════
   13. ANIMATED COUNTERS
═══════════════════════════════════════════════ */
function formatNum(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(0) + 'M+';
  if (n >= 1e3) return (n / 1e3).toFixed(0) + 'K+';
  return n.toFixed(0) + '+';
}

const counters = document.querySelectorAll('.stat-number');
counters.forEach(counter => {
  const target = parseInt(counter.dataset.target);
  ScrollTrigger.create({
    trigger: counter,
    start: 'top 85%',
    onEnter: () => {
      gsap.to({ val: 0 }, {
        val: target, duration: 2.5, ease: 'power2.out',
        onUpdate: function () { counter.textContent = formatNum(this.targets()[0].val); },
        onComplete: () => { counter.textContent = formatNum(target); }
      });
    },
    once: true
  });
});

/* ══════════════════════════════════════════════
   14. 3D TILT ON FEATURE CARDS
═══════════════════════════════════════════════ */
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', function (e) {
    const rect = this.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;
    const rx   = (e.clientY - cy) / (rect.height / 2) * -8;
    const ry   = (e.clientX - cx) / (rect.width  / 2) *  8;
    gsap.to(this, { rotateX: rx, rotateY: ry, scale: 1.03, duration: .3, ease: 'power2.out', transformPerspective: 700 });
  });
  card.addEventListener('mouseleave', function () {
    gsap.to(this, { rotateX: 0, rotateY: 0, scale: 1, duration: .5, ease: 'elastic.out(1, 0.5)' });
  });
});

/* ══════════════════════════════════════════════
   15. ROUTE CARD TRAIN ANIMATION
═══════════════════════════════════════════════ */
document.querySelectorAll('.route-card').forEach(card => {
  const dot = card.querySelector('.route-train-dot');
  card.addEventListener('mouseenter', () => {
    gsap.to(dot, { x: 30, duration: .6, ease: 'power2.inOut', yoyo: true, repeat: 1 });
  });
});

/* ══════════════════════════════════════════════
   16. SMOOTH SCROLL FOR NAV LINKS
═══════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    gsap.to(window, { scrollTo: { y: target, offsetY: 70 }, duration: 1, ease: 'power3.inOut' });
    // Close mobile nav
    document.getElementById('mobileNav').classList.remove('open');
  });
});

/* ══════════════════════════════════════════════
   17. BOOK NOW BUTTONS IN RESULTS
═══════════════════════════════════════════════ */
document.getElementById('trainResults').addEventListener('click', function (e) {
  if (e.target.classList.contains('book-now-btn')) {
    const btn = e.target;
    btn.textContent = '✓ Booking...';
    btn.style.background = '#10B981';
    setTimeout(() => {
      btn.textContent = '✓ Added to Cart';
    }, 800);
  }
});

/* ══════════════════════════════════════════════
   18. FOOTER REVEAL
═══════════════════════════════════════════════ */
gsap.fromTo('#footer',
  { opacity: 0, y: 30 },
  { opacity: 1, y: 0, duration: .8,
    scrollTrigger: { trigger: '#footer', start: 'top 95%' }
  }
);

/* ══════════════════════════════════════════════
   19. NAVBAR ACTIVE LINK ON SCROLL
═══════════════════════════════════════════════ */
const sections = ['hero','features','services'];
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href')?.replace('#','');
    const sec  = document.getElementById(href);
    if (sec) {
      const top = sec.offsetTop - 80;
      const bot = top + sec.offsetHeight;
      link.classList.toggle('active-link', scrollY >= top && scrollY < bot);
    }
  });
});

/* ══════════════════════════════════════════════
   20. KEYBOARD ESCAPE TO CLOSE MODAL
═══════════════════════════════════════════════ */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.getElementById('resultsModal').classList.remove('open');
    document.querySelectorAll('.suggest-box').forEach(b => b.classList.remove('open'));
  }
});

/* ══════════════════════════════════════════════
   21. SERVICE CARD BUTTON RIPPLE
═══════════════════════════════════════════════ */
document.querySelectorAll('.service-btn, .search-btn, .btn-signup, .btn-login').forEach(btn => {
  btn.addEventListener('click', function (e) { addRipple(this, e); });
});

console.log('%c🚆 IRCTC Futuristic Loaded!', 'color:#FF6B35;font-size:1.2rem;font-weight:bold;');