/* ============================================================
   JSX-Ray — main.js
   Core interactions: navbar scroll, active section tracking,
   smooth scroll, mobile menu toggle, hero particles + GSAP
   ============================================================ */

(function () {
  'use strict';

  /* ── DOM References ──────────────────────────────────────── */
  const navbar    = document.getElementById('navbar');
  const navLinks  = document.querySelectorAll('.nav-link');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu   = document.getElementById('nav-links');
  const sections  = document.querySelectorAll('section[id]');

  /* ── 1. Navbar scroll effect ─────────────────────────────── */
  const SCROLL_THRESHOLD = 20;

  function handleNavbarScroll() {
    const scrolled = window.scrollY > SCROLL_THRESHOLD;
    navbar.classList.toggle('scrolled', scrolled);
  }

  let scrollRafId = null;
  window.addEventListener('scroll', () => {
    if (scrollRafId) return;
    scrollRafId = requestAnimationFrame(() => {
      handleNavbarScroll();
      scrollRafId = null;
    });
  }, { passive: true });

  handleNavbarScroll();


  /* ── 2. Active link via IntersectionObserver ─────────────── */
  const visibleSections = new Set();

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          visibleSections.add(entry.target.id);
        } else {
          visibleSections.delete(entry.target.id);
        }
      });
      updateActiveLink();
    },
    {
      rootMargin: '-10% 0px -80% 0px',
      threshold: 0,
    }
  );

  sections.forEach((section) => sectionObserver.observe(section));

  function updateActiveLink() {
    let activeId = null;
    sections.forEach((section) => {
      if (visibleSections.has(section.id)) {
        activeId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const sectionId = link.dataset.section;
      const isActive = sectionId === activeId;
      link.classList.toggle('active', isActive);
      link.setAttribute('aria-current', isActive ? 'true' : 'false');
    });
  }


  /* ── 3. Smooth scroll on nav link click ─────────────────── */
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;

      const targetId = href.slice(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      e.preventDefault();

      const navbarHeight = navbar.getBoundingClientRect().height;
      const targetTop    = targetEl.getBoundingClientRect().top + window.scrollY - navbarHeight;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
      closeMobileMenu();
      history.pushState(null, '', href);
    });
  });

  const logoLink = document.getElementById('nav-logo');
  if (logoLink) {
    logoLink.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      closeMobileMenu();
      history.pushState(null, '', '#hero');
    });
  }


  /* ── 4. Mobile menu toggle ───────────────────────────────── */
  function openMobileMenu() {
    navMenu.classList.add('open');
    navToggle.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    navMenu.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.contains('open') ? closeMobileMenu() : openMobileMenu();
    });
  }

  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('open') && !navbar.contains(e.target)) {
      closeMobileMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) {
      closeMobileMenu();
      navToggle.focus();
    }
  });


  /* ── 5. Resize handler ───────────────────────────────────── */
  const mobileBreakpoint = 768;
  let lastWidth = window.innerWidth;

  window.addEventListener('resize', () => {
    const currentWidth = window.innerWidth;
    if (currentWidth > mobileBreakpoint && lastWidth <= mobileBreakpoint) {
      closeMobileMenu();
    }
    lastWidth = currentWidth;
  }, { passive: true });


  /* ── 6. Hero Particles (pure CSS animated via JS spawn) ──── */
  function spawnParticles() {
    const container = document.getElementById('hero-particles');
    if (!container) return;

    const COUNT     = 28;
    const ANIMS     = ['particle-drift-a', 'particle-drift-b', 'particle-drift-c'];
    const fragment  = document.createDocumentFragment();

    for (let i = 0; i < COUNT; i++) {
      const p = document.createElement('div');
      p.className = 'particle';

      // Random size: 2px – 5px
      const size = Math.random() * 3 + 2;
      p.style.width  = size + 'px';
      p.style.height = size + 'px';

      // Random position across full section
      p.style.left   = Math.random() * 100 + '%';
      p.style.top    = Math.random() * 100 + '%';

      // Random animation
      const anim     = ANIMS[Math.floor(Math.random() * ANIMS.length)];
      const duration = (Math.random() * 8 + 6).toFixed(2) + 's'; // 6s – 14s
      const delay    = (Math.random() * -14).toFixed(2) + 's';    // stagger via negative delay

      p.style.animation = `${anim} ${duration} ease-in-out ${delay} infinite`;

      fragment.appendChild(p);
    }

    container.appendChild(fragment);
  }

  spawnParticles();


  /* ── 7. GSAP Animations ──────────────────────────────────── */
  if (typeof gsap !== 'undefined') {

    // Register ScrollTrigger plugin if available
    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    /* — Navbar entrance — */
    gsap.from(navbar, {
      y: -80,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      delay: 0.1,
    });

    gsap.from('.nav-link', {
      y: -20,
      opacity: 0,
      duration: 0.5,
      ease: 'power2.out',
      stagger: 0.08,
      delay: 0.4,
    });

    gsap.from('.nav-logo', {
      x: -30,
      opacity: 0,
      duration: 0.6,
      ease: 'power3.out',
      delay: 0.2,
    });

    /* — Hero section entrance — */
    const heroTl = gsap.timeline({ delay: 0.3 });

    // Badge drops in first
    heroTl.from('#hero-badge', {
      y: -20,
      opacity: 0,
      duration: 0.5,
      ease: 'back.out(1.7)',
    });

    // Left column slides in from left
    heroTl.from('#hero-left', {
      x: -50,
      opacity: 0,
      duration: 1,
      ease: 'power2.out',
    }, '-=0.2');

    // Right column slides in from right (simultaneously)
    heroTl.from('#hero-right', {
      x: 50,
      opacity: 0,
      duration: 1,
      ease: 'power2.out',
    }, '<');  // '<' means "same time as previous"

    // Stats fade in with delay
    heroTl.from('#hero-stats', {
      y: 20,
      opacity: 0,
      duration: 0.6,
      ease: 'power2.out',
    }, '-=0.5');

    // Scroll indicator fades in last
    heroTl.from('#scroll-indicator', {
      y: 10,
      opacity: 0,
      duration: 0.5,
      ease: 'power2.out',
    }, '-=0.2');

    /* — Code card inner elements stagger — */
    heroTl.from('.code-linenos span', {
      opacity: 0,
      x: -10,
      duration: 0.3,
      stagger: 0.06,
      ease: 'power1.out',
    }, '-=0.8');

    heroTl.from('.code-snippet span', {
      opacity: 0,
      duration: 0.05,
      stagger: 0.015,
      ease: 'none',
    }, '-=0.8');

  }

  /* ── 8. History Section GSAP ScrollTrigger Animations ───── */
  function initHistoryAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    // Section header fades up from below
    gsap.from('#history-header', {
      y: 30,
      opacity: 0,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: '#history-header', start: 'top 85%' }
    });

    // Timeline line draws from top to bottom (scrubbed on scroll)
    gsap.fromTo('#timeline-track',
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#history-timeline',
          start: 'top 70%',
          end:   'bottom 30%',
          scrub: 0.8,
        }
      }
    );

    // Left cards: slide in from x: -60
    document.querySelectorAll('#history-timeline .tl-item--left .tl-card').forEach((card) => {
      gsap.from(card, {
        x: -60,
        opacity: 0,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 80%' }
      });
    });

    // Right cards: slide in from x: 60
    document.querySelectorAll('#history-timeline .tl-item--right .tl-card').forEach((card) => {
      gsap.from(card, {
        x: 60,
        opacity: 0,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 80%' }
      });
    });

    // Dots: pop in with scale bounce
    document.querySelectorAll('#history-timeline .tl-dot').forEach((dot) => {
      gsap.from(dot, {
        scale: 0,
        opacity: 0,
        duration: 0.45,
        ease: 'back.out(2.5)',
        scrollTrigger: { trigger: dot.parentElement, start: 'top 82%' }
      });
    });

    // Eich spotlight: rises from below
    gsap.from('#eich-spotlight', {
      y: 40,
      opacity: 0,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: '#eich-spotlight', start: 'top 85%' }
    });
  }

  initHistoryAnimations();


  /* ── 9. Engine Section — GSAP Animations ─────────────────── */
  function initEngineAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    // Section header
    gsap.from('#engine-header', {
      y: 30, opacity: 0, duration: 0.8, ease: 'power2.out',
      scrollTrigger: { trigger: '#engine-header', start: 'top 85%' }
    });

    // V8 sub-title block
    gsap.from(['#v8-section .v8-title', '#v8-section .v8-subtitle'], {
      y: 20, opacity: 0, duration: 0.55, ease: 'power2.out', stagger: 0.12,
      scrollTrigger: { trigger: '#v8-section', start: 'top 82%' }
    });

    // Pipeline steps stagger in
    gsap.from('.pipe-step', {
      y: 30, opacity: 0, duration: 0.45, ease: 'power2.out', stagger: 0.1,
      scrollTrigger: { trigger: '#pipeline', start: 'top 80%' }
    });

    // Info panel fades in
    gsap.from('#pipe-info-panel', {
      y: 12, opacity: 0, duration: 0.5, ease: 'power2.out',
      scrollTrigger: { trigger: '#pipe-info-panel', start: 'top 90%' }
    });

    // JIT explainer rises
    gsap.from('#jit-explainer', {
      y: 40, opacity: 0, duration: 0.75, ease: 'power2.out',
      scrollTrigger: { trigger: '#jit-explainer', start: 'top 85%' }
    });

    // Env title
    gsap.from('.env-title', {
      y: 20, opacity: 0, duration: 0.6, ease: 'power2.out',
      scrollTrigger: { trigger: '#env-section', start: 'top 85%' }
    });

    // Browser card slides from left
    gsap.from('#env-browser', {
      x: -60, opacity: 0, duration: 0.65, ease: 'power2.out',
      scrollTrigger: { trigger: '#env-grid', start: 'top 82%' }
    });

    // VS badge pops in
    gsap.from('.env-vs', {
      scale: 0, opacity: 0, duration: 0.45, ease: 'back.out(2)', delay: 0.25,
      scrollTrigger: { trigger: '#env-grid', start: 'top 82%' }
    });

    // Node card slides from right
    gsap.from('#env-node', {
      x: 60, opacity: 0, duration: 0.65, ease: 'power2.out',
      scrollTrigger: { trigger: '#env-grid', start: 'top 82%' }
    });
  }


  /* ── 10. JIT Slider Interactivity ─────────────────────────── */
  function initJITSlider() {
    const slider      = document.getElementById('jit-slider');
    if (!slider) return;

    const countEl     = document.getElementById('jit-count');
    const statusIcon  = document.getElementById('jit-status-icon');
    const statusBadge = document.getElementById('jit-status-badge');
    const barInterp   = document.getElementById('jit-bar-interp');
    const barCompiled = document.getElementById('jit-bar-compiled');
    const valInterp   = document.getElementById('jit-val-interp');
    const valCompiled = document.getElementById('jit-val-compiled');
    const barLabelInterp   = document.querySelector('.jit-bar-wrap:first-child .jit-bar-label');
    const barLabelCompiled = document.querySelector('.jit-bar-wrap:last-child  .jit-bar-label');

    function updateJIT() {
      const runs = parseInt(slider.value, 10);
      let icon, badgeText, badgeClass, interpPct, compiledPct, storyLine;

      if (runs < 10) {
        icon = '\uD83D\uDC22'; // turtle
        badgeText = 'Cold Code — Using Interpreter';
        badgeClass = 'jit-badge--cold';
        interpPct = 30; compiledPct = 0;
        storyLine = 'Still reading your code line by line…';
      } else if (runs < 100) {
        icon = '\uD83D\uDEB6'; // walking
        badgeText = 'Warming Up — V8 is Profiling…';
        badgeClass = 'jit-badge--warming';
        interpPct = 35;
        compiledPct = Math.round(((runs - 10) / 90) * 40);
        storyLine = 'V8 is taking notes — profiling how often this runs';
      } else if (runs < 1000) {
        icon = '\uD83D\uDE80'; // rocket
        badgeText = 'Hot Code! TurboFan Compiling…';
        badgeClass = 'jit-badge--hot';
        interpPct = 35;
        compiledPct = Math.round(40 + ((runs - 100) / 900) * 50);
        storyLine = 'TurboFan is compiling — speed increasing fast!';
      } else {
        icon = '\u26A1'; // lightning
        badgeText = 'Fully Optimized Machine Code!';
        badgeClass = 'jit-badge--optimized';
        interpPct = 35; compiledPct = 85;
        storyLine = 'Runs like native machine code — maximum speed!';
      }

      // Count text
      countEl.textContent = runs === 1 ? '1 run' : `${runs.toLocaleString()} runs`;

      // Status
      if (statusIcon)  statusIcon.textContent  = icon;
      if (statusBadge) { statusBadge.textContent = badgeText; statusBadge.className = `jit-status__badge ${badgeClass}`; }

      // Bar labels with metaphor
      if (barLabelInterp)   barLabelInterp.textContent   = 'Interpreted JS (% of C speed)';
      if (barLabelCompiled) barLabelCompiled.textContent = 'Optimized JS (% of C speed)';

      // Bars
      if (barInterp)   barInterp.style.width   = interpPct   + '%';
      if (barCompiled) barCompiled.style.width = compiledPct + '%';
      if (valInterp)   valInterp.textContent   = interpPct   + '%';
      if (valCompiled) valCompiled.textContent = compiledPct + '%';

      // Story line injection
      let storyEl = document.getElementById('jit-story');
      if (!storyEl) {
        storyEl = document.createElement('p');
        storyEl.id = 'jit-story';
        storyEl.style.cssText = 'font-size:13px;color:#8B949E;margin:8px 0 0;font-style:italic;';
        const jitStatus = document.getElementById('jit-status');
        if (jitStatus) jitStatus.after(storyEl);
      }
      storyEl.textContent = storyLine;

      // Slider track fill
      const pct = ((runs - 1) / 999) * 100;
      slider.style.background = `linear-gradient(to right,#BD93F9 ${pct}%,#30363D ${pct}%)`;
      slider.setAttribute('aria-valuenow', runs);
    }

    slider.addEventListener('input', updateJIT);
    updateJIT();
  }


  /* ── 11. Pipeline Step Hover Panels ─────────────────────────── */
  function initPipelineHover() {
    const steps    = document.querySelectorAll('.pipe-step');
    const hoverPanel = document.getElementById('pipe-hover-panel');
    if (!hoverPanel) return;

    const PANEL_DATA = [
      { // Box 1 — Your Code
        color: '#00D4FF',
        label: 'Stage 1: Your Code',
        html: `<p>This is your <code style="color:#00D4FF;font-family:monospace">.js file</code> — raw text you wrote in an editor.</p>
               <p style="margin-top:8px;color:#8B949E;font-size:13px">V8 receives it as a stream of characters. Nothing has been understood yet.</p>
               <p style="margin-top:10px;font-family:monospace;color:#00D4FF;font-size:13px">let x = 5; &rarr; literally those 10 characters</p>`
      },
      { // Box 2 — Tokenizer
        color: '#FFB86C',
        label: 'Stage 2: Tokenizer (Lexer)',
        tokens: [
          { text:'let',  bg:'rgba(0,212,255,0.15)',  color:'#00D4FF' },
          { text:'x',    bg:'rgba(57,255,20,0.12)',   color:'#39FF14' },
          { text:'=',    bg:'rgba(255,184,108,0.12)', color:'#FFB86C' },
          { text:'5',    bg:'rgba(189,147,249,0.12)', color:'#BD93F9' },
          { text:';',    bg:'rgba(139,148,158,0.12)', color:'#8B949E' },
        ],
        html: `<p>Breaking <code style="color:#FFB86C;font-family:monospace">let x = 5;</code> into meaningful chunks:</p>`
      },
      { // Box 3 — Parser / AST
        color: '#39FF14',
        label: 'Stage 3: Parser → Abstract Syntax Tree',
        html: `<p>A tree that represents the logical structure of your code:</p>
               <pre class="pipe-hover-panel__tree">VariableDeclaration (let)
  └─ VariableDeclarator
       ├─ Identifier: <span style="color:#39FF14">x</span>
       └─ NumericLiteral: <span style="color:#BD93F9">5</span></pre>`
      },
      { // Box 4 — Ignition
        color: '#BD93F9',
        label: 'Stage 4: Ignition Interpreter',
        html: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start">
                 <div><p style="color:#8B949E;font-size:12px;margin-bottom:6px">JAVASCRIPT</p><code style="color:#BD93F9;font-family:monospace">let x = 5;</code></div>
                 <div><p style="color:#8B949E;font-size:12px;margin-bottom:6px">BYTECODE</p><code style="color:#39FF14;font-family:monospace">LdaSmi [5]<br>Star r0</code></div>
               </div>
               <p style="margin-top:12px;color:#8B949E;font-size:13px">Human-readable → Machine-friendly (but not yet native)</p>`
      },
      { // Box 5 — TurboFan
        color: '#FF6B6B',
        label: 'Stage 5: TurboFan JIT Compiler',
        bars: [
          { label:'Interpreted', pct:30, color:'#8B949E' },
          { label:'Optimized',   pct:85, color:'#FF6B6B' }
        ],
        html: `<p>Runs frequently-used code at full speed:</p>`
      },
      { // Box 6 — Machine Code
        color: '#39FF14',
        label: 'Stage 6: Native Machine Code',
        binary: '01001100 01100101 01110100 00100000 01111000 00100000 00111101 00100000 00110101',
        html: `<p>Raw binary instructions your CPU executes directly — no more interpretation overhead.</p>`
      }
    ];

    let activeStep = -1;

    steps.forEach((step, idx) => {
      step.style.cursor = 'pointer';

      step.addEventListener('click', () => {
        if (activeStep === idx) {
          // toggle off
          hoverPanel.style.display = 'none';
          step.classList.remove('is-active');
          activeStep = -1;
          return;
        }
        document.querySelectorAll('.pipe-step').forEach(s => s.classList.remove('is-active'));
        step.classList.add('is-active');
        activeStep = idx;

        const d = PANEL_DATA[idx];
        if (!d) return;

        hoverPanel.style.setProperty('--panel-color', d.color);
        hoverPanel.style.borderColor = d.color;

        let inner = `<p class="pipe-hover-panel__label">${d.label}</p>`;
        inner += `<div class="pipe-hover-panel__content">${d.html}</div>`;

        if (d.tokens) {
          inner += `<div class="pipe-hover-panel__tokens">${
            d.tokens.map((tk, i) =>
              `<span class="pipe-hover-token" style="background:${tk.bg};color:${tk.color};animation-delay:${i*0.07}s">${tk.text}</span>`
            ).join('')
          }</div>`;
        }

        if (d.bars) {
          inner += d.bars.map(b =>
            `<div class="pipe-hover-panel__bar-row">
               <span class="pipe-hover-panel__bar-label">${b.label}</span>
               <div class="pipe-hover-panel__bar-track"><div class="pipe-hover-panel__bar-fill" style="width:${b.pct}%;background:${b.color}"></div></div>
               <span class="pipe-hover-panel__bar-val">${b.pct}%</span>
             </div>`
          ).join('');
        }

        if (d.binary) {
          inner += `<div class="pipe-binary">${d.binary}…</div>`;
          inner += `<p style="font-size:12px;color:#8B949E;margin-top:6px">Pulsing green = this code is executing right now</p>`;
        }

        hoverPanel.innerHTML = inner;
        hoverPanel.style.display = 'block';
        hoverPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });

      // Keep old info panel behaviour on mouseenter for accessibility
      const infoPanel = document.getElementById('pipe-info-panel');
      const infoIcon  = document.getElementById('pipe-info-icon');
      const infoText  = document.getElementById('pipe-info-text');
      if (infoPanel) {
        step.addEventListener('mouseenter', () => {
          if (infoIcon) infoIcon.textContent = step.dataset.icon || '\uD83D\uDCA1';
          if (infoText) infoText.textContent = step.dataset.info || '';
          infoPanel.classList.add('highlighted');
        });
        step.addEventListener('mouseleave', () => {
          if (infoIcon) infoIcon.textContent = '\uD83D\uDCA1';
          if (infoText) infoText.textContent = 'Click any step above to explore that stage in detail';
          infoPanel.classList.remove('highlighted');
        });
      }
    });
  } // end initPipelineHover

  initEngineAnimations();
  initJITSlider();
  initPipelineHover();


  /* ── 12. Data Types Section ──────────────────────────────── */

  /* ---- Type data ---- */
  const DT_TYPES = {
    string:    { icon:'S', color:'#39FF14', name:'String',    memory:'Stack',
                 typeofResult:'"string"',
                 code:['let greeting = "Hello!";',"let name = 'World';","let tmpl = `Hi ${name}`;"],
                 facts:["Immutable — can't change characters in-place","Has 30+ built-in methods (.slice, .toUpperCase…)","Template literals use backticks (`)"] },
    number:    { icon:'N', color:'#FFB86C', name:'Number',    memory:'Stack',
                 typeofResult:'"number"',
                 code:['let age = 42;','let pi  = 3.14159;','let inf = Infinity; // valid!'],
                 facts:['64-bit floating point (IEEE 754 standard)','Special values: NaN, Infinity, -0','Max safe integer: 9 007 199 254 740 991'] },
    boolean:   { icon:'B', color:'#00D4FF', name:'Boolean',   memory:'Stack',
                 typeofResult:'"boolean"',
                 code:['let isActive = true;','let isEmpty  = false;','let result   = 5 > 3; // true'],
                 facts:['Only two values: true or false','Used in conditions and logical operators','Truthy/falsy coercion is extremely common'] },
    undefined: { icon:'U', color:'#8B949E', name:'Undefined', memory:'Stack',
                 typeofResult:'"undefined"',
                 code:['let x;               // undefined','console.log(x);     // undefined','let o = {}; o.z;   // undefined'],
                 facts:['Default for uninitialized variables','Functions return undefined by default','Different from null — unintentional absence'] },
    null:      { icon:'∅', color:'#FF6B6B', name:'Null',      memory:'Stack',
                 typeofResult:'"object" (bug!)',
                 code:['let data = null;      // intentional','data === null;        // true (safe check)','// typeof null === "object" is a bug!'],
                 facts:['Intentional absence of any object value','typeof null → "object" — a bug from 1995!','Always check with === null, never typeof'] },
    symbol:    { icon:'Sy', color:'#BD93F9', name:'Symbol',    memory:'Stack',
                 typeofResult:'"symbol"',
                 code:['let id  = Symbol("id");','let key = Symbol("id"); // different!','id === key;             // false!'],
                 facts:['Always unique — even same-label symbols differ','Used for unique, private property keys','Added in ES6 — cannot be overwritten accidentally'] },
    bigint:    { icon:'BI', color:'#FFB86C', name:'BigInt',    memory:'Stack',
                 typeofResult:'"bigint"',
                 code:['let big = 9007199254740991n;','let sum = big + 1n;   // works!','BigInt(999) === 999n; // true'],
                 facts:['Integers beyond Number.MAX_SAFE_INTEGER','Cannot mix with regular Number in math','Added in ES2020 — append n to literal'] },
    object:    { icon:'O', color:'#FF6B6B', name:'Object',    memory:'Heap',
                 typeofResult:'"object"',
                 code:['let user = { name:"Alice", age:25 };','user.email = "a@b.com"; // mutable!','let b = user; // copies reference!'],
                 facts:['Stored in Heap — variable holds a reference','Mutable — properties can be added or changed','Assignment copies the reference, not the value'] },
    array:     { icon:'[ ]', color:'#39FF14', name:'Array',     memory:'Heap',
                 typeofResult:'"object"',
                 code:['let nums = [1, 2, 3];','nums.push(4);           // [1,2,3,4]','Array.isArray(nums);    // true'],
                 facts:['typeof [] returns "object" — use Array.isArray()','Ordered, zero-indexed collection','Stored in Heap — copied by reference'] },
    function:  { icon:'fn', color:'#BD93F9', name:'Function',  memory:'Heap',
                 typeofResult:'"function"',
                 code:['function greet(name) {','  return `Hello, ${name}!`;','}'],
                 facts:['First-class citizens — treat like any value','Can be assigned to variables or passed as args','typeof function returns "function" — special case!'] }
  };

  /* ---- Memory examples ---- */
  const DT_MEM = {
    primitives: {
      code: 'let age = 25;\nlet name = "Alice";\nlet isStudent = true;',
      stack: [
        { name:'age',       value:'25',      color:'#FFB86C', isRef:false },
        { name:'name',      value:'"Alice"', color:'#39FF14', isRef:false },
        { name:'isStudent', value:'true',    color:'#00D4FF', isRef:false }
      ],
      heap: [], note: null
    },
    objects: {
      code: 'let person = { name: "Bob", age: 30 };\nlet scores = [95, 87, 92];',
      stack: [
        { name:'person', value:'📍 ref: 0x001', color:'#FF6B6B', isRef:true },
        { name:'scores', value:'📍 ref: 0x002', color:'#39FF14', isRef:true }
      ],
      heap: [
        { id:'0x001', content:'{ name: "Bob", age: 30 }', color:'#FF6B6B' },
        { id:'0x002', content:'[95, 87, 92]',              color:'#39FF14' }
      ],
      note: null
    },
    mixed: {
      code: 'let x = 10;\nlet obj = { val: x };\nlet y = x;\ny = 20; // x stays 10!',
      stack: [
        { name:'x',   value:'10',           color:'#FFB86C', isRef:false },
        { name:'obj', value:'📍 ref: 0x001', color:'#FF6B6B', isRef:true  },
        { name:'y',   value:'20',           color:'#FFB86C', isRef:false }
      ],
      heap: [{ id:'0x001', content:'{ val: 10 }', color:'#FF6B6B' }],
      note: '✓  Primitives copy by VALUE — changing y to 20 does NOT affect x (still 10)'
    }
  };

  /* ---- Coercion chain lookup ---- */
  const DT_CHAINS = {
    '0==false':         ['① Right side is boolean → convert to number','   false  →  0','② Now comparing: 0 == 0','③ Both numbers → direct compare: 0 === 0','④ Result: TRUE ✅'],
    '0===false':        ['① Types: number ≠ boolean','② Strict equality requires identical types','③ Types differ → stop, no comparison needed','④ Result: FALSE ❌'],
    '""==false':        ['① Right side is boolean → convert to number','   false  →  0','② Now comparing: "" == 0','③ Left side is string → convert to number','   ""  →  0','④ Now comparing: 0 == 0  →  TRUE ✅'],
    'null==undefined':  ['① Special ECMAScript specification rule:','   null == undefined  is always TRUE','② Hard-coded in the spec — no conversion occurs','③ Result: TRUE ✅'],
    '[]==false':        ['① Right is boolean → convert to number: false → 0','② Now comparing: [] == 0','③ Left is object → ToPrimitive → [].toString()','   []  →  ""','④ String → number: ""  →  0','⑤ 0 == 0  →  TRUE ✅'],
    'NaN===NaN':        ['① NaN is defined by IEEE 754 floating-point standard','② NaN is NEVER equal to anything — including itself','③ This is intentional: NaN means "not a valid number"','④ Result: FALSE ❌  (use Number.isNaN() to detect NaN!)'],
    '"1"==1':           ['① Types: string ≠ number','② Left side is string → convert to number','   "1"  →  1','③ Now comparing: 1 == 1','④ Both numbers → 1 === 1  →  TRUE ✅'],
    'null===undefined': ['① Types: object (null) ≠ undefined','② Strict equality: types must be identical','③ Result: FALSE ❌']
  };

  /* ---- Utility: HTML escape ---- */
  function escHTML(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  /* ---- GSAP Animations ---- */
  function initDataTypesAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.from('#datatypes-header', {
      y:30, opacity:0, duration:0.8, ease:'power2.out',
      scrollTrigger:{ trigger:'#datatypes-header', start:'top 85%' }
    });
    gsap.from('.type-card', {
      y:30, opacity:0, duration:0.38, ease:'power2.out', stagger:0.06,
      scrollTrigger:{ trigger:'#type-explorer', start:'top 80%' }
    });
    gsap.from('#memory-arena', {
      y:40, opacity:0, duration:0.7, ease:'power2.out',
      scrollTrigger:{ trigger:'#memory-arena', start:'top 82%' }
    });
    gsap.from('#battle-arena', {
      y:40, opacity:0, duration:0.7, ease:'power2.out',
      scrollTrigger:{ trigger:'#battle-arena', start:'top 82%' }
    });
  }

  /* ---- Part 1: Type Explorer ---- */
  function initTypeExplorer() {
    const cards    = document.querySelectorAll('.type-card');
    const detailEl = document.getElementById('type-detail');
    if (!detailEl || !cards.length) return;

    let activeType = null;

    function closeDetail() {
      detailEl.classList.remove('is-open');
      cards.forEach(c => { c.classList.remove('is-active'); c.setAttribute('aria-expanded','false'); });
      activeType = null;
    }

    function openDetail(type) {
      const d = DT_TYPES[type];
      if (!d) return;
      detailEl.innerHTML = `
        <div class="type-detail__inner" style="--detail-color:${d.color}">
          <button class="type-detail__close" id="dt-close" aria-label="Close">×</button>
          <div class="type-detail__icon-wrap">
            <span class="type-detail__big-icon">${d.icon}</span>
            <span class="type-detail__type-name" style="color:${d.color}">${d.name}</span>
            <div class="type-detail__typeof">
              <span class="type-detail__typeof-label">typeof →</span>
              <span class="type-detail__typeof-val">${escHTML(d.typeofResult)}</span>
            </div>
            <span class="type-detail__mem-badge">📍 ${d.memory}</span>
          </div>
          <div class="type-detail__code">
            <div class="type-detail__code-header">
              <span class="dot dot--red"></span><span class="dot dot--yellow"></span><span class="dot dot--green"></span>
              <span class="type-detail__code-title">example.js</span>
            </div>
            <pre class="type-detail__code-body">${d.code.map(l=>`<span class="type-detail__code-line">${escHTML(l)}</span>`).join('')}</pre>
          </div>
          <div class="type-detail__facts">
            <p class="type-detail__facts-title">Key Facts</p>
            ${d.facts.map(f=>`<div class="type-detail__fact">${escHTML(f)}</div>`).join('')}
          </div>
        </div>`;
      detailEl.classList.add('is-open');
      document.getElementById('dt-close').addEventListener('click', closeDetail);
      setTimeout(() => detailEl.scrollIntoView({ behavior:'smooth', block:'nearest' }), 440);
    }

    cards.forEach(card => {
      card.addEventListener('click', () => {
        const type = card.dataset.type;
        if (activeType === type) { closeDetail(); return; }
        cards.forEach(c => { c.classList.remove('is-active'); c.setAttribute('aria-expanded','false'); });
        card.classList.add('is-active');
        card.setAttribute('aria-expanded','true');
        activeType = type;
        openDetail(type);
      });
      card.addEventListener('keydown', e => { if (e.key==='Enter'||e.key===' ') { e.preventDefault(); card.click(); } });
    });
  }

  /* ---- Part 2: Memory Visualizer ---- */
  function initMemoryVisualizer() {
    const btns = document.querySelectorAll('.mem-preset-btn');
    if (!btns.length) return;

    function renderExample(key) {
      const ex = DT_MEM[key];
      if (!ex) return;

      const codeEl  = document.getElementById('mem-code-text');
      const stackEl = document.getElementById('stack-items');
      const heapEl  = document.getElementById('heap-items');
      const noteEl  = document.getElementById('mem-note');

      if (codeEl)  codeEl.textContent = ex.code;

      if (stackEl) {
        stackEl.innerHTML = '';
        ex.stack.forEach((item, i) => {
          const row = document.createElement('div');
          row.className = 'stack-row';
          row.style.animationDelay = `${i * 0.1}s`;
          row.innerHTML = `<span class="stack-row__name" style="color:${item.color}">${escHTML(item.name)}</span><span class="stack-row__arrow">→</span><span class="stack-row__value${item.isRef?' stack-row__value--ref':''}" style="color:${item.color}">${escHTML(item.value)}</span>`;
          stackEl.appendChild(row);
        });
      }

      if (heapEl) {
        heapEl.innerHTML = '';
        if (!ex.heap.length) {
          heapEl.innerHTML = '<div class="heap-empty">No objects yet<br><span style="font-size:11px">All values fit in Stack</span></div>';
        } else {
          ex.heap.forEach((block, i) => {
            const el = document.createElement('div');
            el.className = 'heap-block';
            el.style.animationDelay = `${i * 0.15}s`;
            el.style.borderColor = block.color;
            el.innerHTML = `<div class="heap-block__addr" style="color:${block.color}">${escHTML(block.id)}</div><div class="heap-block__content">${escHTML(block.content)}</div>`;
            heapEl.appendChild(el);
          });
        }
      }

      if (noteEl) {
        noteEl.textContent = ex.note || '';
        noteEl.style.display = ex.note ? 'block' : 'none';
      }
    }

    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        renderExample(btn.dataset.example);
      });
    });

    renderExample('primitives');
  }

  /* ---- Part 3: Battle Arena ---- */
  function dtParseValue(str) {
    str = (str || '').trim();
    const MAP = { 'null':null,'undefined':undefined,'true':true,'false':false,'NaN':NaN,'Infinity':Infinity,'[]':[],'{}':{},'""':'',  "''":'' };
    if (Object.prototype.hasOwnProperty.call(MAP, str)) return MAP[str];
    if (/^-?\d+$/.test(str))        return Number(str);
    if (/^-?\d*\.\d+$/.test(str))   return parseFloat(str);
    if (/^["'](.*)["']$/.test(str)) return str.slice(1,-1);
    try { return Function('"use strict";return('+str+')')(); } catch(e) { return str; }
  }

  function getChainSteps(ls, rs, lv, rv) {
    if (Number.isNaN(lv) || Number.isNaN(rv)) return DT_CHAINS['NaN===NaN'];
    const key = (ls+rs).replace(/\s/g,'');
    // Try exact match then single-side match
    const keys = Object.keys(DT_CHAINS);
    for (const k of keys) {
      if (key.startsWith(k.replace('==',''))) {
        // check both == and === variant
      }
    }
    if (DT_CHAINS[key]) return DT_CHAINS[key];
    const lt = typeof lv, rt = typeof rv;
    if (lt === rt) return [`① Both are type "${lt}" — no coercion needed`,`② Direct compare: ${ls} ${lv==rv?'==':'!='} ${rs}`,`③ Result: ${lv==rv?'TRUE ✅':'FALSE ❌'}`];
    return [`① Left type: "${lt}"  |  Right type: "${rt}"`,`② Types differ — == will attempt coercion`,`③ Strict (===) immediately returns FALSE when types differ`,`④ == Result: ${lv==rv?'TRUE ✅':'FALSE ❌'}`];
  }

  function initBattleArena() {
    const lInp     = document.getElementById('battle-left');
    const rInp     = document.getElementById('battle-right');
    const looseEl  = document.getElementById('loose-result');
    const strictEl = document.getElementById('strict-result');
    const lInfoEl  = document.getElementById('loose-type-info');
    const sInfoEl  = document.getElementById('strict-type-info');
    const chainPanel = document.getElementById('coercion-chain-panel');
    const chainSteps = document.getElementById('coercion-steps');
    if (!lInp || !looseEl) return;

    let stepTimer = null;

    function updateBattle() {
      const ls = lInp.value || '""';
      const rs = rInp.value || '""';
      let lv, rv;
      try { lv = dtParseValue(ls); } catch(e) { lv = ls; }
      try { rv = dtParseValue(rs); } catch(e) { rv = rs; }

      let looseEq, strictEq;
      try { looseEq  = lv == rv;  } catch(e) { looseEq  = false; }
      try { strictEq = lv === rv; } catch(e) { strictEq = false; }

      looseEl.textContent  = looseEq  ? 'TRUE' : 'FALSE';
      looseEl.className    = `battle-rc__result battle-rc__result--${looseEq  ? 'true':'false'}`;
      strictEl.textContent = strictEq ? 'TRUE' : 'FALSE';
      strictEl.className   = `battle-rc__result battle-rc__result--${strictEq ? 'true':'false'}`;

      const lt = typeof lv, rt = typeof rv;
      lInfoEl.textContent = `type(left): "${lt}"   |   type(right): "${rt}"`;
      sInfoEl.textContent = `Types match: ${lt===rt ? '✓ YES' : '✗ NO — always FALSE with ==='}`;

      // Coercion chain
      if (stepTimer) clearTimeout(stepTimer);
      chainSteps.innerHTML = '';
      chainPanel.style.display = 'block';
      const steps = getChainSteps(ls, rs, lv, rv);
      steps.forEach((step, i) => {
        const el = document.createElement('div');
        el.className = 'coercion-step';
        el.textContent = step;
        el.style.opacity = '0';
        el.style.transform = 'translateY(8px)';
        chainSteps.appendChild(el);
        stepTimer = setTimeout(() => {
          el.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
          el.style.opacity    = '1';
          el.style.transform  = 'translateY(0)';
        }, i * 170);
      });
    }

    // Preset clicks
    document.querySelectorAll('.battle-preset').forEach(preset => {
      const activate = () => {
        lInp.value = preset.dataset.left  || '';
        rInp.value = preset.dataset.right || '';
        updateBattle();
        setTimeout(() => document.getElementById('battle-results').scrollIntoView({ behavior:'smooth', block:'nearest' }), 80);
      };
      preset.addEventListener('click', activate);
      preset.addEventListener('keydown', e => { if (e.key==='Enter'||e.key===' ') { e.preventDefault(); activate(); } });
    });

    lInp.addEventListener('input', updateBattle);
    rInp.addEventListener('input', updateBattle);
    updateBattle();
  }

  initDataTypesAnimations();
  initTypeExplorer();
  initMemoryVisualizer();
  initBattleArena();


  /* ══════════════════════════════════════════════════════════════
     13. OPERATORS SECTION
     ══════════════════════════════════════════════════════════════ */

  /* ──────────────────────────────────────────
     13a. ARITHMETIC VISUALIZER
     ────────────────────────────────────────── */

  const ARITH_STEPS = {
    '+': [
      { t: 'Check types of both operands' },
      { t: 'Both are <strong>numbers</strong>? → Numeric addition' },
      { t: 'One is a <strong>string</strong>? → String concatenation!' },
      { t: 'Return the result' }
    ],
    '-': [
      { t: 'Check types of both operands' },
      { t: 'Convert both to <strong>numbers</strong> (ToNumber)' },
      { t: 'Subtract right from left' },
      { t: 'Return numeric result' }
    ],
    '*': [
      { t: 'Convert both operands to <strong>numbers</strong>' },
      { t: 'Multiply: uses IEEE 754 double-precision float' },
      { t: 'Handle special: <code>Infinity × 0 = NaN</code>' },
      { t: 'Return result' }
    ],
    '/': [
      { t: 'Convert both operands to <strong>numbers</strong>' },
      { t: 'Divide left by right' },
      { t: 'Division by 0? → Returns <code>Infinity</code>, not an error!' },
      { t: '0 / 0 → <code>NaN</code>' }
    ],
    '%': [
      { t: 'Convert both to <strong>numbers</strong>' },
      { t: 'Divide left by right, keep only the <strong>remainder</strong>' },
      { t: '<code>10 % 3</code> → 10 = 3×3 + <strong>1</strong>' },
      { t: 'Useful for: even/odd checks, wrapping indices' }
    ],
    '**': [
      { t: 'New in ES2016 — same as <code>Math.pow()</code>' },
      { t: 'Convert operands to <strong>numbers</strong>' },
      { t: 'Raise left to the power of right' },
      { t: '<code>2 ** 10 = 1024</code>  •  right-associative!' }
    ]
  };

  function arithBuildSteps(op) {
    const el = document.getElementById('arith-steps');
    if (!el) return;
    el.innerHTML = '';
    (ARITH_STEPS[op] || []).forEach((s, i) => {
      const d = document.createElement('div');
      d.className = 'arith-step';
      d.style.animationDelay = `${i * 0.07}s`;
      d.innerHTML = `<span class="arith-step__num">${i+1}</span><span class="arith-step__text">${s.t}</span>`;
      el.appendChild(d);
    });
  }

  function arithBuildSpecialV2(lv, rv, op, result) {
    const el = document.getElementById('arith-special');
    if (!el) return;
    el.innerHTML = '';

    const alerts = [];

    // String concatenation trap
    if (op === '+' && (typeof lv === 'string' || typeof rv === 'string')) {
      const expected = (typeof lv === 'number' && typeof rv === 'number') ? lv + rv : null;
      alerts.push({ cls:'warn', icon:'\u26A0\uFE0F', title:'String Concatenation — Not Addition!',
        body:`When <strong>either</strong> operand is a string, <code>+</code> concatenates instead of adding.<br>
              <code style="color:#FFB86C">${String(lv)}</code> + <code style="color:#50FA7B">"${rv}"</code> = <code style="color:#50FA7B">"${result}"</code>`,
        code: 'TIP: Use Number(x) to convert first!' });
    }

    // Floating point surprise
    if (op === '+' && typeof lv === 'number' && typeof rv === 'number') {
      const precise = parseFloat(result.toPrecision(17));
      const rounded = parseFloat(result.toFixed(10));
      if (Math.abs(precise - rounded) > 1e-13) {
        alerts.push({ cls:'warn', icon:'\uD83E\uDD2F', title:'Floating Point Surprise!',
          body:`Expected: <code>${rounded}</code> &nbsp;|&nbsp; Actual: <code style="color:#FF6B6B">${precise}</code><br>
                JavaScript stores numbers as <strong>IEEE 754 64-bit floats</strong>. In binary, 0.1 and 0.2 can’t be stored exactly — just like 1/3 = 0.333… in decimal.`,
          code: `Fix: (${lv} + ${rv}).toFixed(2) \u2192 '${result.toFixed(2)}'` });
      }
    }

    // Division by zero
    if (op === '/' && rv === 0) {
      alerts.push({ cls:'orange', icon:'\u267E\uFE0F', title:"Result is Infinity — JS doesn't crash!",
        body:'Dividing by zero returns <code>Infinity</code> (or <code>-Infinity</code>), never throws an error.',
        code: '10 / 0 = Infinity' });
    }
    // 0/0 = NaN
    if (op === '/' && lv === 0 && rv === 0) {
      alerts.push({ cls:'warn', icon:'\u2753', title:'0 / 0 = NaN (Not a Number)',
        body:'Zero divided by zero is mathematically undefined, so JS returns <code>NaN</code>.', code: null });
    }
    // Modulo info
    if (op === '%' && typeof rv === 'number' && rv !== 0) {
      alerts.push({ cls:'info', icon:'\u2139\uFE0F', title:'Modulo returns the REMAINDER',
        body:`${displayV(lv)} % ${displayV(rv)} = ${displayV(result)}&nbsp;&nbsp;(because ${lv} = ${Math.floor(lv/rv)}&times;${rv} + ${result})<br>
              Real use: <code>n % 2 === 0</code> checks if n is even!`, code: null });
    }
    // Exponentiation
    if (op === '**') {
      alerts.push({ cls:'ok', icon:'\u2728', title:'** Exponentiation (ES2016)',
        body:`${displayV(lv)} ** ${displayV(rv)} = ${displayV(result)}&nbsp;&nbsp;(same as <code>Math.pow(${lv}, ${rv})</code>)<br>
              Added in ES2016 (ES7). Right-associative: <code>2 ** 3 ** 2 = 2 ** 9 = 512</code>`, code: null });
    }
    // Subtraction coercion
    if (op === '-' && (typeof lv === 'string' || typeof rv === 'string') && !isNaN(result)) {
      alerts.push({ cls:'info', icon:'\uD83E\uDDE0', title:'Type Coercion — String to Number',
        body:`<code>-</code> only works with numbers, so JS automatically converts strings.<br>
              <code style="color:#50FA7B">"${lv}"</code> - ${rv} &rarr; JS converts the string to number ${Number(lv)}`, code: null });
    }

    function displayV(v) { return typeof v === 'string' ? `"${v}"` : String(v); }

    alerts.forEach(a => {
      const d = document.createElement('div');
      d.className = `arith-alert arith-alert--${a.cls}`;
      d.innerHTML = `
        <div class="arith-alert__icon">${a.icon}</div>
        <div class="arith-alert__body">
          <div class="arith-alert__title">${a.title}</div>
          <p>${a.body}</p>
          ${a.code ? `<code class="arith-alert__code">${a.code}</code>` : ''}
        </div>`;
      el.appendChild(d);
    });
  }

  /* FIX 4 — Step-by-step explanation per operator */
  function arithBuildSteps(op) {
    const el = document.getElementById('arith-steps');
    if (!el) return;

    const STEPS = {
      '+': [
        { label: 'Check operand types', detail: 'If either side is a string, + becomes concatenation, not math' },
        { label: 'String + Anything = String', detail: '"1" + 2 = "12" — the number gets converted to string first' },
        { label: 'Number + Number', detail: '0.1 + 0.2 = 0.30000000000000004 — IEEE 754 float precision!' },
        { label: 'Return result', detail: 'String → string. Number → number (unless coerced)' }
      ],
      '-': [
        { label: 'Both operands converted to NUMBER', detail: '' },
        { label: '"hello" - 3 → NaN', detail: "Can't convert 'hello' to a number" },
        { label: '"5" - 3 → 2', detail: 'String "5" coerced to number 5 — subtraction works!' },
        { label: 'Subtract and return result', detail: '' }
      ],
      '*': [
        { label: 'Both operands converted to NUMBER', detail: '' },
        { label: 'Multiplied as 64-bit floating point', detail: '' },
        { label: 'Result can be Infinity if too large', detail: 'e.g. Number.MAX_VALUE * 2 = Infinity' },
        { label: '2 * "3" → 6', detail: 'String auto-coerced to number for multiplication' }
      ],
      '/': [
        { label: 'Both converted to NUMBER', detail: '' },
        { label: 'Division performed', detail: '' },
        { label: 'n / 0 → Infinity', detail: 'JavaScript never throws on divide-by-zero!' },
        { label: '0 / 0 → NaN', detail: 'Mathematically undefined — JS returns NaN' }
      ],
      '%': [
        { label: 'Both converted to NUMBER', detail: '' },
        { label: 'Returns REMAINDER after division', detail: '' },
        { label: '10 % 3 = 1', detail: '10 = 3×3 + 1 — the remainder is 1' },
        { label: 'n % 2 === 0 checks if even', detail: 'The most common real-world use of modulo' }
      ],
      '**': [
        { label: 'Left = BASE, right = EXPONENT', detail: '' },
        { label: 'Same as Math.pow(base, exp)', detail: 'Introduced in ES2016 (ES7)' },
        { label: '2 ** 10 = 1024', detail: '' },
        { label: 'Right-associative', detail: '2 ** 3 ** 2 = 2 ** 9 = 512, not (2**3)**2=64' }
      ]
    };

    const steps = STEPS[op] || STEPS['+'];
    el.innerHTML = steps.map((s, i) => `
      <div class="arith-step" style="animation-delay:${i*0.07}s">
        <span class="arith-step__num">${i+1}</span>
        <div class="arith-step__content">
          <span class="arith-step__label">${s.label}</span>
          ${s.detail ? `<span class="arith-step__detail">${s.detail}</span>` : ''}
        </div>
      </div>`).join('');
  }

  function initArithVisualizer() {
    const lInp = document.getElementById('arith-left');
    const rInp = document.getElementById('arith-right');
    const exprEl       = document.getElementById('arith-result-expr');
    const valEl        = document.getElementById('arith-result-val');
    const coercionWrap = document.getElementById('arith-coercion-wrap');
    if (!lInp || !exprEl) return;

    let activeOp = '+';

    /* Parse a text input into its real JS type */
    function parseVal(v) {
      v = v.trim();
      if (v === '') return undefined;
      if ((v.startsWith('"') && v.endsWith('"')) ||
          (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1);
      if (v === 'true')      return true;
      if (v === 'false')     return false;
      if (v === 'null')      return null;
      if (v === 'undefined') return undefined;
      const n = Number(v);
      return isNaN(n) ? v : n;
    }

    function typeBadge(val) {
      const t = val === null ? 'null' : typeof val;
      const colors = {
        string:'#39FF14', number:'#FFB86C', boolean:'#00D4FF',
        null:'#8B949E', undefined:'#8B949E', object:'#FF6B6B'
      };
      return `<span style="font-size:11px;padding:2px 8px;border-radius:99px;
        background:rgba(255,255,255,0.06);color:${colors[t]||'#8B949E'};margin-top:4px;display:inline-block">${t}</span>`;
    }

    function updateTypeBadges(lv, rv) {
      ['arith-left','arith-right'].forEach((id, i) => {
        const wrap = document.getElementById(id + '-badge');
        if (!wrap) {
          const inp = document.getElementById(id);
          if (!inp) return;
          const badge = document.createElement('div');
          badge.id = id + '-badge';
          badge.style.textAlign = 'center';
          inp.insertAdjacentElement('afterend', badge);
        }
        const badge = document.getElementById(id + '-badge');
        if (badge) badge.innerHTML = typeBadge(i === 0 ? lv : rv);
      });
    }

    function compute() {
      const lRaw = lInp.value;
      const rRaw = rInp.value;
      const lv = parseVal(lRaw);
      const rv = parseVal(rRaw);
      let result;

      try {
        switch (activeOp) {
          case '+':  result = lv + rv;          break;
          case '-':  result = lv - rv;          break;
          case '*':  result = lv * rv;          break;
          case '/':  result = lv / rv;          break;
          case '%':  result = lv % rv;          break;
          case '**': result = lv ** rv;         break;
          default:   result = NaN;
        }
      } catch(e) { result = NaN; }

      const opSymbols = { '+':'+', '-':'\u2212', '*':'\u00D7', '/':'\u00F7', '%':'%', '**':'**' };
      const displayL  = typeof lv === 'string' ? `"${lv}"` : String(lv);
      const displayR  = typeof rv === 'string' ? `"${rv}"` : String(rv);
      exprEl.textContent = `${displayL} ${opSymbols[activeOp] || activeOp} ${displayR} =`;

      // Smart result display — expose float imprecision
      let resultDisplay;
      if (typeof result === 'number' && isFinite(result)) {
        // Use toPrecision(17) to expose any floating point imprecision
        const precise = parseFloat(result.toPrecision(17));
        resultDisplay = String(precise);
      } else if (typeof result === 'string') {
        resultDisplay = `"${result}"`;
      } else {
        resultDisplay = String(result);
      }
      valEl.textContent = resultDisplay;

      updateTypeBadges(lv, rv);
      arithBuildSpecialV2(lv, rv, activeOp, result);
      arithBuildSteps(activeOp);

      if (coercionWrap) coercionWrap.style.display = activeOp === '+' ? 'block' : 'none';
      if (activeOp === '+' && coercionWrap) {
        document.querySelectorAll('.arith-coerce-row').forEach((row, i) => {
          row.style.animationDelay = `${i * 0.1}s`;
        });
      }
    }

    // Op buttons
    document.querySelectorAll('.arith-op').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.arith-op').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeOp = btn.dataset.op;
        compute();
      });
    });

    lInp.addEventListener('input', compute);
    rInp.addEventListener('input', compute);
    compute();
  }


  /* ──────────────────────────────────────────
     13b. BITWISE LAB
     ────────────────────────────────────────── */

  const BIT_EXPLAIN_DATA = {
    and: {
      title: 'AND & — Both bits must be 1',
      body: 'Think of it as: <strong>BOTH must agree</strong>. A bit in the result is 1 only if both corresponding input bits are 1.',
      truth: ['0&amp;0 = 0', '0&amp;1 = 0', '1&amp;0 = 0', '1&amp;1 = 1']
    },
    or: {
      title: 'OR | — Either bit can be 1',
      body: 'Think of it as: <strong>EITHER can agree</strong>. A bit in the result is 1 if at least one input bit is 1.',
      truth: ['0|0 = 0', '0|1 = 1', '1|0 = 1', '1|1 = 1']
    },
    xor: {
      title: 'XOR ^ — Bits must be DIFFERENT',
      body: 'Think of it as: <strong>Exactly ONE must agree</strong>. Result is 1 only when the bits are different.',
      truth: ['0^0 = 0', '0^1 = 1', '1^0 = 1', '1^1 = 0']
    },
    not: {
      title: 'NOT ~ — Flips ALL bits',
      body: '~n = -(n+1) because of <strong>two\'s complement</strong>. ~5 = -6. Only uses input A.',
      truth: ['~0 = 1', '~1 = 0', '~5 = -6', '~0 = 255 (unsigned)']
    },
    shl: {
      title: 'LEFT SHIFT << — Shift bits left',
      body: 'Shifts all bits left by N positions. <strong>Same as multiplying by 2^N</strong>. 5 << 1 = 10.',
      truth: ['5 &lt;&lt; 0 = 5', '5 &lt;&lt; 1 = 10', '5 &lt;&lt; 2 = 20', '5 &lt;&lt; 3 = 40']
    },
    shr: {
      title: 'RIGHT SHIFT >> — Shift bits right',
      body: 'Shifts all bits right by N positions. <strong>Same as dividing by 2^N</strong> (rounded down). 5 >> 1 = 2.',
      truth: ['5 &gt;&gt; 0 = 5', '5 &gt;&gt; 1 = 2', '5 &gt;&gt; 2 = 1', '5 &gt;&gt; 3 = 0']
    }
  };

  function toBits8(n) {
    const v = ((n >>> 0) & 0xFF);
    return Array.from({length:8}, (_,i) => (v >> (7-i)) & 1);
  }

  function renderBitBoxes(containerId, bits, cls1, cls0, positions) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = '';
    bits.forEach((bit, i) => {
      const box = document.createElement('div');
      box.className = `bit-box ${bit ? cls1 : cls0}`;
      box.innerHTML = `<span>${bit}</span>${positions ? `<span class="bit-pos">${7-i}</span>` : ''}`;
      el.appendChild(box);
    });
  }

  function flashBitBoxes(containerId) {
    const boxes = document.querySelectorAll(`#${containerId} .bit-box`);
    boxes.forEach(b => {
      b.classList.add('is-flipping');
      setTimeout(() => b.classList.remove('is-flipping'), 200);
    });
  }

  function initBitwiseLab() {
    const aInp  = document.getElementById('bit-a');
    const bInp  = document.getElementById('bit-b');
    const decA  = document.getElementById('bit-dec-a');
    const decB  = document.getElementById('bit-dec-b');
    const decR  = document.getElementById('bit-dec-r');
    const exprEl= document.getElementById('bit-result-expr');
    const valEl = document.getElementById('bit-result-val');
    const lblEl = document.getElementById('bit-result-label');
    const expEl = document.getElementById('bit-explain');
    if (!aInp || !exprEl) return;

    let activeBop = 'and';

    const OPS = {
      and: (a,b) => a & b,
      or:  (a,b) => a | b,
      xor: (a,b) => a ^ b,
      not: (a,b) => ~a,
      shl: (a,b) => a << (b & 7),
      shr: (a,b) => a >> (b & 7)
    };
    const OP_SYMBOLS = {
      and:'&amp; =', or:'| =', xor:'^ =', not:'~ =', shl:'&lt;&lt; =', shr:'&gt;&gt; ='
    };
    const OP_EXPR = {
      and: (a,b) => `${a} &amp; ${b} =`, or: (a,b) => `${a} | ${b} =`,
      xor: (a,b) => `${a} ^ ${b} =`,     not: (a)   => `~${a} =`,
      shl: (a,b) => `${a} &lt;&lt; ${b&7} =`, shr: (a,b) => `${a} &gt;&gt; ${b&7} =`
    };

    function update() {
      const a = parseInt(aInp.value) || 0;
      const b = parseInt(bInp.value) || 0;
      const r = OPS[activeBop](a, b);

      if (decA) decA.textContent = a;
      if (decB) decB.textContent = b;

      // FIX 5: Hide B row entirely for NOT operator
      const bRow = document.querySelector('#bit-visual .bit-row:nth-child(2)');
      if (bRow) bRow.style.display = activeBop === 'not' ? 'none' : '';

      // Render binary rows
      renderBitBoxes('bit-boxes-a', toBits8(a), 'bit-box--on', 'bit-box--off', true);
      renderBitBoxes('bit-boxes-b', toBits8(b), 'bit-box--on', 'bit-box--off', true);
      renderBitBoxes('bit-boxes-r', toBits8(r), 'bit-box--result-on', 'bit-box--result-off', true);

      flashBitBoxes('bit-boxes-r');

      if (decR)  decR.textContent  = r;
      if (lblEl) lblEl.innerHTML   = OP_SYMBOLS[activeBop];

      const exprFn = OP_EXPR[activeBop];
      if (exprEl) exprEl.innerHTML = activeBop === 'not' ? exprFn(a) : exprFn(a, b);
      if (valEl)  valEl.textContent = r;

      // Explanation
      const ex = BIT_EXPLAIN_DATA[activeBop];
      if (expEl && ex) {
        expEl.innerHTML = `
          <div class="bit-explain__title">${ex.title}</div>
          <div class="bit-explain__body">${ex.body}</div>
          <div class="bit-truth-table">${ex.truth.map(t=>`<span class="bit-truth-item">${t}</span>`).join('')}</div>`;
      }
    }
    document.querySelectorAll('.bit-op').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.bit-op').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeBop = btn.dataset.bop;
        update();
      });
    });

    aInp.addEventListener('input', update);
    bInp.addEventListener('input', update);
    update();
  }


  /* ──────────────────────────────────────────
     13c. ARRAY METHODS
     ────────────────────────────────────────── */

  function parseArr(str) {
    return str.split(',').map(s => s.trim()).filter(s => s !== '').map(s => {
      const n = Number(s);
      return isNaN(n) ? s : n;
    });
  }

  function makeEl(val, mod='') {
    return `<div class="demo-el${mod ? ' demo-el--'+mod : ''}">${val}</div>`;
  }

  function renderArrDisplay(arr) {
    const el = document.getElementById('arr-display');
    if (!el) return;
    el.innerHTML = arr.map(v => `<div class="arr-el">${v}</div>`).join('');
  }

  let arrDemoTimer = null;

  function runArrMethod(method, arr) {
    const demoEl = document.getElementById('arr-demo');
    if (!demoEl) return;
    if (arrDemoTimer) clearTimeout(arrDemoTimer);
    demoEl.innerHTML = '';

    const labelMap = {
      map:    'array.<span>map</span>(x =&gt; x * 2)',
      filter: 'array.<span>filter</span>(x =&gt; x &gt; 3)',
      sort:   'array.<span>sort</span>((a,b) =&gt; a - b)',
      reduce: 'array.<span>reduce</span>((sum, x) =&gt; sum + x, 0)'
    };

    demoEl.innerHTML = `<div class="demo-label">${labelMap[method] || method}</div>`;

    if (method === 'map') {
      const result = arr.map(x => typeof x === 'number' ? x * 2 : x);
      demoEl.innerHTML += `
        <div class="demo-row">
          <span class="demo-row-label">Original:</span>
          <div class="demo-arr">${arr.map(v=>makeEl(v)).join('')}</div>
        </div>
        <div class="demo-row">
          <span class="demo-row-label" style="color:#484F58">↓ ×2 each</span>
          <div class="demo-arr" id="map-result"></div>
        </div>`;
      const resultEl = document.getElementById('map-result');
      result.forEach((v, i) => {
        arrDemoTimer = setTimeout(() => {
          const el = document.createElement('div');
          el.className = 'demo-el demo-el--result';
          el.textContent = v;
          el.style.opacity = '0';
          el.style.transform = 'scale(0.7)';
          if (resultEl) resultEl.appendChild(el);
          requestAnimationFrame(() => {
            el.style.transition = 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)';
            el.style.opacity = '1';
            el.style.transform = 'scale(1)';
          });
        }, i * 100);
      });

    } else if (method === 'filter') {
      const kept    = arr.filter(x => typeof x === 'number' ? x > 3 : true);
      const removed = arr.filter(x => typeof x === 'number' ? x <= 3 : false);
      demoEl.innerHTML += `
        <div class="demo-row">
          <span class="demo-row-label">Original:</span>
          <div class="demo-arr">${arr.map(v => {
            const cut = typeof v === 'number' && v <= 3;
            return `<div class="demo-el${cut?' demo-el--removed':''}">${v}</div>`;
          }).join('')}</div>
        </div>
        <div class="demo-row">
          <span class="demo-row-label" style="color:#484F58">✓ kept:</span>
          <div class="demo-arr">${kept.map(v=>makeEl(v,'result')).join('')}</div>
        </div>
        <div class="demo-info">Removed ${removed.length} element(s) ≤ 3. Kept ${kept.length}.</div>`;

    } else if (method === 'sort') {
      const sorted = [...arr].sort((a,b) => {
        if (typeof a === 'number' && typeof b === 'number') return a - b;
        return String(a).localeCompare(String(b));
      });
      demoEl.innerHTML += `
        <div class="demo-row">
          <span class="demo-row-label">Original:</span>
          <div class="demo-arr">${arr.map(v=>makeEl(v,'accent')).join('')}</div>
        </div>
        <div class="demo-row">
          <span class="demo-row-label" style="color:#484F58">Sorted:</span>
          <div class="demo-arr">${sorted.map(v=>makeEl(v,'result')).join('')}</div>
        </div>
        <div class="demo-info demo-info--warn">! .sort() mutates the original array — use [...arr].sort() to avoid side effects.</div>`;

    } else if (method === 'reduce') {
      const nums = arr.filter(x => typeof x === 'number');
      demoEl.innerHTML += `
        <div class="demo-row">
          <span class="demo-row-label">Array:</span>
          <div class="demo-arr">${nums.map(v=>makeEl(v)).join('')}</div>
        </div>
        <div class="demo-accumulator" id="acc-display">accumulator = <strong id="acc-val">0</strong></div>`;
      let acc = 0;
      nums.forEach((v, i) => {
        arrDemoTimer = setTimeout(() => {
          acc += v;
          const accEl = document.getElementById('acc-val');
          if (accEl) {
            accEl.textContent = acc;
            accEl.style.transform = 'scale(1.3)';
            accEl.style.transition = 'transform 0.2s ease';
            setTimeout(() => { accEl.style.transform = 'scale(1)'; }, 200);
          }
        }, i * 300);
      });
      const finalDelay = nums.length * 300 + 50;
      arrDemoTimer = setTimeout(() => {
        const info = document.createElement('div');
        info.className = 'demo-info demo-info--ok';
        info.textContent = `✓ Final sum = ${nums.reduce((s,x)=>s+x,0)}`;
        demoEl.appendChild(info);
      }, finalDelay);

    } else if (method === 'find') {
      const target = arr.find(x => typeof x === 'number' && x > 4);
      const targetIdx = arr.findIndex(x => typeof x === 'number' && x > 4);
      demoEl.innerHTML += `<div class="demo-row"><span class="demo-row-label">Scanning for x > 4:</span><div class="demo-arr" id="find-arr">${arr.map(v => `<div class="arr-el">${v}</div>`).join('')}</div></div>
        <div class="demo-info" id="find-result"></div>`;
      const els = document.querySelectorAll('#find-arr .arr-el');
      let delay = 0;
      els.forEach((el, i) => {
        setTimeout(() => {
          els.forEach(e => e.style.opacity = '0.3');
          el.style.opacity = '1';
          el.style.transform = 'scale(1.1)';
          if (i === targetIdx) {
            el.style.boxShadow = '0 0 12px rgba(57,255,20,0.6)';
            el.style.borderColor = '#39FF14';
            const res = document.getElementById('find-result');
            if (res) res.innerHTML = `<div class="demo-info demo-info--ok">Found: <strong>${target}</strong> at index ${targetIdx}</div>`;
          }
        }, i * 150 + delay);
      });
      if (target === undefined) {
        arrDemoTimer = setTimeout(() => {
          const res = document.getElementById('find-result');
          if (res) res.innerHTML = `<div class="demo-info demo-info--warn">Not found — returns <code>undefined</code></div>`;
        }, arr.length * 150 + 200);
      }

    } else if (method === 'includes') {
      const searchVal = 5;
      const found = arr.includes(searchVal);
      demoEl.innerHTML += `<div class="demo-row"><span class="demo-row-label">Scanning for ${searchVal}:</span><div class="demo-arr" id="inc-arr">${arr.map(v => `<div class="arr-el">${v}</div>`).join('')}</div></div>
        <div class="demo-info" id="inc-result"></div>`;
      const els = document.querySelectorAll('#inc-arr .arr-el');
      els.forEach((el, i) => {
        setTimeout(() => {
          el.style.boxShadow = '0 0 8px rgba(0,212,255,0.5)';
          el.style.borderColor = '#00D4FF';
          setTimeout(() => { el.style.boxShadow = ''; el.style.borderColor = ''; }, 120);
          if (arr[i] === searchVal) {
            setTimeout(() => {
              el.style.boxShadow = '0 0 14px rgba(57,255,20,0.7)';
              el.style.borderColor = '#39FF14';
              el.style.color = '#39FF14';
              const res = document.getElementById('inc-result');
              if (res) res.innerHTML = `<div class="demo-info demo-info--ok"><strong>true</strong> — Found ${searchVal}!</div>`;
            }, 80);
          }
        }, i * 150);
      });
      if (!found) {
        arrDemoTimer = setTimeout(() => {
          const res = document.getElementById('inc-result');
          if (res) res.innerHTML = `<div class="demo-info demo-info--warn"><strong>false</strong> — Not found</div>`;
        }, arr.length * 150 + 200);
      }

    } else if (method === 'length') {
      demoEl.innerHTML += `<div class="demo-row"><span class="demo-row-label">Array:</span><div class="demo-arr" id="len-arr">${arr.map(v => `<div class="arr-el">${v}</div>`).join('')}</div></div>
        <div class="demo-info" id="len-result"></div>`;
      const els = document.querySelectorAll('#len-arr .arr-el');
      els.forEach((el, i) => setTimeout(() => { el.style.boxShadow = '0 0 10px rgba(255,184,108,0.5)'; el.style.borderColor = '#FFB86C'; }, i * 80));
      arrDemoTimer = setTimeout(() => {
        const res = document.getElementById('len-result');
        if (res) res.innerHTML = `<div class="demo-info demo-info--ok"><strong>${arr.length}</strong> — the number of elements<br><small style="color:#484F58">length is a PROPERTY — no () needed</small></div>`;
      }, arr.length * 80 + 150);

    } else if (method === 'push') {
      const newVal = 99;
      demoEl.innerHTML += `<div class="demo-row"><span class="demo-row-label">Before push:</span><div class="demo-arr" id="push-arr">${arr.map(v => `<div class="arr-el">${v}</div>`).join('')}</div></div>
        <div class="demo-info demo-info--warn" style="margin-top:8px">push() <strong>mutates</strong> the original array</div>`;
      arrDemoTimer = setTimeout(() => {
        const pushArr = document.getElementById('push-arr');
        if (pushArr) {
          const newEl = document.createElement('div');
          newEl.className = 'arr-el demo-el--accent';
          newEl.textContent = newVal;
          newEl.style.cssText = 'opacity:0;transform:translateX(20px);transition:all 0.4s cubic-bezier(0.34,1.56,0.64,1);color:#FFB86C;border-color:#FFB86C;background:rgba(255,184,108,0.1);';
          pushArr.appendChild(newEl);
          requestAnimationFrame(() => requestAnimationFrame(() => { newEl.style.opacity = '1'; newEl.style.transform = 'none'; }));
        }
      }, 400);
    }
  }

  function initArrayMethods() {
    const arrInput = document.getElementById('arr-input');
    const methodBtns = document.querySelectorAll('#panel-array .method-btn');
    if (!arrInput) return;
    let activeMethod = 'map';

    function update() {
      const arr = parseArr(arrInput.value);
      renderArrDisplay(arr);
      runArrMethod(activeMethod, arr);
    }

    methodBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        methodBtns.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeMethod = btn.dataset.method;
        update();
      });
    });

    arrInput.addEventListener('input', update);
    update();
  }


  /* ──────────────────────────────────────────
     13d. STRING METHODS
     ────────────────────────────────────────── */

  function renderStrDisplay(str) {
    const el = document.getElementById('str-display');
    if (!el) return;
    el.innerHTML = str.split('').map(c =>
      `<div class="str-char${c===' '?' str-char--space':''}">${c === ' ' ? '·' : escHTML(c)}</div>`
    ).join('');
  }

  let strAnimTimer = null;

  function runStrMethod(method, str) {
    const demoEl = document.getElementById('str-demo');
    const searchWrap = document.getElementById('str-search-wrap');
    if (!demoEl) return;
    if (strAnimTimer) clearTimeout(strAnimTimer);

    demoEl.innerHTML = '';
    if (searchWrap) searchWrap.style.display = (method === 'includes' || method === 'indexof') ? 'block' : 'none';

    // Reset char display
    const charEls = document.querySelectorAll('#str-display .str-char');
    charEls.forEach(c => c.className = `str-char${c.textContent === '·' ? ' str-char--space' : ''}`);

    const labelMap = {
      upper:      'str.<span>toUpperCase</span>()',
      split:      'str.<span>split</span>(\', \')',
      replace:    'str.<span>replace</span>(\'Hello\', \'Hi\')',
      includes:   'str.<span>includes</span>(searchTerm)',
      'str-length': 'str.<span>length</span>',
      trim:       'str.<span>trim</span>()',
      indexof:    'str.<span>indexOf</span>(searchTerm)'
    };
    demoEl.innerHTML = `<div class="demo-label">${labelMap[method]}</div>`;

    if (method === 'upper') {
      const upper = str.toUpperCase();
      demoEl.innerHTML += `<div class="demo-row"><span class="demo-row-label">Result:</span><div class="demo-arr" style="flex-wrap:wrap;gap:3px;" id="upper-chars"></div></div>`;
      const upperContainer = document.getElementById('upper-chars');
      str.split('').forEach((c, i) => {
        strAnimTimer = setTimeout(() => {
          const box = document.querySelector(`#str-display .str-char:nth-child(${i+1})`);
          if (box) box.classList.add('str-char--upper');
          if (upperContainer) {
            const el = document.createElement('div');
            el.className = 'str-char str-char--upper';
            el.textContent = c.toUpperCase() === ' ' ? '·' : c.toUpperCase();
            el.style.opacity = '0';
            el.style.transform = 'rotateX(90deg)';
            el.style.transition = 'all 0.25s ease';
            upperContainer.appendChild(el);
            requestAnimationFrame(() => {
              el.style.opacity = '1';
              el.style.transform = 'rotateX(0)';
            });
          }
        }, i * 50);
      });

    } else if (method === 'split') {
      const parts = str.split(', ');
      const partsHtml = parts.map(p =>
        `<div class="str-split-piece">${p.split('').map(c=>`<div class="str-char" style="width:24px;height:32px;font-size:12px">${escHTML(c)}</div>`).join('')}</div>`
      ).join('<span style="color:#484F58;padding:0 4px">|</span>');
      demoEl.innerHTML += `<div class="demo-info" style="background:transparent;border:none;padding:0">${partsHtml}</div>
        <div class="demo-info">Split by ", " → <strong style="color:#00D4FF">${parts.length}</strong> pieces</div>`;

    } else if (method === 'replace') {
      const replaced = str.replace('Hello', 'Hi');
      const target = 'Hello';
      const idx = str.indexOf(target);
      // highlight original
      str.split('').forEach((c, i) => {
        const box = document.querySelector(`#str-display .str-char:nth-child(${i+1})`);
        if (box) {
          if (i >= idx && i < idx + target.length) {
            strAnimTimer = setTimeout(() => {
              box.classList.add('str-char--highlight');
              strAnimTimer = setTimeout(() => box.classList.add('str-char--replaced'), 400);
            }, i * 40);
          }
        }
      });
      demoEl.innerHTML += `
        <div class="demo-row"><span class="demo-row-label">Result:</span><span style="font-family:var(--font-mono);color:#39FF14;font-size:15px">"${escHTML(replaced)}"</span></div>
        <div class="demo-info demo-info--ok">✓ "Hello" → "Hi"</div>`;

    } else if (method === 'includes') {
      const searchInput = document.getElementById('str-search');
      const term = (searchInput ? searchInput.value : 'Java').trim();
      const found = str.includes(term);
      const idx   = str.indexOf(term);
      let delay = 0;
      str.split('').forEach((c, i) => {
        const box = document.querySelector(`#str-display .str-char:nth-child(${i+1})`);
        if (!box) return;
        strAnimTimer = setTimeout(() => {
          box.classList.add('str-char--highlight');
          if (found && i >= idx && i < idx + term.length) {
            strAnimTimer = setTimeout(() => box.classList.add('str-char--found'), 80);
          } else {
            strAnimTimer = setTimeout(() => box.classList.remove('str-char--highlight'), 160);
          }
        }, delay);
        delay += 30;
      });
      strAnimTimer = setTimeout(() => {
        demoEl.innerHTML += `
          <div class="demo-info ${found ? 'demo-info--ok' : 'demo-info--warn'}">
            ${found ? `✅ Found "${escHTML(term)}" at index ${idx}!` : `❌ "${escHTML(term)}" not found in string.`}
          </div>`;
      }, delay + 100);

    } else if (method === 'str-length') {
      demoEl.innerHTML = `<div class="demo-label">"${escHTML(str)}".<span>length</span></div>
        <div class="demo-row"><div class="str-display" id="strlen-disp">${str.split('').map(c => `<div class="str-char">${c === ' ' ? '&nbsp;' : escHTML(c)}</div>`).join('')}</div></div>
        <div class="demo-info" id="strlen-result"></div>`;
      const chars = document.querySelectorAll('#strlen-disp .str-char');
      chars.forEach((c, i) => setTimeout(() => { c.style.boxShadow = '0 0 8px rgba(255,184,108,0.6)'; c.style.borderColor = '#FFB86C'; }, i * 60));
      setTimeout(() => {
        const res = document.getElementById('strlen-result');
        if (res) res.innerHTML = `<div class="demo-info demo-info--ok"><strong>${str.length}</strong> — counts every character including spaces<br><small style="color:#484F58">Spaces count! length is a PROPERTY</small></div>`;
      }, str.length * 60 + 200);

    } else if (method === 'trim') {
      const trimmed = str.trim();
      demoEl.innerHTML = `<div class="demo-label">"${escHTML(str)}".<span>trim</span>()</div>
        <div class="demo-row"><div class="str-display" id="trim-disp">${str.split('').map((c, i) => {
          const isEdgeSpace = (str[i] === ' ') && (str.slice(0,i).trim() === '' || str.slice(i+1).trim() === '');
          return `<div class="str-char ${isEdgeSpace ? 'str-char--highlight' : ''}">${c === ' ' ? '&middot;' : escHTML(c)}</div>`;
        }).join('')}</div></div>
        <div class="demo-info" id="trim-result"></div>`;
      setTimeout(() => {
        const highlighted = document.querySelectorAll('#trim-disp .str-char--highlight');
        highlighted.forEach(el => { el.style.opacity = '0'; el.style.transition = 'opacity 0.3s ease'; });
        const res = document.getElementById('trim-result');
        if (res) res.innerHTML = `<div class="demo-info demo-info--ok">Result: <strong>"${escHTML(trimmed)}"</strong><br><small style="color:#484F58">Removes only leading/trailing whitespace, not spaces in the middle</small></div>`;
      }, 800);

    } else if (method === 'indexof') {
      const searchEl = document.getElementById('str-search');
      const searchTerm = (searchEl && searchEl.value.trim()) ? searchEl.value.trim() : 'Java';
      const idx = str.indexOf(searchTerm);
      demoEl.innerHTML = `<div class="demo-label">"${escHTML(str)}".<span>indexOf</span>("${escHTML(searchTerm)}")</div>
        <div class="demo-row"><div class="str-display" id="idxof-disp">${str.split('').map(c => `<div class="str-char">${c === ' ' ? '&nbsp;' : escHTML(c)}</div>`).join('')}</div></div>
        <div class="demo-info" id="idxof-result"></div>`;
      const chars = document.querySelectorAll('#idxof-disp .str-char');
      chars.forEach((c, i) => {
        setTimeout(() => {
          c.style.boxShadow = '0 0 8px rgba(0,212,255,0.5)';
          c.style.borderColor = '#00D4FF';
          setTimeout(() => { c.style.boxShadow=''; c.style.borderColor=''; }, 100);
          if (idx !== -1 && i >= idx && i < idx + searchTerm.length) {
            setTimeout(() => { c.style.color = '#FFB86C'; c.style.borderColor = '#FFB86C'; c.style.boxShadow = '0 0 10px rgba(255,184,108,0.6)'; }, 100);
          }
        }, i * 80);
      });
      setTimeout(() => {
        const res = document.getElementById('idxof-result');
        if (res) {
          res.innerHTML = idx !== -1
            ? `<div class="demo-info demo-info--ok">Found at index <strong>${idx}</strong></div>`
            : `<div class="demo-info demo-info--warn">Returns <strong>-1</strong> (not found)</div>`;
        }
      }, str.length * 80 + 200);
    }
  }

  function initStringMethods() {
    const strInput   = document.getElementById('str-input');
    const searchInp  = document.getElementById('str-search');
    const methodBtns = document.querySelectorAll('#panel-string .method-btn');
    if (!strInput) return;
    let activeMethod = 'upper';

    function update() {
      const str = strInput.value || '';
      renderStrDisplay(str);
      runStrMethod(activeMethod, str);
    }

    methodBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        methodBtns.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeMethod = btn.dataset.method;
        update();
      });
    });

    strInput.addEventListener('input', update);
    if (searchInp) searchInp.addEventListener('input', update);
    update();
  }


  /* ──────────────────────────────────────────
     13e. TABS
     ────────────────────────────────────────── */

  function initMethodsTabs() {
    const tabs = document.querySelectorAll('.methods-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected','false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected','true');

        const target = tab.dataset.tab;
        document.querySelectorAll('.methods-panel').forEach(p => {
          p.classList.remove('is-active');
          p.hidden = true;
        });
        const panel = document.getElementById(`panel-${target}`);
        if (panel) { panel.classList.add('is-active'); panel.hidden = false; }

        // Trigger respective init on first show
        if (target === 'array')  { const el = document.getElementById('arr-input');  if (el) el.dispatchEvent(new Event('input')); }
        if (target === 'string') { const el = document.getElementById('str-input');  if (el) el.dispatchEvent(new Event('input')); }
      });
    });
  }


  /* ──────────────────────────────────────────
     13f. GSAP SCROLL ANIMATIONS
     ────────────────────────────────────────── */

  function initOperatorsAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.from('#operators-header', {
      y:30, opacity:0, duration:0.8, ease:'power2.out',
      scrollTrigger:{ trigger:'#operators-header', start:'top 85%' }
    });
    gsap.from('#arith-section', {
      y:40, opacity:0, duration:0.7, ease:'power2.out',
      scrollTrigger:{ trigger:'#arith-section', start:'top 82%' }
    });
    gsap.from('#bitwise-section', {
      y:40, opacity:0, duration:0.7, ease:'power2.out',
      scrollTrigger:{ trigger:'#bitwise-section', start:'top 82%' }
    });
    gsap.from('#methods-section', {
      y:40, opacity:0, duration:0.7, ease:'power2.out',
      scrollTrigger:{ trigger:'#methods-section', start:'top 82%' }
    });
  }


  /* ──────────────────────────────────────────
     Boot operators
     ────────────────────────────────────────── */
  initArithVisualizer();
  initBitwiseLab();
  initArrayMethods();
  initStringMethods();
  initMethodsTabs();
  initOperatorsAnimations();


  /* ══════════════════════════════════════════════════════════════
     14. GLOBAL — SCROLL PROGRESS + BACK TO TOP
     ══════════════════════════════════════════════════════════════ */

  (function initScrollGlobals() {
    const progressBar = document.getElementById('scroll-progress');
    const backBtn     = document.getElementById('back-to-top');

    function onScroll() {
      const scrollTop = window.scrollY;
      const docH      = document.documentElement.scrollHeight - window.innerHeight;
      const pct       = docH > 0 ? (scrollTop / docH) * 100 : 0;

      if (progressBar) {
        progressBar.style.width = pct + '%';
        progressBar.setAttribute('aria-valuenow', Math.round(pct));
      }
      if (backBtn) {
        if (scrollTop > 400) backBtn.classList.add('is-visible');
        else                  backBtn.classList.remove('is-visible');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });

    if (backBtn) {
      backBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Smooth scroll hero buttons
    ['btn-start', 'btn-lab'].forEach(id => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener('click', e => {
        const href = btn.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  })();


  /* ══════════════════════════════════════════════════════════════
     15. THE LAB — CODE EXECUTION ENGINE
     ══════════════════════════════════════════════════════════════ */

  /* ── Code Examples ─────────────────────────────────────────── */
  const LAB_EXAMPLES = {
    hello: `console.log("Hello, World!");
let x = 10;
let y = 20;
console.log(x + y);`,

    coerce: `console.log(1 + "2");
console.log("5" - 3);
console.log(true + 1);
console.log(null + 1);
console.log("" == false);`,

    objects: `let person = { name: "Alice", age: 25 };
let copy = person;
copy.name = "Bob";
console.log(person.name);
console.log("Same object:", person === copy);`,

    closures: `function counter() {
  let count = 0;
  return function() {
    count++;
    console.log("Count:", count);
  };
}
let increment = counter();
increment();
increment();
increment();`,

    hoisting: `console.log(x);
var x = 5;
console.log(x);
greet();
function greet() {
  console.log("Hoisted function works!");
}`,

    bitwise: `let a = 5;
let b = 3;
console.log("AND:", a & b);
console.log("OR:", a | b);
console.log("XOR:", a ^ b);
console.log("Is even:", (a & 1) === 0);
console.log("Double:", a << 1);`
  };

  /* ── Helpers ────────────────────────────────────────────────── */

  function labParseVariables(code) {
    const vars = [];
    const re = /(?:let|const|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*([^;]+);?/gm;
    let m;
    while ((m = re.exec(code)) !== null) {
      vars.push({ name: m[1].trim(), rawVal: m[2].trim() });
    }
    return vars;
  }

  function labParseFunctions(code) {
    const fns = [];
    const re = /function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/gm;
    let m;
    while ((m = re.exec(code)) !== null) fns.push(m[1]);
    return fns;
  }

  function labDetectCalls(code, fnNames) {
    const calls = [];
    fnNames.forEach(fn => {
      const re = new RegExp(`\\b${fn}\\s*\\(`, 'g');
      if (re.test(code)) calls.push(fn);
    });
    return calls;
  }

  function labColorValue(val) {
    if (typeof val === 'string') return { color: '#50FA7B', display: `"${val}"`, cls: 'string' };
    if (typeof val === 'number') return { color: '#FFB86C', display: String(val), cls: 'number' };
    if (typeof val === 'boolean') return { color: '#00D4FF', display: String(val), cls: 'boolean' };
    if (val === null) return { color: '#8B949E', display: 'null', cls: 'null' };
    if (val === undefined) return { color: '#8B949E', display: 'undefined', cls: 'null' };
    if (typeof val === 'object') return { color: '#FF6B6B', display: '📍 ref', cls: 'object' };
    return { color: '#E6EDF3', display: String(val), cls: 'default' };
  }

  function labFormatOutput(args) {
    return args.map(a => {
      if (a === null) return { text: 'null', cls: 'null' };
      if (a === undefined) return { text: 'undefined', cls: 'null' };
      if (typeof a === 'string') return { text: `"${a}"`, cls: 'string' };
      if (typeof a === 'number') return { text: String(a), cls: 'number' };
      if (typeof a === 'boolean') return { text: String(a), cls: 'boolean' };
      if (typeof a === 'object') {
        try { return { text: JSON.stringify(a), cls: 'object' }; } catch(e) { return { text: '[Object]', cls: 'object' }; }
      }
      return { text: String(a), cls: 'default' };
    }).map(o => o.text).join(' ');
  }

  function labGetOutputClass(args) {
    if (!args.length) return 'default';
    const first = args[0];
    if (typeof first === 'string') return 'string';
    if (typeof first === 'number') return 'number';
    if (typeof first === 'boolean') return 'boolean';
    if (first === null || first === undefined) return 'null';
    if (typeof first === 'object') return 'object';
    return 'default';
  }

  /* ── UI helpers ─────────────────────────────────────────────── */

  function labSetPill(id, text, variant) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.className = `live-pill live-pill--${variant}`;
  }

  function labClearAll() {
    const csBody  = document.getElementById('callstack-body');
    const memS    = document.getElementById('mem-stack-side');
    const memH    = document.getElementById('mem-heap-side');
    const conBody = document.getElementById('console-body');
    if (csBody)  { csBody.innerHTML = '<div class="stack-frame stack-frame--global">(anonymous) — Global Execution Context</div>'; }
    if (memS)    memS.innerHTML = '';
    if (memH)    memH.innerHTML = '';
    if (conBody) conBody.innerHTML = '';
  }

  function labPushFrame(name) {
    const csBody = document.getElementById('callstack-body');
    if (!csBody) return null;
    const frame = document.createElement('div');
    frame.className = 'stack-frame';
    frame.textContent = `${name}()`;
    csBody.insertBefore(frame, csBody.firstChild);
    return frame;
  }

  function labPopFrame(frame) {
    if (!frame) return;
    frame.classList.add('is-popping');
    setTimeout(() => frame.remove(), 260);
  }

  function labAddMemVar(name, value, delay) {
    const stackSide = document.getElementById('mem-stack-side');
    const heapSide  = document.getElementById('mem-heap-side');
    if (!stackSide) return;

    const isRef = value !== null && typeof value === 'object';

    if (!isRef) {
      /* Primitive — goes on Stack */
      const cv  = labColorValue(value);
      const row = document.createElement('div');
      row.className = 'mem-var-row';
      row.style.animationDelay = `${delay}s`;
      row.innerHTML = `<span class="mem-var-name">${escHTML(name)}</span>`
                    + `<span class="mem-var-arrow">&rarr;</span>`
                    + `<span class="mem-var-value" style="color:${cv.color}">${escHTML(cv.display)}</span>`;
      stackSide.appendChild(row);
    } else {
      /* Reference type — pointer on Stack, data on Heap */

      // Assign deterministic hex address based on how many heap blocks already exist
      const existingBlocks = (heapSide || stackSide).querySelectorAll('.mem-heap-block').length;
      const hexAddr = '0x' + String(existingBlocks + 1).padStart(3, '0');

      // Check if this exact heap content is already shown (reference sharing)
      let content = '';
      try { content = JSON.stringify(value).slice(0, 40) + (JSON.stringify(value).length > 40 ? '\u2026' : ''); }
      catch(e) { content = '[Object]'; }

      let sharedAddr = null;
      if (heapSide) {
        heapSide.querySelectorAll('.mem-heap-block').forEach(block => {
          if (block.dataset.content === content) sharedAddr = block.dataset.addr;
        });
      }

      const addr = sharedAddr || hexAddr;

      // Stack row — pointer
      const row = document.createElement('div');
      row.className = 'mem-var-row';
      row.style.animationDelay = `${delay}s`;
      row.innerHTML = `<span class="mem-var-name">${escHTML(name)}</span>`
                    + `<span class="mem-var-arrow">&rarr;</span>`
                    + `<span class="mem-var-value" style="color:#FF6B6B">${addr}</span>`;
      stackSide.appendChild(row);

      // Heap block — only if NOT sharing an existing one
      if (!sharedAddr && heapSide) {
        const block = document.createElement('div');
        block.className = 'mem-heap-block';
        block.dataset.addr    = addr;
        block.dataset.content = content;
        block.style.animationDelay = `${delay}s`;
        block.innerHTML = `<div class="mem-heap-label">[${addr}]</div>`
                        + `<div class="mem-heap-content">${escHTML(content)}</div>`;
        heapSide.appendChild(block);
      } else if (sharedAddr) {
        // Add a shared-reference note below the stack row
        const note = document.createElement('div');
        note.style.cssText = 'font-size:10px;color:#484F58;padding:0 7px 4px;font-style:italic;';
        note.textContent = '\u2514 Same object in memory';
        stackSide.appendChild(note);
      }
    }
  }

  function labAddConsoleLine(text, cls, delay) {
    const body = document.getElementById('console-body');
    if (!body) return;
    const line = document.createElement('div');
    line.className = 'console-line';
    line.style.animationDelay = `${delay}s`;
    line.innerHTML = `<span class="console-prompt">></span><span class="console-text console-text--${cls}">${text}</span>`;
    body.appendChild(line);
    setTimeout(() => body.scrollTop = body.scrollHeight, delay * 1000 + 50);
  }

  /* ── Main run function ──────────────────────────────────────── */

  function labRunCode(code) {
    const runBtn   = document.getElementById('run-btn');
    const errorEl  = document.getElementById('run-error');
    const errMsgEl = document.getElementById('run-error-msg');

    if (runBtn) { runBtn.classList.add('is-running'); runBtn.textContent = '⏳ Running…'; runBtn.disabled = true; }
    if (errorEl) errorEl.style.display = 'none';

    labSetPill('console-pill', 'RUNNING…', 'yellow');
    labClearAll();

    // Capture outputs
    const outputs = [];
    const origLog   = console.log;
    const origWarn  = console.warn;
    const origError = console.error;

    console.log   = (...args) => { origLog(...args);   outputs.push({ type:'log',  args }); };
    console.warn  = (...args) => { origWarn(...args);  outputs.push({ type:'warn', args }); };
    console.error = (...args) => { origError(...args); outputs.push({ type:'error',args }); };

    // Parse variables before execution
    const declaredVars = labParseVariables(code);
    const declaredFns  = labParseFunctions(code);
    const calledFns    = labDetectCalls(code, declaredFns);

    // Execute
    let executionCtx = {};
    let hasError = false;
    let errorMsg = '';

    try {
      const fn = new Function(code);
      fn();
    } catch(e) {
      hasError = true;
      errorMsg = e.message || String(e);
      outputs.push({ type:'error', args: [`❌ ${errorMsg}`] });
    } finally {
      console.log   = origLog;
      console.warn  = origWarn;
      console.error = origError;
    }

    // Try to evaluate variable values after execution
    if (!hasError) {
      try {
        const evalCtx = new Function(`
          ${code}
          const __vars__ = {};
          ${declaredVars.map(v => `try { __vars__["${v.name}"] = ${v.name}; } catch(e) {}`).join('\n')}
          return __vars__;
        `);
        executionCtx = evalCtx();
      } catch(e) { /* silent */ }
    }

    /* ── Animate results ────────────────────────────────────────── */

    // 1. Call stack: push named functions, then pop with delay
    let csDelay = 0.1;
    const frames = [];
    calledFns.forEach(fn => {
      setTimeout(() => { frames.push({ name: fn, el: labPushFrame(fn) }); }, csDelay * 1000);
      csDelay += 0.25;
    });
    // Pop all frames after console output
    const totalOutputDelay = outputs.length * 0.3 + csDelay;
    setTimeout(() => {
      frames.forEach((f, i) => setTimeout(() => labPopFrame(f.el), i * 200));
    }, totalOutputDelay * 1000 + 200);

    // 2. Memory: show variables with stagger
    const allVarNames = declaredVars.map(v => v.name);
    let memDelay = 0.15;
    allVarNames.forEach(name => {
      const val = executionCtx[name];
      if (val !== undefined || name in executionCtx) {
        setTimeout(() => labAddMemVar(name, executionCtx[name] !== undefined ? executionCtx[name] : '?', 0), memDelay * 1000);
        memDelay += 0.15;
      }
    });

    // 3. Console output with stagger
    let conDelay = 0.2;
    outputs.forEach((out, i) => {
      const delay = conDelay;
      conDelay += 0.3;
      setTimeout(() => {
        const text = labFormatOutput(out.args);
        const cls  = out.type === 'warn' ? 'warn' : out.type === 'error' ? 'error' : labGetOutputClass(out.args);
        labAddConsoleLine(text, cls, 0);
      }, delay * 1000);
    });

    // 4. Finalise
    const doneDelay = Math.max(totalOutputDelay, memDelay, conDelay) + 0.4;
    setTimeout(() => {
      if (runBtn) { runBtn.classList.remove('is-running'); runBtn.textContent = '▶ Run Code'; runBtn.disabled = false; }
      if (hasError) {
        labSetPill('console-pill', '❌ Error', 'red');
        if (errorEl)  errorEl.style.display = 'flex';
        if (errMsgEl) errMsgEl.textContent = errorMsg;
        labAddConsoleLine(`❌ ${errorMsg}`, 'error', 0);
      } else {
        labSetPill('console-pill', '✅ Done', 'green');
        if (!outputs.length) {
          const body = document.getElementById('console-body');
          if (body) body.innerHTML = '<div class="console-empty">No output. Add console.log() to see results.</div>';
        }
      }
    }, doneDelay * 1000);
  }

  /* ── Editor helpers ─────────────────────────────────────────── */

  function labUpdateGutter(textarea) {
    const gutter = document.getElementById('editor-gutter');
    if (!gutter) return;
    const lines = textarea.value.split('\n').length;
    gutter.textContent = Array.from({length: lines}, (_,i) => i+1).join('\n');
  }

  /* ── Init Lab ───────────────────────────────────────────────── */

  function initLab() {
    const textarea = document.getElementById('editor-textarea');
    const runBtn   = document.getElementById('run-btn');
    const clearBtn = document.getElementById('console-clear');
    if (!textarea) return;

    // Tab key → 2 spaces
    textarea.addEventListener('keydown', e => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = textarea.selectionStart;
        const end   = textarea.selectionEnd;
        textarea.value = textarea.value.slice(0, start) + '  ' + textarea.value.slice(end);
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      }
      labUpdateGutter(textarea);
    });

    textarea.addEventListener('input', () => labUpdateGutter(textarea));
    labUpdateGutter(textarea);

    // FIX 8: Sync line number gutter scroll with textarea scroll
    const gutter = document.getElementById('editor-gutter');
    if (gutter) {
      textarea.addEventListener('scroll', () => {
        gutter.scrollTop = textarea.scrollTop;
      }, { passive: true });
    }

    // Run button
    if (runBtn) {
      runBtn.addEventListener('click', () => labRunCode(textarea.value));
    }

    // Keyboard shortcut: Ctrl/Cmd + Enter
    textarea.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        labRunCode(textarea.value);
      }
    });

    // Clear console
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        const body = document.getElementById('console-body');
        if (body) body.innerHTML = '';
        labSetPill('console-pill', 'READY', 'green');
      });
    }

    // Example presets
    document.querySelectorAll('.example-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = LAB_EXAMPLES[btn.dataset.example];
        if (!code) return;
        document.querySelectorAll('.example-btn').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        textarea.value = code;
        labUpdateGutter(textarea);
        labClearAll();
        labSetPill('console-pill', 'READY', 'green');
        const errorEl = document.getElementById('run-error');
        if (errorEl) errorEl.style.display = 'none';
      });
    });

    // GSAP scroll animation for lab header
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.from('#lab-header', {
        y:30, opacity:0, duration:0.8, ease:'power2.out',
        scrollTrigger:{ trigger:'#lab-header', start:'top 85%' }
      });
      gsap.from('.lab-grid', {
        y:40, opacity:0, duration:0.7, ease:'power2.out',
        scrollTrigger:{ trigger:'.lab-grid', start:'top 82%' }
      });
      gsap.from('.tips-box', {
        y:30, opacity:0, duration:0.6, ease:'power2.out',
        scrollTrigger:{ trigger:'.tips-box', start:'top 88%' }
      });
    }
  }

  initLab();


  /* ══════════════════════════════════════════════════════════════
     16. TIPS ROTATOR
     ══════════════════════════════════════════════════════════════ */

  (function initTips() {
    const TIPS = [
      'Every JavaScript program starts with a Global Execution Context on the Call Stack',
      'JavaScript is single-threaded — it can only do one thing at a time',
      'The Call Stack has a size limit. Too many nested calls = Stack Overflow!',
      'var declarations are hoisted to the top of their scope before code runs',
      'Closures keep a function\'s outer variables alive even after the outer function returns',
      'null was a mistake — typeof null === "object" is a bug that can never be fixed'
    ];

    const textEl  = document.getElementById('tips-text');
    const dotsEl  = document.getElementById('tips-dots');
    if (!textEl || !dotsEl) return;

    let current = 0;

    // FIX 10: Show first tip immediately on page load
    textEl.textContent = TIPS[0];

    // Build dots
    TIPS.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = `tips-dot${i === 0 ? ' is-active' : ''}`;
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Tip ${i+1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(dot);
    });

    function goTo(idx) {
      current = idx;
      textEl.classList.add('is-fading');
      setTimeout(() => {
        textEl.textContent = TIPS[current];
        textEl.classList.remove('is-fading');
        document.querySelectorAll('.tips-dot').forEach((d,i) => {
          d.classList.toggle('is-active', i === current);
        });
      }, 400);
    }

    // Auto rotate
    setInterval(() => goTo((current + 1) % TIPS.length), 4000);
  })();


  /* ══════════════════════════════════════════════════════════════
     17. TIMELINE CARD FLIP
     ══════════════════════════════════════════════════════════════ */

  (function initTimelineFlip() {
    document.querySelectorAll('.card-flip-container').forEach(container => {
      function flip() {
        container.classList.toggle('is-flipped');
      }
      container.addEventListener('click', flip);
      container.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
      });
    });
  })();


  /* ══════════════════════════════════════════════════════════════
     18. CHAPTER PROGRESS PILL
     ══════════════════════════════════════════════════════════════ */

  (function initChapterProgress() {
    const pill = document.getElementById('chapter-progress');
    if (!pill) return;

    const CHAPTERS = [
      { id: 'history',   label: 'Chapter 1 of 4' },
      { id: 'engine',    label: 'Chapter 2 of 4' },
      { id: 'datatypes', label: 'Chapter 3 of 4' },
      { id: 'operators', label: 'Chapter 4 of 4' },
    ];
    const HIDE_ON = ['hero', 'lab'];

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const sectionId = entry.target.id;

        if (HIDE_ON.includes(sectionId)) {
          pill.classList.remove('is-visible');
          return;
        }
        const ch = CHAPTERS.find(c => c.id === sectionId);
        if (ch) {
          pill.textContent = ch.label;
          pill.classList.add('is-visible');
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });

    ['hero','history','engine','datatypes','operators','lab'].forEach(id => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
  })();


  /* ══════════════════════════════════════════════════════════════
     19. COPY CODE BUTTON
     ══════════════════════════════════════════════════════════════ */

  (function initCopyButton() {
    const btn      = document.getElementById('copy-btn');
    const labelEl  = document.getElementById('copy-btn-label');
    const textarea = document.getElementById('editor-textarea');
    if (!btn || !textarea) return;

    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(textarea.value);
        btn.classList.add('is-copied');
        if (labelEl) labelEl.textContent = 'Copied!';
        setTimeout(() => {
          btn.classList.remove('is-copied');
          if (labelEl) labelEl.textContent = 'Copy';
        }, 1500);
      } catch(e) {
        // Fallback for http
        textarea.select();
        document.execCommand('copy');
        if (labelEl) labelEl.textContent = 'Copied!';
        setTimeout(() => { if (labelEl) labelEl.textContent = 'Copy'; }, 1500);
      }
    });
  })();


  /* ══════════════════════════════════════════════════════════════
     20. LAB INTRO DISMISS (with localStorage)
     ══════════════════════════════════════════════════════════════ */

  (function initLabIntro() {
    const intro  = document.getElementById('lab-intro');
    const closeBtn = document.getElementById('lab-intro-close');
    if (!intro) return;

    // Always show on refresh — only dismiss within current session on click
    // Clear any previously stored dismissal so returning users see the panel
    try { localStorage.removeItem('jsxray-lab-intro-dismissed'); } catch(e) {}

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        intro.classList.add('is-dismissed');
      });
    }
  })();


  /* ══════════════════════════════════════════════════════════════
     21. SMOOTH-SCROLL — NEXT CHAPTER BUTTONS + LOGO
     ══════════════════════════════════════════════════════════════ */

  (function initSmoothScrollLinks() {
    const selectors = [
      '#btn-next-engine', '#btn-next-datatypes',
      '#nav-logo', '#btn-start', '#btn-lab'
    ];
    selectors.forEach(sel => {
      const el = document.querySelector(sel);
      if (!el) return;
      el.addEventListener('click', e => {
        const href = el.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  })();


  /* ── Init log ────────────────────────────────────────────── */
  console.log(
    '%c⚡ JSX-Ray loaded successfully',
    'color:#00D4FF;font-family:monospace;font-size:14px;font-weight:bold;'
  );

})();

/* ================================================================
   FIX 4 — Lab Intro Panel dismiss (session-only, no localStorage)
   ================================================================ */
(function () {
  var panel    = document.getElementById('lab-intro');
  var closeBtn = document.getElementById('lab-intro-close');
  if (!panel || !closeBtn) return;

  // Always visible on refresh — dismiss only for this session
  try { localStorage.removeItem('jsx-ray-intro-dismissed'); } catch(e) {}

  closeBtn.addEventListener('click', function () {
    panel.classList.add('is-dismissed');
    setTimeout(function () { panel.style.display = 'none'; }, 450);
  });
})();

/* Global helper so onclick="dismissLabIntro()" works */
function dismissLabIntro() {
  var panel = document.getElementById('lab-intro') || document.getElementById('labIntroPanel');
  if (!panel) return;
  panel.classList.add('is-dismissed');
  setTimeout(function () { panel.style.display = 'none'; }, 450);
}
