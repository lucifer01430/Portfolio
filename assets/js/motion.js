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

  function showLoader() {
    if (reduced.matches) return;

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

  function animate(gsap, ScrollTrigger) {
    const targets = [...candidates].filter(element =>
      !revealed.has(element) && element.getBoundingClientRect().top >= innerHeight
    );
    const triggers = [];
    const active = new Set();
    function play(targets, vars) {
      const tween = gsap.from(targets, { ...vars, onComplete: () => active.delete(tween) });
      active.add(tween);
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
          const visible = batch.filter(el => !el.hidden && !el.matches(':focus-within'));
          if (!visible.length) return;
          visible.forEach(el => revealed.add(el));
          play(visible, {
            opacity: 0, y: 24, duration: 0.42, stagger: 0.065,
            ease: 'power2.out', clearProps: 'opacity,transform'
          });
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

    const refresh = () => ScrollTrigger.refresh();
    document.addEventListener('projects:filtered', refresh);
    return () => {
      document.removeEventListener('projects:filtered', refresh);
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
    if (reduced.matches || (!hero && [...candidates].every(el => revealed.has(el)))) return;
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
