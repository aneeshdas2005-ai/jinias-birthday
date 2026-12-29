/* ======================================================
   HAPPY BIRTHDAY JINIA — INTERACTIVE MAGIC ENGINE
   ====================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Memory Photos Metadata ----------
  const PHOTOS = [
    {
      src: 'assets/taj-mahal.jpg',
      alt: 'Jinia smiling coolly in sunglasses as a child in front of the Taj Mahal',
      caption: 'Little memories, endless happiness ✨',
      sub: 'Forever our coolest Taj Mahal pose',
      isSelfie: false
    },
    {
      src: 'assets/smiling-selfie.jpg',
      alt: 'Close-up smiling selfie of Jinia',
      caption: 'That beautiful smile deserves the whole universe! 💗',
      sub: 'Our favourite sunshine face',
      isSelfie: true
    },
    {
      src: 'assets/winter-superstar.jpg',
      alt: 'Jinia in a cozy winter jacket, striped beanie, and stylish sunglasses',
      caption: 'Our little superstar! 😎🎀',
      sub: 'Beanie, shades & main-character energy',
      isSelfie: false
    }
  ];

  const PASTEL_BALLOON_COLORS = [
    'linear-gradient(150deg, #ffd1e6, #ff85b8)',
    'linear-gradient(150deg, #ebe0ff, #be9bff)',
    'linear-gradient(150deg, #ffe6d1, #ffb58a)',
    'linear-gradient(150deg, #f6d4ff, #d999ff)',
    'linear-gradient(150deg, #fff0c9, #ffcf7d)',
    'linear-gradient(150deg, #ffc7de, #ff99be)'
  ];

  const POP_COMPLIMENTS = [
    'So sweet! 💗',
    'Sparkle queen! ✨',
    'Happy Birthday! 🎂',
    'Love you Jinia! 🌸',
    'Boba cheers! 🧋',
    'Pure sunshine! ☀️',
    'Cutie patootie! 🎀',
    'Stay magical! 💜'
  ];

  const CONFETTI_COLORS = [
    '#ff85b8', '#ffb3d4', '#cbb0ff', '#e0ccff',
    '#ffbd94', '#ffe29e', '#fff5f9', '#ff6fa5'
  ];

  // ---------- Subtle Web Audio Chimes ----------
  let soundEnabled = true;
  let audioCtx = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, duration = 0.22, type = 'sine', gainVal = 0.06, delay = 0) {
    if (!soundEnabled || !audioCtx) return;
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(gainVal, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  function playSparkleChime() {
    ensureAudio();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.34, 'triangle', 0.055, i * 0.07));
  }

  function playBirthdayMelody() {
    ensureAudio();
    // Sweet short music-box opening phrase
    const notes = [
      [523.25, 0.0, 0.25], [523.25, 0.28, 0.2], [587.33, 0.52, 0.4],
      [523.25, 0.96, 0.4], [698.46, 1.4, 0.4], [659.25, 1.85, 0.65]
    ];
    notes.forEach(([f, d, dur]) => playTone(f, dur, 'triangle', 0.05, d));
  }

  function playPopSound() {
    ensureAudio();
    playTone(320, 0.09, 'sine', 0.08, 0);
    playTone(620, 0.06, 'triangle', 0.04, 0.02);
  }

  function playBobaSipSound() {
    ensureAudio();
    playTone(440, 0.12, 'sine', 0.05, 0);
    playTone(660, 0.16, 'sine', 0.05, 0.08);
  }

  const soundToggle = document.getElementById('sound-toggle');
  const soundIcon = document.getElementById('sound-icon');
  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.classList.toggle('muted', !soundEnabled);
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
    soundIcon.textContent = soundEnabled ? '🎵' : '🔇';
    if (soundEnabled) playSparkleChime();
  });

  // ---------- Toast Helper ----------
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg, duration = 2600) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
  }

  // ---------- Canvas Confetti & Sparkle Engine ----------
  const canvas = document.getElementById('fx-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let rafId = null;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function spawnConfettiBurst(x, y, count = 65, spread = 1) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (3 + Math.random() * 7.5) * spread;
      const shapeRoll = Math.random();
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (2.8 + Math.random() * 2.4),
        size: 5 + Math.random() * 7,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.25,
        gravity: 0.14 + Math.random() * 0.08,
        drag: 0.985,
        alpha: 1,
        life: 0,
        maxLife: 85 + Math.random() * 65,
        shape: shapeRoll < 0.25 ? 'heart' : shapeRoll < 0.55 ? 'circle' : 'rect'
      });
    }
    startLoop();
  }

  function spawnConfettiShower(count = 75) {
    if (prefersReducedMotion) return;
    const w = window.innerWidth;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: -20 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 2.8,
        vy: 2 + Math.random() * 3.8,
        size: 6 + Math.random() * 7,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.18,
        gravity: 0.04,
        drag: 0.996,
        alpha: 1,
        life: 0,
        maxLife: 180 + Math.random() * 100,
        shape: Math.random() < 0.3 ? 'heart' : Math.random() < 0.6 ? 'circle' : 'rect'
      });
    }
    startLoop();
  }

  function drawHeart(c, x, y, s) {
    c.beginPath();
    c.moveTo(x, y + s * 0.3);
    c.bezierCurveTo(x, y, x - s * 0.55, y, x - s * 0.55, y + s * 0.35);
    c.bezierCurveTo(x - s * 0.55, y + s * 0.68, x, y + s * 0.9, x, y + s * 1.1);
    c.bezierCurveTo(x, y + s * 0.9, x + s * 0.55, y + s * 0.68, x + s * 0.55, y + s * 0.35);
    c.bezierCurveTo(x + s * 0.55, y, x, y, x, y + s * 0.3);
    c.fill();
  }

  function tickParticles() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life++;
      p.vy += p.gravity;
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.alpha = Math.max(0, 1 - p.life / p.maxLife);

      if (p.alpha <= 0 || p.y > window.innerHeight + 60) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'heart') {
        drawHeart(ctx, 0, -p.size * 0.5, p.size);
      } else {
        ctx.fillRect(-p.size * 0.5, -p.size * 0.32, p.size, p.size * 0.64);
      }
      ctx.restore();
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(tickParticles);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function startLoop() {
    if (!rafId) rafId = requestAnimationFrame(tickParticles);
  }

  // ---------- Popup Emoji Burst Layer ----------
  const popupLayer = document.getElementById('popup-layer');
  function spawnFloatingEmojis(emojis, count = 14, originY = window.innerHeight * 0.72) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'floating-popup';
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.left = `${8 + Math.random() * 84}vw`;
      el.style.top = `${originY + (Math.random() - 0.5) * 140}px`;
      el.style.fontSize = `${1.4 + Math.random() * 1.4}rem`;
      el.style.animationDelay = `${Math.random() * 0.55}s`;
      el.style.animationDuration = `${1.9 + Math.random() * 0.9}s`;
      popupLayer.appendChild(el);
      setTimeout(() => el.remove(), 3400);
    }
  }

  function spawnFloatingText(text, x, y) {
    const el = document.createElement('span');
    el.className = 'floating-popup';
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.fontSize = '1.05rem';
    el.style.fontFamily = 'var(--font-round)';
    el.style.fontWeight = '700';
    el.style.color = '#d9458d';
    el.style.background = 'rgba(255,255,255,0.92)';
    el.style.padding = '0.28rem 0.75rem';
    el.style.borderRadius = '999px';
    el.style.border = '1.5px solid #ffb8d9';
    el.style.whiteSpace = 'nowrap';
    popupLayer.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  // ---------- Populate Ambient Balloons, Hearts & Sparkles ----------
  function populateFloats(containerId, { balloons = 6, emojis = ['💗', '✨', '🌸', '⭐', '🎀', '🧋'], emojiCount = 12 } = {}) {
    const container = document.getElementById(containerId);
    if (!container || prefersReducedMotion) return;

    for (let i = 0; i < balloons; i++) {
      const b = document.createElement('div');
      b.className = 'ambient-item ambient-balloon';
      b.style.left = `${4 + (i / balloons) * 92 + (Math.random() * 5 - 2.5)}%`;
      b.style.background = PASTEL_BALLOON_COLORS[i % PASTEL_BALLOON_COLORS.length];
      b.style.animationDuration = `${13 + Math.random() * 9}s`;
      b.style.animationDelay = `${-Math.random() * 14}s`;
      const scale = 0.78 + Math.random() * 0.45;
      b.style.width = `${44 * scale}px`;
      b.style.height = `${54 * scale}px`;
      container.appendChild(b);
    }

    for (let i = 0; i < emojiCount; i++) {
      const sp = document.createElement('span');
      sp.className = 'ambient-item';
      sp.textContent = emojis[i % emojis.length];
      sp.style.left = `${3 + Math.random() * 94}%`;
      sp.style.fontSize = `${0.95 + Math.random() * 0.9}rem`;
      sp.style.animationDuration = `${11 + Math.random() * 10}s`;
      sp.style.animationDelay = `${-Math.random() * 12}s`;
      container.appendChild(sp);
    }
  }

  populateFloats('welcome-floats', { balloons: 7, emojis: ['💗', '✨', '🎀', '🧋', '⭐', '🌸'], emojiCount: 14 });
  populateFloats('global-floats', { balloons: 4, emojis: ['💗', '✨', '🌸', '⭐'], emojiCount: 10 });
  populateFloats('hero-balloons', { balloons: 6, emojis: ['🎀', '✨', '💗'], emojiCount: 8 });
  populateFloats('finale-floats', { balloons: 8, emojis: ['💗', '✨', '🎀', '🌸', '⭐', '💖'], emojiCount: 16 });

  // ---------- 1. WELCOME SCREEN TRANSITION ----------
  const welcomeScreen = document.getElementById('welcome-screen');
  const openBtn = document.getElementById('open-surprise-btn');
  const mainContent = document.getElementById('main-content');

  openBtn.addEventListener('click', () => {
    playBirthdayMelody();
    spawnConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.52, 95, 1.35);
    spawnConfettiShower(85);
    spawnFloatingEmojis(['🎈', '💗', '🎀', '✨', '🧋', '🎂', '🌸'], 22, window.innerHeight * 0.78);

    welcomeScreen.classList.add('dismissed');
    document.body.classList.remove('locked');
    document.body.classList.add('revealed');
    mainContent.setAttribute('aria-hidden', 'false');

    setTimeout(() => {
      welcomeScreen.style.display = 'none';
      triggerInitialReveals();
    }, 900);
  });

  // Hero confetti button
  document.getElementById('hero-confetti-btn').addEventListener('click', (e) => {
    playSparkleChime();
    const r = e.currentTarget.getBoundingClientRect();
    spawnConfettiBurst(r.left + r.width / 2, r.top, 75, 1.2);
    spawnFloatingEmojis(['🎉', '💗', '✨', '🎈', '🌸'], 12, r.top);
    showToast('Happy Birthday Jinia!! 🎉💗');
  });

  // ---------- Scroll Reveal Animations ----------
  const revealItems = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -40px 0px' });

  function triggerInitialReveals() {
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  // ---------- Floating Nav Active Highlight ----------
  const navPills = document.querySelectorAll('.nav-pill');
  const sections = Array.from(document.querySelectorAll('main > section[id]'));
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navPills.forEach((pill) => {
          pill.classList.toggle('active', pill.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.35 });
  sections.forEach((sec) => navObserver.observe(sec));

  // ---------- 3. PHOTO GALLERY LIGHTBOX ----------
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbFrame = document.getElementById('lb-frame');
  const lbCaption = document.getElementById('lb-caption');
  const lbSub = document.getElementById('lb-sub');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  const lbHeartBtn = document.getElementById('lb-heart-btn');
  let currentPhotoIdx = 0;

  function renderLightboxPhoto(idx) {
    currentPhotoIdx = (idx + PHOTOS.length) % PHOTOS.length;
    const p = PHOTOS[currentPhotoIdx];
    lbImg.src = p.src;
    lbImg.alt = p.alt;
    lbCaption.textContent = p.caption;
    lbSub.textContent = p.sub;
    lbFrame.classList.toggle('selfie-mode', p.isSelfie);
  }

  function openLightbox(idx) {
    renderLightboxPhoto(idx);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    playSparkleChime();
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('.memory-card').forEach((card) => {
    const idx = Number(card.dataset.photoIndex);
    card.addEventListener('click', () => openLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lightbox.querySelector('.lightbox-backdrop').addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => renderLightboxPhoto(currentPhotoIdx - 1));
  lbNext.addEventListener('click', () => renderLightboxPhoto(currentPhotoIdx + 1));

  lbHeartBtn.addEventListener('click', (e) => {
    playSparkleChime();
    const r = e.currentTarget.getBoundingClientRect();
    spawnConfettiBurst(r.left + r.width / 2, r.top, 38, 0.9);
    spawnFloatingEmojis(['💗', '💖', '✨', '🌸'], 10, r.top);
    showToast('Precious memory saved in our hearts forever! 💗');
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightboxPhoto(currentPhotoIdx - 1);
    if (e.key === 'ArrowRight') renderLightboxPhoto(currentPhotoIdx + 1);
  });

  // ---------- 4. SPECIAL ENVELOPE LETTER ----------
  const envWrapper = document.getElementById('envelope-wrapper');
  const toggleLetterBtn = document.getElementById('toggle-letter-btn');
  const sendHugBtn = document.getElementById('send-hug-btn');

  function setLetterOpen(open) {
    envWrapper.classList.toggle('open', open);
    envWrapper.setAttribute('aria-expanded', String(open));
    toggleLetterBtn.querySelector('span').textContent = open ? 'Close Envelope 💌' : 'Open My Letter 💌';
    if (open) {
      playSparkleChime();
      const r = envWrapper.getBoundingClientRect();
      spawnConfettiBurst(r.left + r.width / 2, r.top + 120, 48, 0.95);
      spawnFloatingEmojis(['💗', '💌', '✨', '🌸'], 10, r.top + 160);
    }
  }

  envWrapper.addEventListener('click', () => {
    setLetterOpen(!envWrapper.classList.contains('open'));
  });
  envWrapper.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setLetterOpen(!envWrapper.classList.contains('open'));
    }
  });
  toggleLetterBtn.addEventListener('click', () => {
    setLetterOpen(!envWrapper.classList.contains('open'));
  });

  sendHugBtn.addEventListener('click', (e) => {
    playSparkleChime();
    const r = e.currentTarget.getBoundingClientRect();
    spawnFloatingEmojis(['🫂', '💗', '💖', '🌸', '✨'], 18, r.top);
    spawnConfettiBurst(r.left + r.width / 2, r.top, 40, 0.9);
    showToast('Biggest warmest sibling hug sent to Jinia! 🫂💗');
  });

  // ---------- 5. BOBA LAND ----------
  const bobaCountEl = document.getElementById('boba-count');
  let bobaCount = 0;

  document.querySelectorAll('.boba-cup-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      playBobaSipSound();
      card.classList.remove('slurp');
      void card.offsetWidth; // restart bounce
      card.classList.add('slurp');
      const r = e.currentTarget.getBoundingClientRect();
      spawnFloatingEmojis(['🧋', '💗', '✨'], 7, r.top + 30);
      bobaCount++;
      bobaCountEl.textContent = String(bobaCount);
      showToast(`Yum! ${card.dataset.flavor} sent to Jinia! 🧋💗`);
    });
  });

  document.getElementById('boba-love-btn').addEventListener('click', (e) => {
    playSparkleChime();
    bobaCount += 5;
    bobaCountEl.textContent = String(bobaCount);
    const r = e.currentTarget.getBoundingClientRect();
    spawnConfettiBurst(r.left + r.width / 2, r.top, 55, 1.15);
    spawnFloatingEmojis(['🧋', '💗', '💜', '🫧', '🎀', '✨'], 26, window.innerHeight * 0.82);
    showToast('SO MUCH BOBA LOVE delivered to Jinia!! 🧋💗');
  });

  // ---------- 6. BIRTHDAY MAGIC ZONE ----------
  // 6a. Pop the Balloons
  const arena = document.getElementById('balloon-arena');
  const popCountEl = document.getElementById('pop-count');
  let popCount = 0;

  function spawnArenaBalloons() {
    arena.innerHTML = '';
    const count = 8;
    const positions = [
      [8, 18], [24, 52], [40, 14], [58, 46],
      [74, 16], [84, 52], [14, 62], [50, 64]
    ];

    positions.slice(0, count).forEach(([leftPct, topPct], i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'arena-balloon';
      btn.setAttribute('aria-label', 'Pop this birthday balloon');
      btn.style.left = `calc(${leftPct}% - 22px)`;
      btn.style.top = `${topPct}%`;
      btn.style.background = PASTEL_BALLOON_COLORS[i % PASTEL_BALLOON_COLORS.length];
      btn.style.animationDelay = `${i * 0.35}s`;
      btn.style.animationDuration = `${3.4 + (i % 3) * 0.65}s`;

      btn.addEventListener('click', () => {
        if (btn.classList.contains('popping')) return;
        playPopSound();
        btn.classList.add('popping');
        const r = btn.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        spawnConfettiBurst(cx, cy, 24, 0.72);
        const msg = POP_COMPLIMENTS[popCount % POP_COMPLIMENTS.length];
        spawnFloatingText(msg, cx, cy);
        popCount++;
        popCountEl.textContent = String(popCount);

        setTimeout(() => {
          btn.remove();
          if (arena.querySelectorAll('.arena-balloon').length === 0) {
            const done = document.createElement('div');
            done.className = 'arena-empty-msg';
            done.textContent = 'Yay!! You popped them all! 🎉💗';
            arena.appendChild(done);
            spawnConfettiShower(50);
          }
        }, 280);
      });

      arena.appendChild(btn);
    });
  }

  spawnArenaBalloons();
  document.getElementById('refill-balloons-btn').addEventListener('click', () => {
    playSparkleChime();
    spawnArenaBalloons();
    showToast('Fresh pastel balloons ready to pop! 🎈');
  });

  // 6b. Interactive Birthday Cake Candles
  const cakePanel = document.querySelector('.cake-panel');
  const cakeInteractive = document.getElementById('cake-interactive');
  const blowBtn = document.getElementById('blow-candles-btn');
  const candleStatus = document.getElementById('candle-status');
  const cakeHint = document.getElementById('cake-hint');
  let candlesBlown = false;

  function toggleCandles() {
    candlesBlown = !candlesBlown;
    cakePanel.classList.toggle('blown', candlesBlown);

    if (candlesBlown) {
      playBirthdayMelody();
      const r = cakeInteractive.getBoundingClientRect();
      spawnConfettiBurst(r.left + r.width / 2, r.top + 35, 90, 1.3);
      spawnConfettiShower(60);
      spawnFloatingEmojis(['✨', '💗', '🎂', '🌟', '🎀'], 16, r.top + 60);
      candleStatus.textContent = 'Wish Made! 🌟';
      cakeHint.textContent = 'May every single wish in your heart come true, Jinia! ✨';
      blowBtn.textContent = 'Re-light Candles 🔥';
      showToast('Make a wish, Jinia! May all your dreams come true! ✨🎂', 3400);
    } else {
      playSparkleChime();
      candleStatus.textContent = 'Candles Lit ✨';
      cakeHint.textContent = 'Tap the glowing candles (or the button) to blow them out & make a wish!';
      blowBtn.textContent = 'Blow Out Candles 💨';
      showToast('Candles re-lit! Make another wish! 🔥✨');
    }
  }

  cakeInteractive.addEventListener('click', toggleCandles);
  blowBtn.addEventListener('click', toggleCandles);

  document.getElementById('confetti-burst-btn').addEventListener('click', (e) => {
    playSparkleChime();
    const r = e.currentTarget.getBoundingClientRect();
    spawnConfettiBurst(r.left + r.width / 2, r.top, 85, 1.25);
    spawnConfettiShower(65);
  });

  // 6c. Interactive Birthday Gift Boxes
  const giftBoxes = document.querySelectorAll('.gift-box');
  giftBoxes.forEach((box) => {
    box.addEventListener('click', () => {
      const isOpened = box.classList.contains('opened');
      if (!isOpened) {
        box.classList.add('opened');
        box.setAttribute('aria-expanded', 'true');
        playSparkleChime();
        const r = box.getBoundingClientRect();
        spawnConfettiBurst(r.left + r.width / 2, r.top + 30, 36, 0.85);
        showToast(box.dataset.message, 2800);
      } else {
        box.classList.remove('opened');
        box.setAttribute('aria-expanded', 'false');
      }
    });
  });

  document.getElementById('reset-gifts-btn').addEventListener('click', () => {
    giftBoxes.forEach((box) => {
      box.classList.remove('opened');
      box.setAttribute('aria-expanded', 'false');
    });
    playSparkleChime();
    showToast('Gifts wrapped back up with fresh ribbons! 🎀');
  });

  // ---------- 7. FINALE TYPEWRITER SURPRISE ----------
  const FINALE_TEXT = [
    'To the most special sister...',
    '',
    'Thank you for being YOU.',
    '',
    'May your world always be colourful, your heart always be happy and your smile never fade.',
    '',
    'You deserve every beautiful thing this world has to offer.',
    '',
    'Keep smiling, keep dreaming and keep shining, my girl!',
    '',
    'And finally...'
  ].join('\n');

  const typewriterEl = document.getElementById('typewriter-lines');
  const cursorEl = document.getElementById('typewriter-cursor');
  const bigRevealEl = document.getElementById('finale-big-reveal');
  const finaleSection = document.getElementById('finale');
  let typingTimer = null;
  let finaleStarted = false;
  let finaleShowerTimer = null;

  function startFinaleTypewriter() {
    clearTimeout(typingTimer);
    clearInterval(finaleShowerTimer);
    typewriterEl.textContent = '';
    cursorEl.classList.remove('hidden');
    bigRevealEl.classList.remove('visible');

    if (prefersReducedMotion) {
      typewriterEl.textContent = FINALE_TEXT;
      cursorEl.classList.add('hidden');
      bigRevealEl.classList.add('visible');
      return;
    }

    let i = 0;
    function step() {
      if (i < FINALE_TEXT.length) {
        const ch = FINALE_TEXT[i];
        typewriterEl.textContent += ch;
        i++;
        const delay = ch === '\n' ? 240 : ch === '.' ? 130 : 30;
        typingTimer = setTimeout(step, delay);
      } else {
        setTimeout(() => {
          cursorEl.classList.add('hidden');
          bigRevealEl.classList.add('visible');
          playBirthdayMelody();
          spawnConfettiShower(110);
          spawnFloatingEmojis(['🎂', '💗', '🎀', '🧋', '🥹', '✨', '🎈'], 24, window.innerHeight * 0.8);

          // Gentle celebratory shower while viewing finale
          finaleShowerTimer = setInterval(() => {
            if (document.hidden) return;
            const rect = finaleSection.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
              spawnConfettiShower(22);
            }
          }, 3600);
        }, 420);
      }
    }
    step();
  }

  const finaleObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !finaleStarted && document.body.classList.contains('revealed')) {
        finaleStarted = true;
        startFinaleTypewriter();
      }
    });
  }, { threshold: 0.15 });
  finaleObserver.observe(finaleSection);

  document.getElementById('replay-finale-btn').addEventListener('click', () => {
    finaleStarted = true;
    startFinaleTypewriter();
  });

  document.getElementById('finale-shower-btn').addEventListener('click', (e) => {
    playSparkleChime();
    const r = e.currentTarget.getBoundingClientRect();
    spawnConfettiBurst(r.left + r.width / 2, r.top, 95, 1.3);
    spawnConfettiShower(85);
    spawnFloatingEmojis(['💗', '🎀', '🧋', '🎂', '✨', '🌸'], 20, window.innerHeight * 0.82);
  });

  // ---------- Subtle Cursor Sparkle Trail ----------
  if (!prefersReducedMotion) {
    let lastSparkle = 0;
    const trailChars = ['✨', '💗', '⋆', '·', '🌸'];
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const now = performance.now();
      if (now - lastSparkle < 95) return;
      lastSparkle = now;
      const sp = document.createElement('span');
      sp.className = 'sparkle-trail';
      sp.textContent = trailChars[Math.floor(Math.random() * trailChars.length)];
      sp.style.left = `${e.clientX}px`;
      sp.style.top = `${e.clientY}px`;
      sp.style.color = ['#ff7eb8', '#b78eff', '#ffa87d'][Math.floor(Math.random() * 3)];
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 800);
    }, { passive: true });
  }
})();
