'use strict';

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const loaderCaptions = {
    'page-index': 'Booting Harsh.dev…',
    'page-about': 'Meet my human!',
    'page-projects': 'I tested these. Mostly.',
    'page-skills': 'Stacking skills…',
    'page-experience': 'Rewinding commits…',
    'page-services': 'Unpacking my toolbox…',
    'page-contact': 'Folding your plane…'
  };

  let loaderStarted = -Infinity;
  function showLoader() {
    if (reduced.matches) return;

    loaderStarted = performance.now();
    const overlay = document.createElement('div');
    overlay.className = 'preloader';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = `
      <div class="boot-logo">
        <svg viewBox="0 0 120 104">
          <use href="assets/img/bug.svg#bug"></use>
          <use class="boot-eyes" href="assets/img/bug.svg#eyes"></use>
          <use class="boot-wink" href="assets/img/bug.svg#wink"></use>
          <use href="assets/img/bug.svg#wave"></use>
        </svg>
        <span>HP<span class="accent">.</span></span>
      </div>
      <span class="boot-caption"></span>`;
    const page = [...document.body.classList].find(name => name.startsWith('page-'));
    overlay.querySelector('.boot-caption').textContent = loaderCaptions[page] ?? 'Waking up the bug…';
    const remove = () => {
      clearTimeout(timeout);
      reduced.removeEventListener('change', remove);
      window.removeEventListener('pagehide', remove);
      overlay.remove();
    };
    overlay.addEventListener('animationend', event => {
      if (event.target === overlay) remove();
    });
    reduced.addEventListener('change', remove, { once: true });
    window.addEventListener('pagehide', remove, { once: true });
    const timeout = setTimeout(remove, 980);
    document.body.prepend(overlay);
  }

  function initTypewriter(stack, prompt) {
    const groups = [
      'Python · Django', 'TypeScript · Next.js', 'JavaScript · React',
      'HTML5 · CSS3 · Bootstrap', 'PHP · MySQL', 'PostgreSQL · Prisma',
      'SQLite', 'REST APIs · Razorpay', 'Linux VPS · Nginx · PM2',
      'Hostinger · SSL · DNS', 'Git · GitHub', 'VS Code · Postman',
      'Search Console', 'Tag Manager', 'Google Analytics'
    ];
    const fallback = prompt.textContent;
    let group = 0, length = 0, deleting = false, timer;

    function tick() {
      const text = groups[group];
      length += deleting ? -1 : 1;
      prompt.textContent = text.slice(0, length);
      if (length === text.length) {
        deleting = true;
        timer = setTimeout(tick, 1600);
      } else {
        if (!length) {
          deleting = false;
          group = (group + 1) % groups.length;
        }
        timer = setTimeout(tick, deleting ? 26 : 65);
      }
    }

    function sync() {
      clearTimeout(timer);
      if (reduced.matches) {
        prompt.textContent = fallback;
        length = 0;
        deleting = false;
      } else if (stack.classList.contains('paused')) {
        // Keep the whole group readable while paused.
        prompt.textContent = groups[group];
        length = groups[group].length;
        deleting = true;
      } else if (!document.hidden) {
        timer = setTimeout(tick, length ? 150 : 0);
      }
    }

    stack.querySelector('.stack-toggle').addEventListener('click', sync);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    sync();
  }

  function initStack(stack) {
    const list = stack.querySelector('ul');
    const copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    const toggle = stack.querySelector('.stack-toggle');
    toggle.addEventListener('click', () => {
      const paused = stack.classList.toggle('paused');
      toggle.title = paused ? 'Resume animation' : 'Pause animation';
      toggle.setAttribute('aria-label', toggle.title);
    });
    function sync() {
      if (reduced.matches) copy.remove();
      else list.after(copy);
    }
    reduced.addEventListener('change', sync);
    sync();
  }

  // Keep the HTML values for offline and script-free visits. Count the full
  // gallery, not just the three featured cards on the homepage.
  async function readProjectTotal() {
    const total = document.querySelector('[data-counter="projects"]');
    if (!total || location.protocol === 'file:') return;
    try {
      const response = await fetch('projects.html', { priority: 'low' });
      if (!response.ok) return;
      const template = document.createElement('template');
      template.innerHTML = await response.text();
      const count = template.content.querySelectorAll('.projects-grid .project-card').length;
      if (count) total.textContent = count;
    } catch {
      // The static total is still readable if the gallery cannot be fetched.
    }
  }

  showLoader();
  // Back/forward cache restores skip script initialization.
  window.addEventListener('pageshow', event => {
    if (event.persisted) showLoader();
  });
  const stack = document.querySelector('.stack');
  if (stack) {
    initStack(stack);
    const prompt = document.querySelector('.stack-prompt span');
    if (prompt) initTypewriter(stack, prompt);
  }

  const hero = document.querySelector('.hero');
  const metrics = document.querySelector('.metrics');
  const candidates = document.querySelectorAll(
    '.heading, .project-card, .service, .job, .skill-set, .about-list article, ' +
    '.process li, .cta > .container, .about-intro figure, #contactForm'
  );
  let stopMotion;
  let libraries;
  let projectTotal;
  const revealed = new WeakSet();

  // Draw a small signature under the last few letters. Anchoring to the
  // punctuation keeps it aligned when a heading wraps or switches language.
  function introducePage(gsap) {
    const dot = document.querySelector('main h1 .accent');
    if (!dot) return;
    const ink = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ink.classList.add('signature');
    ink.setAttribute('viewBox', '0 0 180 16');
    ink.setAttribute('aria-hidden', 'true');
    ink.innerHTML = '<path d="M3 12 Q84 -1 177 5 Q108 6 74 13" pathLength="1" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1" stroke-dashoffset="0"/>';
    dot.append(ink);

    // Only the artwork moves. Leave all first-screen text and controls readable.
    const timeline = gsap.timeline({
      defaults: { ease: 'power3.out', duration: 0.65 },
      // Return transform ownership to the CSS hover effects after the intro.
      onComplete() { this.revert(); }
    });
    timeline.from(ink.firstChild, { attr: { 'stroke-dashoffset': 1 }, ease: 'power2.inOut' }, 0);
    // Animate the moving part inside each illustration. Its parent SVG uses
    // a CSS transform for responsive positioning.
    const scenes = [
      ['.computer-art', { scale: 0.95, rotation: -2, y: 10 }],
      ['.about-intro img', { scale: 0.94, rotation: 3 }],
      ['.scene .pointer', { x: 42, y: 28 }],
      ['.scene .lid', { y: -26 }],
      ['.scene .badge', { scale: 1.35, rotation: -18, svgOrigin: '223 152' }],
      ['.scene .gear', { rotation: -135, svgOrigin: '224 147', duration: 1 }],
      ['#contactForm .illustration', { x: -24, y: 12, rotation: 10 }]
    ];
    for (const [selector, pose] of scenes) {
      const art = document.querySelector(selector);
      if (art && art.getBoundingClientRect().top < innerHeight) {
        timeline.from(art, { ease: 'back.out(1.5)', ...pose }, 0.1);
      }
    }
    const bug = document.querySelector('.sidekick svg');
    if (bug) {
      timeline.to(bug, { y: -10, rotation: -8, duration: 0.2, ease: 'power2.out' }, 0.36)
        .to(bug, { y: 0, rotation: 0, duration: 0.42, ease: 'bounce.out' }, '>');
    }
    return () => ink.remove();
  }

  function animate(gsap, ScrollTrigger) {
    const progress = document.createElement('span');
    progress.className = 'reading-progress';
    progress.setAttribute('aria-hidden', 'true');
    document.querySelector('.site-nav').append(progress);
    const page = gsap.context(() => {
      gsap.fromTo(progress, { scaleX: 0 }, {
        scaleX: 1, ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: true }
      });
      // Start under the outgoing preloader, even on a slow connection.
      const delay = Math.max(0, 0.78 - (performance.now() - loaderStarted) / 1000);
      gsap.delayedCall(delay, () => {
        if (scrollY < innerHeight / 2) page.add(() => introducePage(gsap));
      });
    });

    const targets = [...candidates].filter(element =>
      !revealed.has(element) && element.getBoundingClientRect().top >= innerHeight
    );
    const triggers = [];
    const active = new Set();
    function play(targets, vars) {
      const tween = gsap.from(targets, { ...vars, onComplete: () => active.delete(tween) });
      active.add(tween);
    }

    function reveal(elements) {
      if (!elements.length) return;
      elements.forEach(el => revealed.add(el));
      play(elements, {
        opacity: 0, y: 24, duration: 0.5, stagger: 0.065,
        ease: 'power3.out', clearProps: 'opacity,transform'
      });
      const plane = elements.find(el => el.matches('.cta > .container, #contactForm'))?.querySelector('.plane .illustration');
      if (plane) play(plane, {
        x: -26, y: 12, rotation: 9, duration: 0.68, delay: 0.1,
        ease: 'power2.out', clearProps: 'transform'
      });
    }

    // No CSS hiding: make an entrance only when a below-fold element crosses
    // the viewport edge. The content stays usable if either library fails.
    if (targets.length) {
      triggers.push(...ScrollTrigger.batch(targets, {
        start: 'top bottom',
        once: true,
        interval: 0.025,
        batchMax: 3,
        onEnter(batch) {
          if (reduced.matches) return;
          reveal(batch.filter(el => !revealed.has(el) && !el.hidden && !el.matches(':focus-within')));
        }
      }));
    }

    const desktop = matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)');
    let background;
    function parallax() {
      background?.scrollTrigger.kill();
      background?.revert();
      background = null;
      if (!desktop.matches) return;
      background = gsap.to(hero, {
        '--grid-offset': '32px', ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      });
    }
    if (hero) {
      parallax();
      desktop.addEventListener('change', parallax);
    }

    if (metrics && !revealed.has(metrics)) {
      triggers.push(ScrollTrigger.create({
        trigger: metrics, start: 'top 96%', once: true,
        async onEnter() {
          await projectTotal;
          if (reduced.matches || revealed.has(metrics)) return;
          revealed.add(metrics);
          const numbers = metrics.querySelectorAll('[data-counter]');
          play(numbers, {
            textContent: 0, snap: { textContent: 1 }, duration: 0.75,
            ease: 'power2.out', stagger: 0.08
          });
        }
      }));
    }

    // Filtering changes card positions without a scroll. Animate just the
    // visible results and finish any previous transition before measuring.
    function filterResults() {
      for (const tween of active) {
        if (tween.targets().some(el => el.matches('.project-card'))) tween.progress(1);
      }
      const cards = [...document.querySelectorAll('.projects-grid .project-card:not([hidden])')];
      const visible = cards.filter(card => {
        const rect = card.getBoundingClientRect();
        return rect.top < innerHeight && rect.bottom > 0;
      });
      ScrollTrigger.refresh();
      reveal(visible);
    }

    function toggleDialog(event) {
      const dialog = event.target;
      if (!dialog.matches('#terminal-modal, #projectModal')) return;
      if (!dialog.open) {
        gsap.getTweensOf(dialog).forEach(tween => tween.progress(1));
        return;
      }
      play(dialog, {
        y: 18, scale: 0.98, opacity: 0.5, duration: 0.28,
        ease: 'power3.out', clearProps: 'opacity,transform'
      });
    }

    document.addEventListener('toggle', toggleDialog, true);
    document.addEventListener('projects:filtered', filterResults);
    return () => {
      document.removeEventListener('toggle', toggleDialog, true);
      document.removeEventListener('projects:filtered', filterResults);
      page.revert();
      progress.remove();
      desktop.removeEventListener('change', parallax);
      background?.scrollTrigger.kill();
      background?.revert();
      triggers.forEach(trigger => trigger.kill());
      active.forEach(tween => tween.progress(1));
    };
  }

  // The local GSAP distributions are classic scripts. Download them in
  // parallel after load, executing the core before its plugin.
  function loadScript(name) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/js/vendor/' + name + '.min.js';
      script.async = false;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }

  async function syncMotion() {
    stopMotion?.();
    stopMotion = null;
    if (reduced.matches) return;
    try {
      libraries ??= Promise.all([loadScript('gsap'), loadScript('ScrollTrigger')]);
      await libraries;
    } catch {
      return;
    }
    if (reduced.matches || stopMotion) return;
    window.gsap.registerPlugin(window.ScrollTrigger);
    stopMotion = animate(window.gsap, window.ScrollTrigger);
  }

  window.addEventListener('load', () => {
    // Remember the initial viewport even if the visitor scrolls before GSAP loads.
    for (const element of candidates) {
      if (element.getBoundingClientRect().top < innerHeight) revealed.add(element);
    }
    projectTotal = readProjectTotal();
    reduced.addEventListener('change', syncMotion);
    syncMotion();
  }, { once: true });
})();

// Planes fly on hover. Activation opens the chat invitation in main.js.
for (const drawing of document.querySelectorAll('.sidekick, .plane')) {
  const quote = drawing.querySelector('.quip');
  const greeting = quote?.textContent;
  let timer;

  function react() {
    clearTimeout(timer);
    // A click after a hover should replay the gesture immediately.
    if (drawing.classList.contains('reacting')) {
      drawing.classList.remove('reacting');
      void drawing.offsetWidth;
    }
    drawing.classList.add('reacting');
    if (quote) quote.textContent = drawing.dataset.reply;
    timer = setTimeout(() => {
      drawing.classList.remove('reacting');
      if (quote) quote.textContent = greeting;
    }, 2600);
  }

  if (quote) {
    drawing.disabled = false;
    drawing.addEventListener('click', react);
  }
  drawing.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') react();
  });
}
