(() => {
  const sec = document.querySelector('#experience');
  if (!sec) return;

  const base = document.currentScript.src.replace(/[^/]*$/, '');
  Object.assign(sec.style, { position: 'relative', isolation: 'isolate', overflow: 'clip' });

  const layer = document.createElement('div');
  layer.className = 'exp-splash-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden';
  sec.prepend(layer);

  // Defer decorative splash downloads and scroll work until the Experience section
  // is reasonably close to the viewport. The rendered effect remains unchanged.
  let initialized = false;
  const initialize = () => {
    if (initialized) return;
    initialized = true;

    const small = innerWidth < 700;
    const spots = [
      ['blue', 6, 16, 620, -20], ['orange', 95, 36, 560, 40],
      ['blue', 92, 68, 680, 130], ['orange', 7, 80, 600, 200]
    ].slice(0, small ? 2 : 4).map(([c, x, y, s, turn]) => {
      const img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.src = base + c + '.webp';
      const size = small ? s * .5 : s;
      img.style.cssText = `position:absolute;left:${x}%;top:${y}%;width:${size}px;height:${size}px;opacity:0;will-change:transform`;
      layer.append(img);
      return { img, y: y / 100, turn };
    });

    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let queued = false;
    function paint() {
      queued = false;
      const r = sec.getBoundingClientRect();
      for (const { img, y, turn } of spots) {
        const top = r.top + r.height * y;
        const p = calm ? 1 : Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight * .65)));
        const e = 1 - Math.pow(1 - p, 3);
        const mask = `radial-gradient(circle,#000 ${e * 72}%,transparent ${e * 72 + 8}%)`;
        img.style.maskImage = img.style.webkitMaskImage = mask;
        img.style.opacity = Math.min(1, p * 3) * .44;
        const drift = calm ? 0 : (top - innerHeight / 2) * .12;
        img.style.transform = `translate(-50%,calc(-50% + ${drift}px)) rotate(${turn}deg) scale(${.55 + e * .45})`;
      }
    }

    const ask = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(paint);
      }
    };
    addEventListener('scroll', ask, { passive: true, capture: true });
    addEventListener('resize', ask, { passive: true });
    paint();
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        initialize();
        observer.disconnect();
      }
    }, { rootMargin: '800px 0px', threshold: 0 });
    observer.observe(sec);
  } else {
    initialize();
  }
})();
