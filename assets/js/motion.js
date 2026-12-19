'use strict';

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function showLoader() {
    if (reduced.matches || document.readyState === 'complete') return;
    try {
      if (sessionStorage.getItem('hp-intro')) return;
      sessionStorage.setItem('hp-intro', 'seen');
    } catch {
      // Without storage there is no reliable way to show it only once.
      return;
    }

    const overlay = document.createElement('div');
    overlay.className = 'preloader';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = `
      <div class="boot-logo">
        <svg viewBox="0 0 120 104">
          <use href="assets/img/bug.svg#bug"></use>
          <use href="assets/img/bug.svg#eyes"></use>
          <use href="assets/img/bug.svg#wave"></use>
        </svg>
        <span>HP<span class="accent">.</span></span>
      </div>`;
    const remove = () => overlay.remove();
    const fade = () => {
      if (!overlay.isConnected || overlay.classList.contains('done')) return;
      overlay.classList.add('done');
      setTimeout(remove, 640);
    };
    overlay.addEventListener('animationend', event => {
      if (event.animationName === 'loader-out') remove();
    });
    reduced.addEventListener('change', remove, { once: true });
    window.addEventListener('load', fade, { once: true });
    window.addEventListener('pagehide', remove, { once: true });
    setTimeout(fade, 320);
    setTimeout(remove, 940);
    document.body.prepend(overlay);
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
  const stack = document.querySelector('.stack');
  if (stack) initStack(stack);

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
