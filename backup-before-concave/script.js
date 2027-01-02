(function () {
  document.documentElement.classList.add('js-ready');

  // Dynamic footer year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Smooth Opening Sequence:
  // 1) "Abhilash Bannan" fades in on ONE centered line with a clean cobalt color sweep across solid letters
  // 2) Smoothly glides each word into its exact original stacked #171717 spot beside the profile image
  // 3) Profile image appears cleanly in the center
  // 4) Rest of the page (role, navbar, metadata bars) opens normally
  const rootEl = document.documentElement;
  const heroNameEl = document.getElementById('hero-name');
  const runHeroIntro = async () => {
    if (!rootEl.hasAttribute('data-intro')) return;

    const wordSpans = heroNameEl ? Array.from(heroNameEl.querySelectorAll('span')) : [];

    const clearIntro = () => {
      wordSpans.forEach((span) => {
        span.style.transform = '';
        span.style.transformOrigin = '';
        span.style.transition = '';
      });
      rootEl.removeAttribute('data-intro');
    };

    // If user jumped mid-page before script ran, reveal immediately
    if (window.scrollY > 40 || wordSpans.length < 2) {
      clearIntro();
      return;
    }

    // Wait briefly for Manrope webfont so tight glyph measurements match 1:1
    try {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 650))
        ]);
      }
    } catch {
      // proceed immediately with fallback font
    }

    // Measure tight text bounds via Range so text-align: right doesn't skew horizontal math
    const getInkRect = (el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect();
    };

    const r1 = getInkRect(wordSpans[0]);
    const r2 = getInkRect(wordSpans[1]);
    const box1 = wordSpans[0].getBoundingClientRect();
    const box2 = wordSpans[1].getBoundingClientRect();

    // Scale gently down on narrow mobile screens so the full single line fits cleanly
    const fontSize = parseFloat(window.getComputedStyle(heroNameEl).fontSize) || 64;
    const wordGap = Math.round(fontSize * 0.24);
    const totalW = r1.width + wordGap + r2.width;
    const maxAllowedW = window.innerWidth * 0.9;
    const introScale = totalW > maxAllowedW ? maxAllowedW / totalW : window.innerWidth < 640 ? 0.95 : 1.08;

    const viewCx = window.innerWidth / 2;
    const viewCy = window.innerHeight / 2;
    const scaledTotalW = totalW * introScale;
    const startLeft = viewCx - scaledTotalW / 2;

    // Target center positions of each word when laid out on ONE centered line
    const targetCx1 = startLeft + (r1.width * introScale) / 2;
    const targetCx2 = startLeft + r1.width * introScale + wordGap * introScale + (r2.width * introScale) / 2;
    const restCx1 = r1.left + r1.width / 2;
    const restCx2 = r2.left + r2.width / 2;
    const restCy1 = r1.top + r1.height / 2;
    const restCy2 = r2.top + r2.height / 2;

    // Set transform-origin to exact ink center of each word for razor-sharp scaling & glide
    wordSpans[0].style.transformOrigin = `${(restCx1 - box1.left).toFixed(1)}px ${(restCy1 - box1.top).toFixed(1)}px`;
    wordSpans[1].style.transformOrigin = `${(restCx2 - box2.left).toFixed(1)}px ${(restCy2 - box2.top).toFixed(1)}px`;

    const dx1 = targetCx1 - restCx1;
    const dy1 = viewCy - restCy1;
    const dx2 = targetCx2 - restCx2;
    const dy2 = viewCy - restCy2;

    // Step 1: Place both words side-by-side on one centered line, fade in + run clean color sweep
    wordSpans[0].style.transition = 'none';
    wordSpans[1].style.transition = 'none';
    wordSpans[0].style.transform = `translate3d(${dx1.toFixed(1)}px, ${dy1.toFixed(1)}px, 0) scale(${introScale.toFixed(3)})`;
    wordSpans[1].style.transform = `translate3d(${dx2.toFixed(1)}px, ${dy2.toFixed(1)}px, 0) scale(${introScale.toFixed(3)})`;
    void heroNameEl.offsetWidth;
    wordSpans[0].style.transition = '';
    wordSpans[1].style.transition = '';
    rootEl.setAttribute('data-intro', 'center');

    // Step 2: Glide smoothly to original stacked spot beside the portrait
    setTimeout(() => {
      rootEl.setAttribute('data-intro', 'moving');
      wordSpans[0].style.transform = 'translate3d(0, 0, 0) scale(1)';
      wordSpans[1].style.transform = 'translate3d(0, 0, 0) scale(1)';
    }, 1050);

    // Step 3 & 4: Reveal portrait, then role/navbar/bars
    setTimeout(() => {
      rootEl.setAttribute('data-intro', 'reveal');
    }, 1820);

    // Cleanup inline styles so page operates 100% normally
    setTimeout(clearIntro, 2950);
  };

  runHeroIntro();

  // Hero portrait graceful fallback (displays placeholder until profile.jpg is added)
  const photoImg = document.getElementById('hero-photo');
  const photoFallback = document.getElementById('hero-photo-fallback');
  if (photoImg && photoFallback) {
    const showFallback = () => {
      photoImg.style.display = 'none';
      photoFallback.hidden = false;
    };
    const showPhoto = () => {
      photoImg.style.display = 'block';
      photoFallback.hidden = true;
    };
    photoImg.addEventListener('error', showFallback);
    photoImg.addEventListener('load', showPhoto);
    if (photoImg.complete) {
      if (photoImg.naturalWidth > 0) {
        showPhoto();
      } else {
        showFallback();
      }
    }
  }

  // Keep right-edge side dots high-contrast over crisp light sections (#top, #projects) and pure black (#experience)
  const sideDotsEl = document.querySelector('.section-dots');
  const heroEl = document.getElementById('top');
  const expEl = document.getElementById('experience');
  const projEl = document.getElementById('projects');
  const syncChromeContrast = () => {
    if (!sideDotsEl) return;
    const midY = window.scrollY + window.innerHeight * 0.5;
    const dotsHero = heroEl && midY < heroEl.offsetHeight;
    const dotsExp = expEl && midY >= expEl.offsetTop && midY < expEl.offsetTop + expEl.offsetHeight;
    const dotsProj = projEl && midY >= projEl.offsetTop && midY < projEl.offsetTop + projEl.offsetHeight;
    sideDotsEl.classList.toggle('dots-on-light', Boolean(dotsHero));
    sideDotsEl.classList.toggle('dots-on-dark', Boolean(!dotsHero && (dotsExp || dotsProj)));
  };
  window.addEventListener('scroll', syncChromeContrast, { passive: true });
  window.addEventListener('resize', syncChromeContrast, { passive: true });
  syncChromeContrast();

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2400);
  };

  // Theme toggle
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
      }
    });
  }

  // Mobile menu toggle + Escape key
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (menuToggle && navMenu) {
    const closeMenu = () => {
      navMenu.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open menu');
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('open')) {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // Copy email button
  const copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    let resetTimer;
    copyBtn.addEventListener('click', async () => {
      const value = copyBtn.getAttribute('data-copy') || '';
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      copyBtn.textContent = 'Copied';
      copyBtn.classList.add('copied');
      showToast('Email copied to clipboard');
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.textContent = 'Copy';
        copyBtn.classList.remove('copied');
      }, 2000);
    });
  }

  // Toast feedback for unconfigured placeholder profile links
  document.querySelectorAll('a[data-profile]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (link.getAttribute('href') === '#') {
        event.preventDefault();
        const name = link.textContent.replace('↗', '').trim();
        showToast(`Add your ${name} URL in index.html`);
      }
    });
  });

  // Experience: Kinetic mask reveal + 0 -> 5,000+ count-up
  const expSection = document.getElementById('experience');
  const expCounter = document.getElementById('exp-counter');
  const expReplayBtn = document.getElementById('exp-replay');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let counterRafId = null;
  let expAnimatedOnce = false;

  const formatCounter = (val, suffix) => `${new Intl.NumberFormat('en-US').format(val)}${suffix}`;

  const runCounter = () => {
    if (!expCounter) return;
    const target = Number(expCounter.getAttribute('data-target') || 5000);
    const suffix = expCounter.getAttribute('data-suffix') || '';

    if (counterRafId) cancelAnimationFrame(counterRafId);

    if (prefersReducedMotion) {
      expCounter.textContent = formatCounter(target, suffix);
      return;
    }

    const duration = 1400;
    const startTime = performance.now();
    expCounter.textContent = formatCounter(0, '');

    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      // Smooth ease-out-expo curve
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.round(eased * target);
      expCounter.textContent = formatCounter(current, progress === 1 ? suffix : '');
      if (progress < 1) {
        counterRafId = requestAnimationFrame(step);
      } else {
        counterRafId = null;
      }
    };

    counterRafId = requestAnimationFrame(step);
  };

  const triggerExpAnimation = (isReplay = false) => {
    if (!expSection) return;
    if (prefersReducedMotion) {
      expSection.classList.add('exp-in-view');
      runCounter();
      return;
    }

    if (isReplay) {
      expSection.classList.add('is-resetting');
      expSection.classList.remove('exp-in-view');
      // Force reflow so baseline reset applies before animating again
      void expSection.offsetWidth;
      expSection.classList.remove('is-resetting');
    }

    requestAnimationFrame(() => {
      expSection.classList.add('exp-in-view');
      runCounter();
    });
  };

  if (expSection) {
    if ('IntersectionObserver' in window) {
      const expObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !expAnimatedOnce) {
              expAnimatedOnce = true;
              triggerExpAnimation(false);
            }
          });
        },
        { threshold: 0.05, rootMargin: '-15% 0px -45% 0px' }
      );
      expObserver.observe(expSection);
    } else {
      triggerExpAnimation(false);
    }
  }

  if (expReplayBtn) {
    expReplayBtn.addEventListener('click', () => {
      expAnimatedOnce = true;
      triggerExpAnimation(true);
    });
  }

  // Experience scroll-driven receding stacked card deck
  const stackCards = Array.from(document.querySelectorAll('#exp-stack .exp-stack-card'));
  const expStickyHead = document.querySelector('#experience .exp-sticky-head');

  if (stackCards.length) {
    const stepOffset = 22;
    let baseTop = 180;

    const applyCardTops = () => {
      const headerEl = document.querySelector('.site-header');
      const headerH = headerEl ? headerEl.offsetHeight : 62;
      const headH = expStickyHead ? expStickyHead.offsetHeight : 118;
      baseTop = headerH + headH + 8;
      stackCards.forEach((card, i) => {
        card.style.top = `${baseTop + i * stepOffset}px`;
        card.style.zIndex = String(i + 1);
      });
    };

    applyCardTops();

    if (!prefersReducedMotion) {
      let stackRaf = null;

      const updateStackDepth = () => {
        stackRaf = null;
        for (let i = 0; i < stackCards.length - 1; i++) {
          const card = stackCards[i];
          const nextCard = stackCards[i + 1];
          const cardTopTarget = baseTop + i * stepOffset;
          const nextTopTarget = baseTop + (i + 1) * stepOffset;
          const nextRect = nextCard.getBoundingClientRect();
          const travel = Math.max(1, card.offsetHeight * 0.9);
          // 0 when next card starts rising beneath current, 1 when locked on top
          const raw = 1 - (nextRect.top - nextTopTarget) / travel;
          const progress = Math.max(0, Math.min(1, raw));

          // Subtle receding depth: scale down, lift slightly, dim behind next card
          const scale = 1 - progress * 0.08;
          const translateY = -progress * 16;
          const opacity = 1 - progress * 0.55;

          if (card.getBoundingClientRect().top <= cardTopTarget + 2) {
            card.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
            card.style.opacity = opacity.toFixed(3);
          } else {
            card.style.transform = 'translate3d(0, 0, 0) scale(1)';
            card.style.opacity = '1';
          }
        }
      };

      const requestStackUpdate = () => {
        if (!stackRaf) {
          stackRaf = requestAnimationFrame(updateStackDepth);
        }
      };

      window.addEventListener('scroll', requestStackUpdate, { passive: true });
      window.addEventListener(
        'resize',
        () => {
          applyCardTops();
          requestStackUpdate();
        },
        { passive: true }
      );
      updateStackDepth();
    }
  }

  // Projects: True Cylindrical 3D Carousel + Curved In-Page Developer Spec Drawer
  const projectsData = [
    {
      num: '01',
      slug: 'hostella',
      category: 'Mobile App · Client Project',
      status: 'Client Build',
      date: 'Oct 2026',
      title: 'Hostella — Hostel Management App',
      excerpt: 'Mobile hostel management app built for a client with partner access, QR codes, PDF records, and push notifications.',
      description:
        'A mobile hostel management application built and maintained directly for a client, covering day-to-day operational workflows, partner access controls, and renter records.',
      problem:
        'Streamlines recurring hostel management tasks — forms, partner access, QR check-ins, renter PDF records, and notification delivery — inside one mobile experience.',
      features: [
        'Built and maintained features for a mobile hostel management app, including partner access controls and management forms.',
        'Implemented QR code functionality, login and session persistence, and PDF renter record handling.',
        'Added configurable push notifications with delivery troubleshooting and user toggle controls.'
      ],
      technologies: ['Mobile App', 'Authentication', 'QR Codes', 'Push Notifications', 'PDF'],
      stackPreview: 'Mobile · Auth · QR · Push',
      screenshot: 'screenshots/hostella.svg?v=clean',
      github: '#',
      demo: ''
    },
    {
      num: '02',
      slug: 'coderefiner',
      category: 'Full-Stack · AI',
      status: 'Completed',
      date: 'Academic / Personal',
      title: 'CodeRefiner — AI Code Review Tool',
      excerpt: 'Web app that analyzes pasted source code via Gemini API and returns bug fixes, optimisations, and readability improvements.',
      description:
        'A full-stack web application that accepts pasted source code and communicates with the Google Gemini API via backend REST endpoints to return actionable code feedback.',
      problem:
        'Helps developers quickly identify bugs, optimisations, and readability improvements in source code while keeping a persistent history of past refinements.',
      features: [
        'Built a web app that returns bug fixes, optimisations, and readability improvements for pasted source code.',
        'Integrated the Gemini API through backend REST APIs.',
        'Implemented user authentication, code history, and refinement records in SQL.'
      ],
      technologies: ['React.js', 'Node.js', 'Express.js', 'Java', 'SQL', 'Gemini API'],
      stackPreview: 'React · Node · SQL · Gemini',
      screenshot: 'screenshots/coderefiner.svg?v=clean',
      github: '#',
      demo: ''
    },
    {
      num: '03',
      slug: 'airplane-ticket-booking',
      category: 'Full-Stack',
      status: 'Completed',
      date: 'Aug 2025',
      title: 'Airplane Ticket Booking System',
      excerpt: 'Full-stack flight booking platform covering search, seat selection, booking, cancellation, e-tickets, and live fare calculation.',
      description:
        'An end-to-end flight reservation system with REST APIs connecting a React frontend to a backend and SQL database for managing passengers, flights, and bookings.',
      problem:
        'Coordinates flight search, seat selection, booking, cancellation, and e-ticket generation with accurate real-time seat availability and fare calculation.',
      features: [
        'Developed a full-stack app for flight search, seat selection, booking, cancellation, and e-tickets.',
        'Designed REST APIs between frontend and backend, with user authentication.',
        'Managed passenger, flight, and booking data in SQL, with real-time seat availability and fare calculation.'
      ],
      technologies: ['React.js', 'Node.js', 'Express.js', 'Java', 'SQL'],
      stackPreview: 'React · Express · Java · SQL',
      screenshot: 'screenshots/airplane-booking.svg?v=clean',
      github: '#',
      demo: ''
    },
    {
      num: '04',
      slug: 'renewable-energy-site-selection',
      category: 'AI · Geospatial',
      status: 'Completed',
      date: 'Academic / Personal',
      title: 'Renewable Energy Site Selection Tool',
      excerpt: 'AI-powered platform recommending renewable energy project sites with interactive weather and geospatial suitability heatmaps.',
      description:
        'An AI-powered platform combining weather and geospatial data with the Gemini API to recommend and visualize suitable sites for renewable energy projects.',
      problem:
        'Makes evaluating candidate renewable energy locations more intuitive by turning raw weather and geospatial signals into interactive suitability heatmaps.',
      features: [
        'Built an AI-powered platform that recommends sites for renewable energy projects.',
        'Created interactive heatmaps of site suitability from weather and geospatial data.',
        'Used Firebase for authentication and secure storage of generated data.'
      ],
      technologies: ['Gemini', 'OpenWeather', 'Stadia Maps', 'Firebase'],
      stackPreview: 'Gemini · Maps · Firebase',
      screenshot: 'screenshots/renewable-energy.svg?v=clean',
      github: '#',
      demo: ''
    },
    {
      num: '05',
      slug: 'portfolio-website',
      category: 'Web Development',
      status: 'Live',
      date: 'Dec 2026',
      title: 'Personal Portfolio Website',
      excerpt: 'Minimal software engineering portfolio with cylindrical 3D project drum, curved inline specs, and subtle noise-gradient lighting.',
      description:
        'A responsive personal software engineering portfolio built with semantic HTML, modern CSS, and vanilla JavaScript — zero external runtime dependencies.',
      problem:
        'Presents background, internship experience, client work, and engineering projects through a fast, accessible, and print-ready interface.',
      features: [
        'Designed a crisp white (#FAFAFA) software engineering layout with a strictly black (#111111) navbar, subtle monochrome noise-gradient lighting, and Manrope / Inter / IBM Plex Mono typography.',
        'Built a cylindrical 3D project carousel with curved inline README specification drawers and a receding pure-black Experience card stack.',
        'Added one-click email copying, accessible keyboard navigation, and a clean print stylesheet.'
      ],
      technologies: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Design'],
      stackPreview: 'HTML5 · CSS3 · JS',
      screenshot: 'screenshots/portfolio.svg?v=clean',
      github: '#',
      demo: '#top'
    }
  ];

  const cylFrame = document.getElementById('proj-cyl-frame');
  const cylRing = document.getElementById('proj-cyl-ring');
  const cylTabsWrap = document.getElementById('proj-cyl-tabs');
  const cylPrevBtn = document.getElementById('proj-cyl-prev');
  const cylNextBtn = document.getElementById('proj-cyl-next');
  const cylCounter = document.getElementById('proj-cyl-counter');
  const projDrawer = document.getElementById('proj-drawer');
  const cylView = document.getElementById('proj-cyl-view');

  if (cylFrame && cylRing && projDrawer) {
    const count = projectsData.length;
    const angleStep = 360 / count; // Exact 72deg for seamless infinite 360deg loop
    const desktopMq = window.matchMedia('(min-width: 901px)');
    let activeCyl = 0;
    let openSpecIdx = -1;
    let currentRot = 0; // continuous animated rotation angle in degrees
    let targetRot = 0;  // unbounded target angle (infinite loop both ways!)
    let snapTimer = null;
    let animRaf = null;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartRot = 0;
    let dragMoved = false;

    // Render cylinder cards
    cylRing.innerHTML = projectsData
      .map(
        (p, i) => `
          <button
            class="proj-cyl-card${i === 0 ? ' is-front' : ''}"
            type="button"
            data-cyl-index="${i}"
            aria-label="Open details for ${p.title}"
          >
            <div class="proj-cyl-media">
              <img src="${p.screenshot}" alt="${p.title} cover" class="proj-cyl-img" loading="lazy" />
            </div>
            <div class="proj-cyl-body">
              <div class="proj-cyl-meta">
                <span>${p.category.split(' · ')[0]}</span>
                <span>${p.date}</span>
              </div>
              <h3 class="proj-cyl-title">${p.title}</h3>
              <p class="proj-cyl-desc">${p.excerpt}</p>
              <div class="proj-cyl-footer">
                <span class="proj-cyl-stack">${p.stackPreview}</span>
                <span class="proj-cyl-cta">Open &rarr;</span>
              </div>
            </div>
          </button>`
      )
      .join('');

    // Render minimal dot indicators (no numbering)
    if (cylTabsWrap) {
      cylTabsWrap.innerHTML = projectsData
        .map(
          (p, i) =>
            `<button class="proj-cyl-tab${i === 0 ? ' active' : ''}" type="button" role="tab" data-cyl-jump="${i}" aria-label="${p.title}" aria-selected="${i === 0}"></button>`
        )
        .join('');
    }

    const cylCards = Array.from(cylRing.querySelectorAll('.proj-cyl-card'));
    const cylTabs = cylTabsWrap ? Array.from(cylTabsWrap.querySelectorAll('.proj-cyl-tab')) : [];

    // Tighter radius brings cards close together around the curved 3D cylinder
    const getRadius = () => {
      const cardW = cylCards[0] ? cylCards[0].offsetWidth : 378;
      const minApothem = cardW / (2 * Math.tan(Math.PI / count));
      return Math.round(minApothem + 92);
    };

    const layoutCylinderFaces = () => {
      if (!desktopMq.matches || prefersReducedMotion) {
        cylCards.forEach((c) => {
          c.style.transform = '';
          c.style.setProperty('--cyl-dim', '0');
          c.style.opacity = '1';
          c.style.pointerEvents = 'auto';
        });
        cylRing.style.transform = '';
        return;
      }
      const r = getRadius();
      cylCards.forEach((card, i) => {
        card.style.transform = `rotateY(${i * angleStep}deg) translateZ(${r}px)`;
      });
    };

    const setCylUI = (idx) => {
      activeCyl = ((idx % count) + count) % count;
      if (cylCounter) {
        cylCounter.textContent = `${String(activeCyl + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
      }
      cylTabs.forEach((t, i) => {
        const active = i === activeCyl;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      cylCards.forEach((c, i) => {
        c.classList.toggle('is-front', i === activeCyl);
      });
    };

    const renderCylinder = () => {
      if (!desktopMq.matches || prefersReducedMotion) return;
      const r = getRadius();
      cylRing.style.transform = `translateZ(${-r}px) rotateY(${currentRot.toFixed(2)}deg) rotateX(-0.6deg)`;

      // Map unbounded rotation cleanly onto nearest card index (0..4)
      const nearestSteps = Math.round(-currentRot / angleStep);
      setCylUI(nearestSteps);

      // True mathematical modulo handles unbounded negative angles when looping right forever
      const normAngle = (deg) => ((deg % 360) + 360) % 360;
      cylCards.forEach((card, i) => {
        const deltaDeg = normAngle(i * angleStep + currentRot + 180) - 180;
        const absDeg = Math.abs(deltaDeg);
        if (absDeg > 118) {
          card.style.opacity = '0';
          card.style.pointerEvents = 'none';
          card.style.setProperty('--cyl-dim', '0.78');
        } else {
          const norm = absDeg / 118;
          card.style.opacity = '1';
          card.style.pointerEvents = 'auto';
          card.style.setProperty('--cyl-dim', (norm * 0.44).toFixed(3));
        }
      });
    };

    const tickAnimation = () => {
      const diff = targetRot - currentRot;
      if (Math.abs(diff) < 0.08) {
        currentRot = targetRot;
        renderCylinder();
        animRaf = null;
        return;
      }
      currentRot += diff * 0.14;
      renderCylinder();
      animRaf = requestAnimationFrame(tickAnimation);
    };

    const scheduleAnimate = () => {
      if (!animRaf) animRaf = requestAnimationFrame(tickAnimation);
    };

    const snapToNearest = () => {
      targetRot = Math.round(targetRot / angleStep) * angleStep;
      scheduleAnimate();
    };

    // Rotate shortest way around the infinite 360° loop to target card index
    const rotateToIndex = (targetIdx) => {
      const curMod = ((Math.round(-targetRot / angleStep) % count) + count) % count;
      let stepDelta = targetIdx - curMod;
      if (stepDelta > count / 2) stepDelta -= count;
      if (stepDelta < -count / 2) stepDelta += count;
      targetRot -= stepDelta * angleStep;
      if (prefersReducedMotion) {
        currentRot = targetRot;
        setCylUI(targetIdx);
        return;
      }
      scheduleAnimate();
    };

    const stepBy = (dir) => {
      targetRot = Math.round(targetRot / angleStep) * angleStep - dir * angleStep;
      if (prefersReducedMotion) {
        currentRot = targetRot;
        setCylUI(Math.round(-targetRot / angleStep));
        return;
      }
      scheduleAnimate();
    };

    // Isolated wheel listener: spins cylinder ONLY when cylinder view is visible
    cylFrame.addEventListener(
      'wheel',
      (e) => {
        if (!desktopMq.matches || prefersReducedMotion) return;
        if (openSpecIdx !== -1) return; // allow normal scrolling inside open spec view
        e.preventDefault();
        e.stopPropagation();

        // Support both vertical mouse wheel (deltaY) and horizontal trackpad swipe (deltaX)
        const rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        const clamped = Math.max(-180, Math.min(180, rawDelta));
        targetRot -= clamped * 0.36;
        scheduleAnimate();

        clearTimeout(snapTimer);
        snapTimer = setTimeout(snapToNearest, 145);
      },
      { passive: false }
    );

    // Mouse drag / swipe support inside the frame (only on cylinder view)
    cylFrame.addEventListener('pointerdown', (e) => {
      if (!desktopMq.matches || prefersReducedMotion) return;
      if (openSpecIdx !== -1) return;
      if (e.target.closest('.proj-cyl-topbar')) return;
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartRot = targetRot;
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 6) dragMoved = true;
      targetRot = dragStartRot + dx * 0.32;
      scheduleAnimate();
    });

    window.addEventListener('pointerup', () => {
      if (!isDragging) return;
      isDragging = false;
      if (dragMoved) snapToNearest();
    });

    // Arrow key control when frame is focused
    cylFrame.addEventListener('keydown', (e) => {
      if (!desktopMq.matches) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(-1);
      }
    });

    // Curved In-Window Developer Specification View (replaces cylinder inside same frame)
    const openDrawer = (idx) => {
      openSpecIdx = ((idx % count) + count) % count;
      const p = projectsData[openSpecIdx];
      const hasLiveUrl = Boolean(p.demo && p.demo !== '#');
      const demoAttrs = hasLiveUrl && p.demo.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : '';
      const demoLabel = p.demo === '#top' ? 'Live Website ↑' : 'Live Website ↗';
      const liveBtn = hasLiveUrl
        ? `<a class="proj-link" href="${p.demo}" ${demoAttrs} data-drawer-link="Live Website" data-drawer-title="${p.title}">${demoLabel}</a>`
        : '';

      projDrawer.innerHTML = `
        <div class="proj-spec-bar">
          <span class="proj-spec-path">projects / ${p.slug} / README.md</span>
          <div class="proj-spec-actions">
            <button class="proj-spec-nav" type="button" data-drawer-nav="-1" aria-label="Previous project spec">&larr; Prev</button>
            <button class="proj-spec-nav" type="button" data-drawer-nav="1" aria-label="Next project spec">Next &rarr;</button>
            <button class="proj-spec-close" type="button" data-drawer-close aria-label="Back to projects cylinder">&larr; Back [Esc]</button>
          </div>
        </div>

        <div class="proj-spec-scroll">
          <div class="proj-spec-meta">
            <div class="proj-spec-kv">
              <span class="proj-spec-k">Type</span>
              <span class="proj-spec-v">${p.category}</span>
            </div>
            <div class="proj-spec-kv">
              <span class="proj-spec-k">Timeline</span>
              <span class="proj-spec-v">${p.date}</span>
            </div>
            <div class="proj-spec-kv">
              <span class="proj-spec-k">Status</span>
              <span class="proj-spec-v">${p.status}</span>
            </div>
            <div class="proj-spec-kv">
              <span class="proj-spec-k">Stack</span>
              <span class="proj-spec-v">${p.technologies.length} Technologies</span>
            </div>
          </div>

          <div class="proj-spec-body">
            <div class="proj-spec-left">
              <div class="proj-spec-preview">
                <img src="${p.screenshot}" alt="${p.title} cover preview" />
              </div>
              <div class="proj-spec-links">
                <a class="proj-link proj-link-primary" href="${p.github}" data-drawer-link="GitHub" data-drawer-title="${p.title}">GitHub Repo &nearr;</a>
                ${liveBtn}
              </div>
            </div>

            <div class="proj-spec-right">
              <h3 class="proj-spec-title">${p.title}</h3>

              <div class="proj-spec-section">
                <h4 class="proj-spec-heading">// Overview</h4>
                <p>${p.description}</p>
              </div>

              <div class="proj-spec-section">
                <h4 class="proj-spec-heading">// Problem It Solves</h4>
                <p>${p.problem}</p>
              </div>

              <div class="proj-spec-section">
                <h4 class="proj-spec-heading">// Implementation</h4>
                <ul class="proj-spec-list">${p.features.map((f) => `<li>${f}</li>`).join('')}</ul>
              </div>

              <div class="proj-spec-section">
                <h4 class="proj-spec-heading">// Dependencies &amp; Stack</h4>
                <ul class="proj-spec-tags">${p.technologies.map((t) => `<li>${t}</li>`).join('')}</ul>
              </div>
            </div>
          </div>
        </div>`;

      // Swap inside the exact same white-bordered PROJECTS window, matching the card's color theme
      if (cylView) cylView.hidden = true;
      cylFrame.classList.add('is-spec-open');
      projDrawer.setAttribute('data-proj-theme', String(openSpecIdx));
      projDrawer.hidden = false;
      projDrawer.style.animation = 'none';
      void projDrawer.offsetWidth;
      projDrawer.style.animation = '';

      projDrawer.querySelectorAll('[data-drawer-nav]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const step = Number(btn.getAttribute('data-drawer-nav') || 0);
          const next = (openSpecIdx + step + count) % count;
          rotateToIndex(next);
          openDrawer(next);
        });
      });

      const closeBtn = projDrawer.querySelector('[data-drawer-close]');
      if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

      projDrawer.querySelectorAll('a[data-drawer-link]').forEach((link) => {
        link.addEventListener('click', (e) => {
          if (link.getAttribute('href') === '#') {
            e.preventDefault();
            showToast(`Add your ${link.getAttribute('data-drawer-link')} URL for ${link.getAttribute('data-drawer-title')} in script.js`);
          }
        });
      });
    };

    const closeDrawer = () => {
      if (openSpecIdx === -1) return;
      openSpecIdx = -1;
      projDrawer.hidden = true;
      cylFrame.classList.remove('is-spec-open');
      if (cylView) cylView.hidden = false;
    };

    // Clicking front card opens spec inside the same frame; clicking side card spins it forward
    cylCards.forEach((card, i) => {
      card.addEventListener('click', () => {
        if (dragMoved) {
          dragMoved = false;
          return;
        }
        if (desktopMq.matches && !prefersReducedMotion && i !== activeCyl) {
          rotateToIndex(i);
          return;
        }
        openDrawer(i);
      });
    });

    cylTabs.forEach((tab, i) => tab.addEventListener('click', () => rotateToIndex(i)));
    if (cylPrevBtn) cylPrevBtn.addEventListener('click', () => stepBy(-1));
    if (cylNextBtn) cylNextBtn.addEventListener('click', () => stepBy(1));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && openSpecIdx !== -1) {
        closeDrawer();
      }
    });

    layoutCylinderFaces();
    renderCylinder();
    window.addEventListener(
      'resize',
      () => {
        layoutCylinderFaces();
        renderCylinder();
      },
      { passive: true }
    );
  }

  // Ensure initial chrome contrast state matches scroll position on load
  syncChromeContrast();
  const progressBar = document.getElementById('scroll-progress');
  const updateProgress = () => {
    if (!progressBar) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;
    progressBar.style.width = `${pct}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Reveal cards on scroll
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('visible'));
  }

  // Active section tracking for navbar + side dots
  const sections = Array.from(document.querySelectorAll('main > section[id]'));
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  const dotLinks = document.querySelectorAll('.section-dots a[href^="#"]');
  let activeIndex = 0;

  const setActiveSection = (id) => {
    const idx = sections.findIndex((s) => s.id === id);
    if (idx !== -1) activeIndex = idx;

    navLinks.forEach((link) => {
      const match = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('active', match);
      if (match) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    dotLinks.forEach((dot) => {
      const match = dot.getAttribute('href') === `#${id}`;
      dot.classList.toggle('active', match);
      if (match) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }
    });
  };

  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -45% 0px' }
    );
    sections.forEach((section) => sectionObserver.observe(section));
    setActiveSection(sections[0].id);
  }

  // Subtle keyboard chapter navigation (j / k)
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = (event.target && event.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (event.key === 'j' && activeIndex < sections.length - 1) {
      sections[activeIndex + 1].scrollIntoView({ behavior: 'smooth' });
    } else if (event.key === 'k' && activeIndex > 0) {
      sections[activeIndex - 1].scrollIntoView({ behavior: 'smooth' });
    }
  });
})();
