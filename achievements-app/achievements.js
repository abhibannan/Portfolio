/* =====================================================================
   Achievements & Certifications — Vanilla JS (Zero React / Zero Build Step)
   Edit ACHIEVEMENTS and CERTS right below — refresh browser to see changes.
   ===================================================================== */
(function () {
  'use strict';

  const section = document.getElementById('achievements');
  if (!section) return;

  // -------------------------------------------------------------------
  // Content config (paths are relative to index.html)
  // -------------------------------------------------------------------
  const SI_PROFILE = '';
  const SI_PROOF = '';
  const LC_PROFILE = 'https://leetcode.com/u/abhilashbannan/';
  const LC_PROOF = '';
  const SI_LOGO = 'https://imagedelivery.net/L-RRwTsGtjw4XmStu9Y7XA/ecec048f-d26f-4a71-78a2-d7d269a78a00/public';
  const LEET_SVG = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" fill="#ffa116" viewBox="0 0 24 24"><path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z"/></svg>'
  );

  // Append new cards here — variant can be 'cream', 'cobalt', or 'charcoal'.
  const ACHIEVEMENTS = [
    {
      id: 'leetcode',
      variant: 'cream',
      name: 'LeetCode',
      logo: LEET_SVG,
      logoLightBg: false,
      fallback: 'LC',
      figureMain: '200',
      figureSup: '+',
      figureStackedTop: '',
      label: 'Problems solved',
      text: 'Regular DSA practice covering arrays, strings, hashing, and dynamic programming.',
      meta: 'Arrays, Strings, Hashing, DP',
      profileUrl: LC_PROFILE,
      proofUrl: LC_PROOF,
      profileConst: 'LC_PROFILE',
      proofConst: 'LC_PROOF',
    },
    {
      id: 'smart-interviews',
      variant: 'cobalt',
      name: 'Smart Interviews',
      logo: SI_LOGO,
      logoLightBg: true,
      fallback: 'SI',
      figureMain: '10',
      figureSup: '',
      figureStackedTop: 'Top',
      label: 'Coding assessment',
      text: 'Placed in the top 10 of the Smart Interviews coding assessment.',
      meta: 'Competitive coding assessment',
      profileUrl: SI_PROFILE,
      proofUrl: SI_PROOF,
      profileConst: 'SI_PROFILE',
      proofConst: 'SI_PROOF',
    },
  ];

  const CERTS = [
    {
      id: 'merit',
      title: 'Certificate of Merit',
      subtitle: '5-Day LLM Bootcamp',
      issuer: 'Geethanjali College of Engineering and Technology',
      image: '',
    },
    {
      id: 'pps',
      title: 'Programming for Problem Solving',
      subtitle: 'NPTEL',
      issuer: 'NPTEL',
      image: '',
    },
    {
      id: 'python',
      title: '100 Days Python Bootcamp',
      subtitle: 'Udemy',
      issuer: 'Udemy',
      image: '',
    },
  ];

  // Torn-paper center seam (shared by both halves, pulp lips, crack, and dust flecks)
  const TEAR_SEAM = [
    [50.6, 0], [49.0, 4], [50.9, 8.5], [48.7, 13.5], [51.3, 18.5], [49.2, 23.5], [50.8, 28.5],
    [48.3, 33.5], [51.5, 38.5], [48.9, 43.5], [51.1, 48.2], [48.5, 52.8], [51.4, 57.5], [49.0, 62],
    [50.9, 66.8], [48.4, 71.5], [51.3, 76.5], [49.4, 81.5], [50.8, 86.5], [48.8, 91.5],
    [51.1, 96], [49.6, 100],
  ];
  const SEAM_POLY_LEFT = `polygon(0% 0%, ${TEAR_SEAM.map(([x, y]) => `${x}% ${y}%`).join(', ')}, 0% 100%)`;
  const SEAM_POLY_RIGHT = `polygon(100% 0%, 100% 100%, ${TEAR_SEAM.slice().reverse().map(([x, y]) => `${x}% ${y}%`).join(', ')})`;
  const SEAM_SVG_PATH = `M ${TEAR_SEAM.map(([x, y]) => `${x},${y}`).join(' L ')}`;

  const PAPER_FLECKS = [
    { x: 49.8, y: 12, fx: -28, fy: 46, r: -140, w: 6, h: 3, d: 0.16 },
    { x: 50.9, y: 20, fx: 34, fy: 58, r: 165, w: 5, h: 3, d: 0.20 },
    { x: 49.2, y: 29, fx: -42, fy: 64, r: -210, w: 4, h: 4, d: 0.23 },
    { x: 51.1, y: 37, fx: 24, fy: 52, r: 120, w: 7, h: 3, d: 0.26 },
    { x: 48.9, y: 44, fx: -54, fy: 78, r: -240, w: 6, h: 3, d: 0.29 },
    { x: 51.2, y: 49, fx: 58, fy: 84, r: 225, w: 5, h: 4, d: 0.31 },
    { x: 48.6, y: 54, fx: -36, fy: 68, r: -180, w: 4, h: 3, d: 0.33 },
    { x: 51.0, y: 60, fx: 44, fy: 72, r: 195, w: 6, h: 2, d: 0.35 },
    { x: 49.1, y: 69, fx: -30, fy: 54, r: -150, w: 5, h: 3, d: 0.38 },
    { x: 50.8, y: 78, fx: 32, fy: 60, r: 135, w: 6, h: 3, d: 0.41 },
    { x: 49.4, y: 85, fx: -26, fy: 42, r: -120, w: 4, h: 3, d: 0.43 },
    { x: 50.9, y: 92, fx: 28, fy: 36, r: 110, w: 5, h: 2, d: 0.46 },
  ];

  const CHEVRON_LEFT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
  const CHEVRON_RIGHT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  const ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

  const pad2 = (v) => String(v).padStart(2, '0');
  const isReduced = () => window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 900px)').matches;
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  function wrapDelta(delta, n) {
    let d = ((delta % n) + n) % n;
    if (d > n / 2) d -= n;
    return d;
  }

  function certArtHTML(c) {
    if (c.image) {
      return `<img src="${esc(c.image)}" alt="${esc(c.title)}" style="object-fit:contain;background:#ffffff" />`;
    }
    const lines = (c.title.match(/.{1,19}(\s|$)/g) || [c.title])
      .map((line, i) => `<text x="150" y="${188 + i * 27}">${esc(line.trim().toUpperCase())}</text>`)
      .join('');
    return (
      `<svg viewBox="0 0 300 300" width="100%" height="100%" style="background:#fafafa" role="img" aria-label="${esc(c.title)}">` +
      `<rect x="14" y="14" width="272" height="272" fill="none" stroke="#e4e4e7" stroke-width="1.5"/>` +
      `<line x1="14" y1="14" x2="286" y2="14" stroke="#2350D8" stroke-width="4"/>` +
      `<g fill="none" stroke="#171717" stroke-width="1.6">` +
      `<circle cx="150" cy="84" r="27"/>` +
      `<circle cx="150" cy="84" r="20" stroke="#2350D8" stroke-dasharray="3 3" stroke-width="1.2"/>` +
      `<path d="M136 108l-7 32 21-10 21 10-7-32" stroke-linejoin="round"/>` +
      `</g>` +
      `<circle cx="150" cy="84" r="4" fill="#EC6A26"/>` +
      `<g fill="#111111" font-family="Oswald, Inter, sans-serif" font-size="22" font-weight="600" text-anchor="middle" letter-spacing="0.5">${lines}</g>` +
      `<line x1="118" y1="242" x2="182" y2="242" stroke="#EC6A26" stroke-width="2"/>` +
      `<text x="150" y="263" text-anchor="middle" fill="#71717a" font-size="11.5" font-family="IBM Plex Mono, monospace">${esc(c.subtitle)}</text>` +
      `</svg>`
    );
  }

  // -------------------------------------------------------------------
  // Mount base DOM structure
  // -------------------------------------------------------------------
  const host = document.createElement('div');
  host.style.width = '100%';
  host.innerHTML = `
    <div class="av-bg" aria-hidden="true"></div>
    <div class="av-grain" aria-hidden="true"></div>
    <div class="av-rip-host"></div>

    <div class="av-wrap">
      <div class="av-head">
        <h2 class="av-title" aria-label="Achievements & Certifications">
          <span class="av-title-lead" aria-hidden="true">A</span><span class="av-title-mask" aria-hidden="true"><span class="av-title-tail">chievements &amp; Certifications</span></span>
        </h2>
      </div>

      <div class="av-frame">
        <div class="av-tray">
          <div class="av-layout">
            <div class="av-drum">
              <div class="av-drum-head">
                <span class="av-drum-label">Highlights</span>
                <span class="av-drum-count" aria-live="polite">01 / ${pad2(ACHIEVEMENTS.length)}</span>
              </div>

              <div class="av-drum-viewport" role="region" aria-roledescription="carousel" aria-label="Achievements cylindrical drum">
                <svg class="av-drum-rim" viewBox="0 0 640 72" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M 14,18 Q 320,68 626,18" fill="none" stroke="rgba(241,238,229,0.18)" stroke-width="1"/>
                  <path d="M 60,12 Q 320,56 580,12" fill="none" stroke="rgba(241,238,229,0.08)" stroke-width="1" stroke-dasharray="3 7"/>
                </svg>
                <div class="av-drum-stage"></div>
              </div>

              <div class="av-drum-foot">
                <button type="button" class="av-drum-btn av-drum-prev" aria-label="Previous achievement">&larr;</button>
                <div class="av-drum-dial" role="tablist" aria-label="Select achievement"></div>
                <button type="button" class="av-drum-btn av-drum-next" aria-label="Next achievement">&rarr;</button>
              </div>
              <p class="av-drum-hint">Click on the cards</p>
            </div>

            <div class="av-divider" aria-hidden="true"></div>

            <article class="av-deck">
              <div class="av-deck-head">
                <span class="av-deck-title">Certificates</span>
                <span class="av-deck-count">${pad2(CERTS.length)}</span>
              </div>
              <div class="av-deck-stage"></div>
              <div class="av-deck-foot">
                <span class="av-deck-hint">Drag or select a certificate</span>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>

    <dialog class="av-dlg" aria-label="Proof preview">
      <form method="dialog" class="av-bar">
        <span class="av-dlg-title"></span>
        <button type="submit" aria-label="Close">&times;</button>
      </form>
      <div class="av-dlg-content"></div>
    </dialog>
  `;
  section.appendChild(host);

  // -------------------------------------------------------------------
  // Proof / Certificate <dialog> modal
  // -------------------------------------------------------------------
  const dlg = host.querySelector('.av-dlg');
  const dlgTitle = host.querySelector('.av-dlg-title');
  const dlgContent = host.querySelector('.av-dlg-content');

  function showModal(title, subtitle, note, image) {
    if (!dlg) return;
    dlg.setAttribute('aria-label', title);
    dlgTitle.textContent = subtitle;
    if (image) {
      dlgContent.innerHTML = `<img src="${esc(image)}" alt="${esc(title)}" />`;
    } else {
      dlgContent.innerHTML =
        `<div class="av-paper">` +
        `<svg viewBox="0 0 80 80" width="54" height="54" aria-hidden="true" class="av-paper-seal">` +
        `<circle cx="40" cy="34" r="20" fill="none" stroke="#111111" stroke-width="1.8"/>` +
        `<circle cx="40" cy="34" r="14" fill="none" stroke="#2350D8" stroke-width="1.2" stroke-dasharray="3 3"/>` +
        `<circle cx="40" cy="34" r="3.5" fill="#EC6A26"/>` +
        `<path d="M29 51l-5 21 16-8 16 8-5-21" fill="none" stroke="#111111" stroke-width="1.8" stroke-linejoin="round"/>` +
        `</svg>` +
        `<h3>${esc(title)}</h3>` +
        `<p class="av-paper-sub">${esc(subtitle)}</p>` +
        `<p class="av-paper-issuer">${esc(note)}</p>` +
        `</div>`;
    }
    dlg.showModal();
  }

  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dlg.open) dlg.close();
  });

  // -------------------------------------------------------------------
  // 1. Matte grey torn-paper center-rip reveal (click or 3s auto)
  // -------------------------------------------------------------------
  const ripHost = host.querySelector('.av-rip-host');
  let autoTimer = null;
  let doneTimer = null;
  let ripPhase = isReduced() ? 'done' : 'waiting';
  let ripEl = null;

  function clearRipTimers() {
    if (autoTimer !== null) {
      window.clearTimeout(autoTimer);
      autoTimer = null;
    }
    if (doneTimer !== null) {
      window.clearTimeout(doneTimer);
      doneTimer = null;
    }
  }

  function buildRipEl() {
    const el = document.createElement('div');
    el.className = `av-rip av-rip--${ripPhase}`;
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    el.setAttribute('aria-label', 'Click to tear open Hall of Honors');

    const flecksHTML = PAPER_FLECKS.map((f) =>
      `<span class="av-rip-fleck" style="left:${f.x}%;top:${f.y}%;width:${f.w}px;height:${f.h}px;--fx:${f.fx}px;--fy:${f.fy}px;--fr:${f.r}deg;--fd:${f.d}s"></span>`
    ).join('');

    el.innerHTML =
      `<div class="av-rip-half av-rip-half--left" style="clip-path:${SEAM_POLY_LEFT};-webkit-clip-path:${SEAM_POLY_LEFT}">` +
      `<div class="av-rip-copy"><span class="av-rip-ab">AB</span><span class="av-rip-title">HALL OF HONORS</span></div>` +
      `<svg class="av-rip-edge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">` +
      `<path class="av-rip-pulp" d="${SEAM_SVG_PATH}"/><path class="av-rip-fiber" d="${SEAM_SVG_PATH}"/></svg></div>` +
      `<div class="av-rip-half av-rip-half--right" style="clip-path:${SEAM_POLY_RIGHT};-webkit-clip-path:${SEAM_POLY_RIGHT}">` +
      `<div class="av-rip-copy"><span class="av-rip-ab">AB</span><span class="av-rip-title">HALL OF HONORS</span></div>` +
      `<svg class="av-rip-edge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">` +
      `<path class="av-rip-pulp" d="${SEAM_SVG_PATH}"/><path class="av-rip-fiber" d="${SEAM_SVG_PATH}"/></svg></div>` +
      `<svg class="av-rip-crack" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">` +
      `<path class="av-rip-crack-line" pathLength="1" d="${SEAM_SVG_PATH}"/></svg>` +
      `<div class="av-rip-flecks" aria-hidden="true">${flecksHTML}</div>` +
      `<div class="av-rip-prompt" aria-hidden="true"><span class="av-rip-prompt-text">Click to open</span><span class="av-rip-timer"><span class="av-rip-timer-fill"></span></span></div>`;

    const activate = () => {
      if (ripPhase === 'armed' || ripPhase === 'waiting') triggerRip();
    };
    el.addEventListener('click', activate);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
    return el;
  }

  function mountRip() {
    ripHost.innerHTML = '';
    if (ripPhase === 'done') {
      ripEl = null;
      return;
    }
    ripEl = buildRipEl();
    ripHost.appendChild(ripEl);
  }

  function triggerRip() {
    clearRipTimers();
    section.classList.add('av-on', 'av-ripped');
    ripPhase = 'ripping';
    if (ripEl) {
      ripEl.className = 'av-rip av-rip--ripping';
      ripEl.removeAttribute('role');
      ripEl.tabIndex = -1;
      ripEl.removeAttribute('aria-label');
    }
    doneTimer = window.setTimeout(() => {
      ripPhase = 'done';
      ripHost.innerHTML = '';
      ripEl = null;
    }, 1680);
  }

  function armRip() {
    clearRipTimers();
    section.classList.remove('av-ripped');
    // Force reflow so A -> chievements & Certifications animations cleanly replay
    void section.offsetWidth;
    ripPhase = 'armed';
    mountRip();
    autoTimer = window.setTimeout(triggerRip, 3000);
  }

  if (isReduced()) {
    section.classList.add('av-on', 'av-ripped');
  } else {
    mountRip();
    const startIfWaiting = () => {
      if (ripPhase !== 'waiting') return;
      clearRipTimers();
      ripPhase = 'armed';
      if (ripEl) ripEl.className = 'av-rip av-rip--armed';
      autoTimer = window.setTimeout(triggerRip, 3000);
    };

      if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              section.classList.add('av-on');
              requestAnimationFrame(() => paintSlots());
              startIfWaiting();
              obs.disconnect();
            }
          },
          { threshold: 0.42 }
        );
        obs.observe(section);

        // Continuously pause drifting background mesh whenever #achievements scrolls off-screen
        const bgObs = new IntersectionObserver(
          (entries) => {
            entries.forEach((e) => {
              section.classList.toggle('av-bg-active', e.isIntersecting);
            });
          },
          { rootMargin: '120px 0px 120px 0px', threshold: 0 }
        );
        bgObs.observe(section);
      } else {
        section.classList.add('av-on', 'av-bg-active');
        requestAnimationFrame(() => paintSlots());
        startIfWaiting();
      }

    document.querySelectorAll('.tp-links a[href="#achievements"]').forEach((link) => {
      link.addEventListener('click', () => {
        section.classList.add('av-on');
        armRip();
      });
    });
  }

  // -------------------------------------------------------------------
  // 2. 3D Cylindrical Drum Carousel + Flip Cards
  // -------------------------------------------------------------------
  const n = ACHIEVEMENTS.length;
  const drumRoot = host.querySelector('.av-drum');
  const viewport = host.querySelector('.av-drum-viewport');
  const stage = host.querySelector('.av-drum-stage');
  const countEl = host.querySelector('.av-drum-count');
  const dialEl = host.querySelector('.av-drum-dial');
  const prevBtn = host.querySelector('.av-drum-prev');
  const nextBtn = host.querySelector('.av-drum-next');

  let activeIdx = 0;
  let flippedId = null;
  const rot = { current: 0, target: 0, raf: 0, lastW: 700 };
  const drag = { active: false, pointerId: -1, startX: 0, startRot: 0, lastX: 0, lastT: 0, vel: 0, moved: false };
  const wheelState = { lastT: 0, lastDelta: 0, lastDir: 0, locked: false };
  let suppressClick = false;

  const slotEls = [];
  const flipEls = [];
  const turnEls = [];
  const actionEls = [];
  const tickEls = [];

  ACHIEVEMENTS.forEach((item, i) => {
    const fullFigure = item.figureStackedTop ? `${item.figureStackedTop} ${item.figureMain}` : `${item.figureMain}${item.figureSup}`;
    const slot = document.createElement('div');
    slot.className = 'av-drum-slot';

    const flip = document.createElement('div');
    flip.className = `av-flip av-flip--${item.variant}`;
    flip.setAttribute('role', 'button');

    const logoHTML = item.logo
      ? `<img src="${esc(item.logo)}" alt="${esc(item.name)}" />`
      : `<span class="av-logo-fallback" aria-label="${esc(item.name)}">${esc(item.fallback)}</span>`;

    const primaryAction = item.profileUrl
      ? `<a class="av-action av-action--solid" href="${esc(item.profileUrl)}" target="_blank" rel="noopener noreferrer" tabindex="-1">Go to profile <span aria-hidden="true">&nearr;</span></a>`
      : `<button type="button" class="av-action av-action--solid" data-act="profile" tabindex="-1">Go to profile <span aria-hidden="true">&nearr;</span></button>`;

    flip.innerHTML =
      `<div class="av-flip-inner">` +
      `<div class="av-face av-face--front">` +
      `<div class="av-front-top">` +
      `<span class="av-logo${item.logoLightBg && item.logo ? ' av-logo--plate' : ''}">${logoHTML}</span>` +
      `<span class="av-front-turn" aria-hidden="true">${i === 0 ? 'Turn' : 'Bring forward'}</span>` +
      `</div>` +
      `<div class="av-front-figure" aria-hidden="true">` +
      (item.figureStackedTop ? `<span class="av-fig-kicker">${esc(item.figureStackedTop)}</span>` : '') +
      `<div class="av-fig-row"><span class="av-fig-main">${esc(item.figureMain)}</span>${item.figureSup ? `<span class="av-fig-sup">${esc(item.figureSup)}</span>` : ''}</div>` +
      `</div>` +
      `<div class="av-front-foot">` +
      `<div class="av-front-caption"><span class="av-front-name">${esc(item.name)}</span><span class="av-front-label">${esc(item.label)}</span></div>` +
      `<span class="av-front-arrow" aria-hidden="true">&rarr;</span>` +
      `</div>` +
      `</div>` +
      `<div class="av-face av-face--back">` +
      `<div class="av-back-head"><span class="av-back-name">${esc(item.name)}</span><span class="av-back-fig">${esc(fullFigure)}</span></div>` +
      `<div class="av-back-body"><p class="av-back-text">${esc(item.text)}</p>` +
      `<dl class="av-back-ledger"><div><dt>Focus</dt><dd>${esc(item.meta)}</dd></div><div><dt>Record</dt><dd>${esc(item.label)}</dd></div></dl></div>` +
      `<div class="av-back-actions">${primaryAction}<button type="button" class="av-action av-action--line" data-act="proof" tabindex="-1">View proof</button></div>` +
      `<div class="av-back-foot" aria-hidden="true"><span>Click to flip back</span></div>` +
      `</div></div>`;

    const img = flip.querySelector('.av-logo img');
    if (img) {
      img.addEventListener('error', () => {
        const logoWrap = flip.querySelector('.av-logo');
        logoWrap.classList.remove('av-logo--plate');
        logoWrap.innerHTML = `<span class="av-logo-fallback" aria-label="${esc(item.name)}">${esc(item.fallback)}</span>`;
      });
    }

    const actions = Array.from(flip.querySelectorAll('.av-action'));
    actions.forEach((act) => {
      act.addEventListener('click', (e) => {
        e.stopPropagation();
        if (act.dataset.act === 'profile') {
          showModal(
            item.name,
            'Profile link',
            `Add your ${item.name} profile URL in achievements-app/achievements.js (${item.profileConst}).`,
            ''
          );
        } else if (act.dataset.act === 'proof') {
          showModal(
            `${item.name} — ${fullFigure}`,
            item.label,
            item.proofUrl
              ? `Verified proof for ${item.name}.`
              : `Proof image not added yet. Set ${item.proofConst} in achievements-app/achievements.js.`,
            item.proofUrl
          );
        }
      });
    });

    const activateCard = () => {
      if (i === activeIdx) {
        flippedId = flippedId === item.id ? null : item.id;
        syncDrumUI();
      } else {
        const target = n >= 3 ? Math.round(rot.target) + wrapDelta(i - activeIdx, n) : i;
        goToIndex(target);
      }
    };

    flip.addEventListener('click', activateCard);
    flip.addEventListener('keydown', (e) => {
      if (e.target !== flip) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateCard();
      }
    });

    slot.appendChild(flip);
    stage.appendChild(slot);
    slotEls.push(slot);
    flipEls.push(flip);
    turnEls.push(flip.querySelector('.av-front-turn'));
    actionEls.push(actions);

    const tick = document.createElement('button');
    tick.type = 'button';
    tick.className = 'av-drum-tick';
    tick.setAttribute('role', 'tab');
    tick.setAttribute('aria-label', `${pad2(i + 1)} ${item.name}`);
    tick.innerHTML = `<span>${pad2(i + 1)}</span>`;
    tick.addEventListener('click', () => {
      const target = n >= 3 ? Math.round(rot.target) + wrapDelta(i - activeIdx, n) : i;
      goToIndex(target);
    });
    dialEl.appendChild(tick);
    tickEls.push(tick);
  });

  function syncDrumUI() {
    countEl.textContent = `${pad2(activeIdx + 1)} / ${pad2(n)}`;
    ACHIEVEMENTS.forEach((item, i) => {
      const isActive = i === activeIdx;
      const isFlipped = isActive && flippedId === item.id;
      const fullFigure = item.figureStackedTop ? `${item.figureStackedTop} ${item.figureMain}` : `${item.figureMain}${item.figureSup}`;
      slotEls[i].setAttribute('aria-hidden', isActive ? 'false' : 'true');
      const flip = flipEls[i];
      flip.classList.toggle('is-active', isActive);
      flip.classList.toggle('is-side', !isActive);
      flip.classList.toggle('is-flipped', isFlipped);
      flip.tabIndex = isActive ? 0 : -1;
      if (isActive) {
        flip.setAttribute('aria-pressed', String(isFlipped));
        flip.setAttribute(
          'aria-label',
          `${item.name}: ${fullFigure} ${item.label}. ${isFlipped ? 'Showing details and links. Press Enter to flip back.' : 'Press Enter to flip for details and proof.'}`
        );
      } else {
        flip.removeAttribute('aria-pressed');
        flip.setAttribute('aria-label', `${item.name}: ${fullFigure}. Activate to rotate to front.`);
      }
      turnEls[i].textContent = isActive ? 'Turn' : 'Bring forward';
      actionEls[i].forEach((el) => {
        el.tabIndex = isActive && isFlipped ? 0 : -1;
      });
      tickEls[i].classList.toggle('is-active', isActive);
      tickEls[i].setAttribute('aria-selected', String(isActive));
    });
  }

  function paintSlots() {
    const width = viewport.clientWidth || rot.lastW;
    rot.lastW = width;
    const compact = width < 520;
    const radius = compact ? Math.max(250, width * 0.78) : Math.min(430, Math.max(330, width * 0.56));
    const stepDeg = n <= 2 ? (compact ? 48 : 46) : n <= 5 ? 46 : Math.max(30, 320 / n);
    const cur = rot.current;

    for (let i = 0; i < n; i++) {
      const el = slotEls[i];
      const delta = n >= 3 ? wrapDelta(i - cur, n) : i - cur;
      const absD = Math.abs(delta);
      const deg = delta * stepDeg;
      const rad = (deg * Math.PI) / 180;
      const x = Math.sin(rad) * radius;
      const z = (Math.cos(rad) - 1) * radius;
      const dim = Math.min(1, absD * 0.42);
      const opacity = absD > 2.15 ? 0 : Math.max(0.28, 1 - absD * 0.36);

      el.style.transform = `translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${deg.toFixed(2)}deg)`;
      el.style.opacity = opacity.toFixed(3);
      el.style.filter = absD < 0.04 ? 'none' : `brightness(${(1 - dim * 0.46).toFixed(3)})`;
      el.style.zIndex = String(Math.round(100 - absD * 20));
      el.style.pointerEvents = absD < 1.35 ? 'auto' : 'none';
    }
  }

  function kickDrum() {
    if (rot.raf) return;
    const step = () => {
      if (isReduced()) {
        rot.current = rot.target;
        paintSlots();
        rot.raf = 0;
        return;
      }
      const diff = rot.target - rot.current;
      if (!drag.active && Math.abs(diff) < 0.0012) {
        rot.current = rot.target;
        paintSlots();
        rot.raf = 0;
        return;
      }
      rot.current += diff * (drag.active ? 0.38 : 0.14);
      paintSlots();
      rot.raf = requestAnimationFrame(step);
    };
    rot.raf = requestAnimationFrame(step);
  }

  function goToIndex(rawTarget) {
    if (n <= 1) return;
    const nextTarget = n <= 2 ? ((Math.round(rawTarget) % n) + n) % n : rawTarget;
    activeIdx = ((Math.round(nextTarget) % n) + n) % n;
    rot.target = nextTarget;
    flippedId = null;
    syncDrumUI();
    kickDrum();
  }

  function stepDrum(dir, allowWrap = true) {
    if (n <= 1) return;
    if (n === 2) {
      if (allowWrap) {
        goToIndex(activeIdx === 0 ? 1 : 0);
      } else {
        const clamped = Math.max(0, Math.min(1, activeIdx + dir));
        if (clamped !== activeIdx) goToIndex(clamped);
      }
      return;
    }
    goToIndex(Math.round(rot.target) + dir);
  }

  prevBtn.addEventListener('click', () => stepDrum(-1, true));
  nextBtn.addEventListener('click', () => stepDrum(1, true));
  drumRoot.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepDrum(1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepDrum(-1, true);
    }
  });

  viewport.addEventListener('wheel', (e) => {
    if (n <= 1) return;
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    const isHorizontal = absX > absY && absX > 4;
    const mag = isHorizontal ? absX : absY;
    if (mag < 6) return;

    const dir = (isHorizontal ? e.deltaX : e.deltaY) > 0 ? 1 : -1;
    if (n <= 2) {
      const atEdge = (dir === 1 && activeIdx >= n - 1) || (dir === -1 && activeIdx <= 0);
      if (atEdge) {
        wheelState.lastT = performance.now();
        wheelState.lastDelta = mag;
        return;
      }
    }

    e.preventDefault();
    e.stopPropagation();

    const now = performance.now();
    const gap = now - wheelState.lastT;
    const dirChanged = wheelState.lastDir !== 0 && dir !== wheelState.lastDir;
    const isNewGesture = gap > 180 || dirChanged || (wheelState.locked && mag > wheelState.lastDelta * 1.45 && mag > 26);
    wheelState.lastT = now;
    wheelState.lastDelta = mag;
    wheelState.lastDir = dir;

    if (wheelState.locked && !isNewGesture) return;
    wheelState.locked = true;
    stepDrum(dir, n >= 3);
  }, { passive: false });

  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || n <= 1) return;
    if (e.target.closest && e.target.closest('a, button')) return;
    drag.active = true;
    drag.pointerId = e.pointerId;
    drag.startX = e.clientX;
    drag.startRot = rot.target;
    drag.lastX = e.clientX;
    drag.lastT = performance.now();
    drag.vel = 0;
    drag.moved = false;
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) > 8) {
      drag.moved = true;
      viewport.setPointerCapture(e.pointerId);
    }
    if (!drag.moved) return;

    const now = performance.now();
    const dt = Math.max(8, now - drag.lastT);
    drag.vel = (e.clientX - drag.lastX) / dt;
    drag.lastX = e.clientX;
    drag.lastT = now;

    let raw = drag.startRot - dx / 270;
    if (n <= 2) raw = Math.max(-0.22, Math.min(n - 1 + 0.22, raw));
    rot.target = raw;
    kickDrum();
  });

  function endDrumDrag(e) {
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    drag.active = false;
    if (viewport.hasPointerCapture && viewport.hasPointerCapture(e.pointerId)) {
      viewport.releasePointerCapture(e.pointerId);
    }
    if (drag.moved) {
      suppressClick = true;
      window.setTimeout(() => { suppressClick = false; }, 60);
      const dx = e.clientX - drag.startX;
      const flick = drag.vel < -0.18 ? 0.55 : drag.vel > 0.18 ? -0.55 : Math.abs(dx) > 60 ? (dx < 0 ? 0.52 : -0.52) : 0;
      const snapped = Math.round(drag.startRot + flick);
      goToIndex(n <= 2 ? Math.max(0, Math.min(n - 1, snapped)) : snapped);
    }
  }

  viewport.addEventListener('pointerup', endDrumDrag);
  viewport.addEventListener('pointercancel', endDrumDrag);
  viewport.addEventListener('click', (e) => {
    if (suppressClick) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  let resizeRaf = 0;
  window.addEventListener('resize', () => {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      paintSlots();
    });
  }, { passive: true });
  syncDrumUI();
  paintSlots();

  // -------------------------------------------------------------------
  // 3. Vanilla KokonutUI CardStack (exact physics & details modal)
  // -------------------------------------------------------------------
  const deckStage = host.querySelector('.av-deck-stage');
  const TILTS = [0, -2, 1.5, -1];
  const SLOT_Y = 9;
  const SLOT_SCALE = 0.035;
  const MAX_SLOT = TILTS.length - 1;
  const MAX_DRAG_ROTATION = 18;
  const THROW_VELOCITY = 0.5;
  const THROW_DISTANCE = 0.35;
  const TAP_SLOP = 5;
  const VELOCITY_WINDOW = 90;
  const HOME = { k: 420, c: 30 };
  const FLIGHT = { k: 150, c: 15 };
  const RETURN = { k: 240, c: 26 };
  const TOP_Z = 1000;

  const slotPose = (depth) => {
    const d = Math.min(depth, MAX_SLOT);
    return { x: 0, y: d * SLOT_Y, r: TILTS[d] || 0, s: 1 - d * SLOT_SCALE };
  };
  const lerpPose = (a, b, t) => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    r: a.r + (b.r - a.r) * t,
    s: a.s + (b.s - a.s) * t,
  });
  const poseTransform = (p) =>
    `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) rotate(${p.r.toFixed(3)}deg) scale(${p.s.toFixed(4)})`;

  function makeBody(depth) {
    const pose = slotPose(depth);
    return { x: pose.x, y: pose.y, r: pose.r, s: pose.s, vx: 0, vy: 0, vr: 0, vs: 0, phase: 'rest', out: pose, dx: 1, dy: 0, z: null, apexZ: null };
  }

  function springAxis(value, velocity, target, spring, dt) {
    const accel = -spring.k * (value - target) - spring.c * velocity;
    const v = velocity + accel * dt;
    return [value + v * dt, v];
  }

  function stepBody(body, target, dt) {
    const spring = body.phase === 'out' ? FLIGHT : body.phase === 'return' ? RETURN : HOME;
    const steps = Math.max(1, Math.ceil(dt * 240));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      [body.x, body.vx] = springAxis(body.x, body.vx, target.x, spring, h);
      [body.y, body.vy] = springAxis(body.y, body.vy, target.y, spring, h);
      [body.r, body.vr] = springAxis(body.r, body.vr, target.r, spring, h);
      [body.s, body.vs] = springAxis(body.s, body.vs, target.s, spring, h);
    }
  }

  function isSettled(body, target) {
    return (
      Math.abs(body.x - target.x) < 0.1 &&
      Math.abs(body.y - target.y) < 0.1 &&
      Math.abs(body.r - target.r) < 0.02 &&
      Math.abs(body.s - target.s) < 0.0005 &&
      Math.abs(body.vx) + Math.abs(body.vy) < 2 &&
      Math.abs(body.vr) < 1 &&
      Math.abs(body.vs) < 0.01
    );
  }

  function clearance(w, h, ux, uy) {
    return Math.min(ux === 0 ? Infinity : w / Math.abs(ux), uy === 0 ? Infinity : h / Math.abs(uy)) + 24;
  }

  function releaseVelocity(samples, now) {
    const last = samples[samples.length - 1];
    const first = samples.find((s) => last && last.t - s.t <= VELOCITY_WINDOW);
    if (!first || !last || last.t - first.t < 8 || now - last.t > VELOCITY_WINDOW) return { vx: 0, vy: 0 };
    const dt = last.t - first.t;
    return { vx: (last.x - first.x) / dt, vy: (last.y - first.y) / dt };
  }

  const deckCount = CERTS.length;
  let order = CERTS.map((_, i) => i);
  let openCertId = null;
  let ckDrag = null;
  let ckProgress = 0;
  let ckRaf = 0;
  let ckLast = 0;
  let ckLifts = 0;
  let ckSuppressClick = false;
  let ckFocusTop = false;
  let overlayEl = null;
  let overlayCloseTimer = null;

  const bodies = CERTS.map((_, i) => makeBody(i));
  const cardNodes = [];

  const ckRoot = document.createElement('div');
  ckRoot.className = 'ck-root';
  ckRoot.style.setProperty('--deck-accent', '#2350D8');
  ckRoot.innerHTML =
    `<section class="ck-pile" aria-label="Card deck. Drag a card away or use the arrow keys to cycle."></section>` +
    `<div class="ck-nav">` +
    `<button type="button" class="ck-nav-btn ck-prev" aria-label="Previous card">${CHEVRON_LEFT}</button>` +
    `<p class="ck-counter" aria-live="polite"><span class="ck-counter-cur">01</span> / ${pad2(deckCount)}<span class="ck-sr-only"></span></p>` +
    `<button type="button" class="ck-nav-btn ck-next" aria-label="Next card">${CHEVRON_RIGHT}</button>` +
    `</div>`;
  deckStage.appendChild(ckRoot);

  const pileEl = ckRoot.querySelector('.ck-pile');
  const ckNavEl = ckRoot.querySelector('.ck-nav');
  const ckCounterCur = ckRoot.querySelector('.ck-counter-cur');
  const ckCounterSr = ckRoot.querySelector('.ck-counter .ck-sr-only');

  function writeCard(index, depth) {
    const node = cardNodes[index];
    const body = bodies[index];
    if (!node || !body) return;
    node.style.transform = poseTransform(body);
    node.style.zIndex = String(body.z !== null ? body.z : order.length - depth);
    const state = body.phase === 'drag' ? 'drag' : body.phase === 'rest' ? 'rest' : 'fly';
    if (node.dataset.state !== state) node.dataset.state = state;
  }

  function targetFor(body, depth) {
    if (body.phase === 'out') return body.out;
    const pose = slotPose(depth);
    if (depth > 0 && ckProgress > 0) return lerpPose(pose, slotPose(depth - 1), ckProgress * 0.6);
    return pose;
  }

  function advanceCard(index, depth, dt) {
    const body = bodies[index];
    if (!body) return false;
    if (body.phase === 'drag') {
      writeCard(index, depth);
      return true;
    }
    const reduced = isReduced();
    if (reduced && body.phase === 'out') {
      body.phase = 'rest';
      body.z = null;
    }
    const target = targetFor(body, depth);
    if (reduced) {
      body.x = target.x; body.y = target.y; body.r = target.r; body.s = target.s;
      body.vx = 0; body.vy = 0; body.vr = 0; body.vs = 0;
    } else {
      stepBody(body, target, dt);
    }
    if (body.phase === 'out' && body.vx * body.dx + body.vy * body.dy <= 0) {
      body.phase = 'return';
      body.z = body.apexZ;
    }
    const settled = isSettled(body, target);
    if (settled && body.phase !== 'out') {
      body.phase = 'rest';
      body.z = null;
    }
    writeCard(index, depth);
    return !settled;
  }

  function ckTick(now) {
    const dt = Math.min((now - ckLast) / 1000, 1 / 30);
    ckLast = now;
    let active = false;
    order.forEach((index, depth) => {
      if (advanceCard(index, depth, dt)) active = true;
    });
    ckRaf = active ? requestAnimationFrame(ckTick) : 0;
  }

  function kickDeck() {
    if (ckRaf) return;
    ckLast = performance.now();
    ckRaf = requestAnimationFrame(ckTick);
  }

  function syncDeckUI() {
    const topIndex = order[0] || 0;
    const topCert = CERTS[topIndex];
    ckCounterCur.textContent = pad2(topIndex + 1);
    ckCounterSr.textContent = topCert ? `: ${topCert.title}` : '';

    pileEl.inert = Boolean(openCertId);
    ckNavEl.inert = Boolean(openCertId);

    CERTS.forEach((cert, index) => {
      const depth = order.indexOf(index);
      const isTop = depth === 0;
      const isOpen = openCertId === cert.id;
      const btn = cardNodes[index];
      btn.classList.toggle('is-top', isTop);
      btn.classList.toggle('is-open', isOpen);
      btn.tabIndex = isTop ? 0 : -1;
      btn.inert = !isTop;
      writeCard(index, depth);
    });

    if (ckFocusTop && !openCertId) {
      ckFocusTop = false;
      const topNode = cardNodes[order[0]];
      if (topNode && topNode.focus) topNode.focus({ preventScroll: true });
    }
  }

  function commitOrder(next) {
    order = next;
    syncDeckUI();
    kickDeck();
  }

  function throwTop(vx, vy, fx, fy) {
    const index = order[0];
    if (index === undefined || order.length < 2) return;
    const body = bodies[index];
    const node = cardNodes[index];
    const speed = Math.hypot(vx, vy);
    const rawX = speed > 0.05 ? vx : fx;
    const rawY = speed > 0.05 ? vy : fy;
    const norm = Math.hypot(rawX, rawY) || 1;
    const ux = rawX / norm;
    const uy = rawY / norm;
    const w = node.offsetWidth || 212;
    const h = node.offsetHeight || 265;
    const distance = clearance(w, h, ux, uy) + Math.min(speed * 50, 90);
    const launch = Math.max(speed, 0.9) * 1000;
    body.phase = 'out';
    body.dx = ux;
    body.dy = uy;
    body.out = { x: ux * distance, y: uy * distance, r: Math.max(-40, Math.min(40, body.r + ux * 26)), s: 1 };
    body.vx = ux * launch;
    body.vy = uy * launch;
    body.vr += ux * launch * 0.05;
    body.z = TOP_Z + ckLifts++;
    body.apexZ = null;
    commitOrder([...order.slice(1), index]);
  }

  function bringBack() {
    const index = order[order.length - 1];
    if (index === undefined || order.length < 2) return;
    const body = bodies[index];
    const node = cardNodes[index];
    const ux = -0.97;
    const uy = -0.24;
    const w = node.offsetWidth || 212;
    const h = node.offsetHeight || 265;
    const distance = clearance(w, h, ux, uy) + 20;
    body.phase = 'out';
    body.dx = ux;
    body.dy = uy;
    body.out = { x: ux * distance, y: uy * distance, r: -16, s: 1 };
    body.vx = ux * 1100;
    body.vy = uy * 1100;
    body.z = 0;
    body.apexZ = TOP_Z + ckLifts++;
    commitOrder([index, ...order.slice(0, -1)]);
  }

  function cycleDeck(dir) {
    if (dir === 1) throwTop(1.3, -0.35, 1, 0);
    else bringBack();
  }

  function closeDeckDetails() {
    if (!openCertId) return;
    openCertId = null;
    ckFocusTop = true;
    const closingEl = overlayEl;
    overlayEl = null;
    if (closingEl) {
      closingEl.classList.remove('is-visible');
      if (overlayCloseTimer) window.clearTimeout(overlayCloseTimer);
      overlayCloseTimer = window.setTimeout(() => {
        closingEl.remove();
        overlayCloseTimer = null;
      }, isReduced() ? 0 : 220);
    }
    syncDeckUI();
  }

  function openDeckDetails(cert) {
    if (openCertId) return;
    openCertId = cert.id;
    syncDeckUI();

    const ov = document.createElement('div');
    ov.className = 'ck-overlay';
    ov.innerHTML =
      `<div class="ck-dialog" role="dialog" aria-modal="true" aria-label="${esc(cert.title)}">` +
      `<div class="ck-dialog-art">${certArtHTML(cert)}</div>` +
      `<div class="ck-dialog-body">` +
      `<div class="ck-dialog-title-row"><h3 class="ck-dialog-title">${esc(cert.title)}</h3></div>` +
      `<p class="ck-dialog-sub">${esc(cert.subtitle)}</p>` +
      `<p class="ck-dialog-desc">${esc(cert.title)}, issued by ${esc(cert.issuer)}.</p>` +
      `<dl class="ck-dialog-specs"><div class="ck-spec"><dt>Issuer</dt><dd title="${esc(cert.issuer)}">${esc(cert.issuer)}</dd></div></dl>` +
      `<button type="button" class="ck-dialog-action">View proof</button>` +
      `</div>` +
      `<button type="button" class="ck-dialog-close" aria-label="Close details">${ICON_CLOSE}</button>` +
      `</div>`;

    ov.addEventListener('click', (e) => {
      if (e.target === ov) closeDeckDetails();
    });
    ov.querySelector('.ck-dialog-close').addEventListener('click', closeDeckDetails);
    ov.querySelector('.ck-dialog-action').addEventListener('click', () => {
      showModal(cert.title, cert.subtitle, `Issued by ${cert.issuer}`, cert.image);
    });

    if (overlayCloseTimer) {
      window.clearTimeout(overlayCloseTimer);
      overlayCloseTimer = null;
    }
    overlayEl = ov;
    ckRoot.appendChild(ov);

    if (isReduced()) {
      ov.classList.add('is-visible');
    } else {
      requestAnimationFrame(() => ov.classList.add('is-visible'));
    }
    const closeBtn = ov.querySelector('.ck-dialog-close');
    if (closeBtn && closeBtn.focus) closeBtn.focus({ preventScroll: true });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openCertId && !dlg.open) {
      e.preventDefault();
      closeDeckDetails();
    }
  });

  CERTS.forEach((cert, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ck-card';
    btn.dataset.state = 'rest';
    btn.setAttribute('aria-label', `${cert.title}, ${cert.subtitle}. Open details`);
    btn.innerHTML =
      `<span class="ck-card-shell">` +
      `<span class="ck-card-art">${certArtHTML(cert)}</span>` +
      `<span class="ck-card-meta"><span class="ck-card-text">` +
      `<span class="ck-card-title" title="${esc(cert.title)}">${esc(cert.title)}</span>` +
      `<span class="ck-card-sub" title="${esc(cert.subtitle)}">${esc(cert.subtitle)}</span>` +
      `</span></span></span>`;

    btn.addEventListener('pointerdown', (e) => {
      ckSuppressClick = false;
      if (ckDrag || order[0] !== index) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const body = bodies[index];
      const rect = btn.getBoundingClientRect();
      btn.setPointerCapture(e.pointerId);
      ckDrag = {
        pointerId: e.pointerId,
        index,
        startX: e.clientX,
        startY: e.clientY,
        baseX: body.x,
        baseY: body.y,
        width: btn.offsetWidth || 212,
        lever: e.clientY - rect.top < rect.height / 2 ? 1 : -1,
        moved: false,
        samples: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }],
      };
    });

    btn.addEventListener('pointermove', (e) => {
      if (!ckDrag || ckDrag.pointerId !== e.pointerId) return;
      const dx = e.clientX - ckDrag.startX;
      const dy = e.clientY - ckDrag.startY;
      const body = bodies[ckDrag.index];
      if (!ckDrag.moved) {
        if (Math.hypot(dx, dy) < TAP_SLOP) return;
        if (e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx)) {
          ckDrag = null;
          if (btn.hasPointerCapture && btn.hasPointerCapture(e.pointerId)) btn.releasePointerCapture(e.pointerId);
          return;
        }
        ckDrag.baseX = body.x - dx;
        ckDrag.baseY = body.y - dy;
      }
      ckDrag.moved = true;
      ckDrag.samples = [...ckDrag.samples.slice(-23), { t: e.timeStamp, x: e.clientX, y: e.clientY }];
      body.phase = 'drag';
      body.x = ckDrag.baseX + dx;
      body.y = ckDrag.baseY + dy;
      body.s = 1;
      body.r = Math.max(-1, Math.min(1, body.x / ckDrag.width)) * MAX_DRAG_ROTATION * ckDrag.lever;
      body.vx = 0; body.vy = 0; body.vr = 0; body.vs = 0;
      ckProgress = Math.min(Math.hypot(body.x, body.y) / (ckDrag.width * THROW_DISTANCE), 1);
      kickDeck();
    });

    const endCardDrag = (e, cancelled) => {
      if (!ckDrag || ckDrag.pointerId !== e.pointerId) return;
      const cur = ckDrag;
      ckDrag = null;
      ckProgress = 0;
      const body = bodies[cur.index];
      if (!cur.moved) {
        kickDeck();
        return;
      }
      if (cancelled) {
        body.phase = 'rest';
        kickDeck();
        return;
      }
      ckSuppressClick = true;
      const { vx, vy } = releaseVelocity(cur.samples, e.timeStamp);
      const speed = Math.hypot(vx, vy);
      const distance = Math.hypot(body.x, body.y);
      const heading = distance > 0 ? (vx * body.x + vy * body.y) / distance : 0;
      const fast = speed > THROW_VELOCITY && heading > -0.2;
      const far = distance > cur.width * THROW_DISTANCE && heading > -0.3;
      if (fast || far) {
        throwTop(vx, vy, body.x / (distance || 1), body.y / (distance || 1));
        return;
      }
      body.phase = 'rest';
      body.vx = vx * 1000;
      body.vy = vy * 1000;
      body.vr = ((vx * 1000) / cur.width) * MAX_DRAG_ROTATION * cur.lever;
      kickDeck();
    };

    btn.addEventListener('pointerup', (e) => endCardDrag(e, false));
    btn.addEventListener('pointercancel', (e) => endCardDrag(e, true));
    btn.addEventListener('lostpointercapture', (e) => endCardDrag(e, true));

    btn.addEventListener('click', () => {
      if (ckSuppressClick) {
        ckSuppressClick = false;
        return;
      }
      if (order[0] === index) openDeckDetails(cert);
    });

    btn.addEventListener('keydown', (e) => {
      ckSuppressClick = false;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        ckFocusTop = true;
        cycleDeck(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        ckFocusTop = true;
        cycleDeck(-1);
      }
    });

    pileEl.appendChild(btn);
    cardNodes.push(btn);
  });

  ckRoot.querySelector('.ck-prev').addEventListener('click', () => cycleDeck(-1));
  ckRoot.querySelector('.ck-next').addEventListener('click', () => cycleDeck(1));

  syncDeckUI();
})();
