'use strict';

(() => {
  // One guide handles both static cards and controls added later by the dialogs.
  const destinations = {
    'index.html': 'Back to Harsh’s home base.',
    'about.html': 'Meet the human behind the code.',
    'projects.html': 'Explore the builds. I’ll point out the details.',
    'skills.html': 'See where Harsh uses each tool.',
    'experience.html': 'Follow Harsh’s path from PHP to Django.',
    'services.html': 'Find the right service for your idea.',
    'contact.html': 'Tell Harsh about your project.'
  };
  const shortcuts = {
    bug: 'Get a tip about this page.',
    surprise: 'Let me pick a project for you.',
    help: 'See every command I know.',
    projects: destinations['projects.html'],
    skills: destinations['skills.html'],
    resume: 'Open Harsh’s résumé.',
    contact: 'Get Harsh’s email and contact link.'
  };

  function messageFor(target) {
    if (target.matches('[data-bug-tip]')) return target.dataset.bugTip;
    if (target.matches('[data-terminal]')) return 'Try my terminal. Type “bug” for a tip.';
    if (target.matches('[data-close]')) return 'Close this window. Esc works too.';
    if (target.matches('[download]')) return 'Take Harsh’s résumé with you.';
    if (target.matches('.plane')) return 'Fly this over to WhatsApp.';
    if (target.matches('.stack-toggle')) return target.title;
    if (target.matches('.filter-btn')) {
      return target.dataset.filter === 'all' ? 'Bring back all the projects.' : 'Show just this category.';
    }
    if (target.closest('.project-card-title')) return target.closest('[data-project]').dataset.bugTip;
    if (target.closest('#shortcuts')) return shortcuts[target.textContent];
    if (target.closest('#terminal-form')) return 'Run the command. Enter works too.';
    if (target.closest('#terminal-modal') && target.matches('button')) return shortcuts.bug;
    if (target.closest('#contactForm') && target.type === 'submit') return 'Send your message to Harsh.';
    if (target.closest('#bug-check-in')) {
      if (target.matches('[data-dismiss]')) return 'I’ll let you explore.';
      if (target.matches('button')) return 'I’ll show you a shortcut for this page.';
    }
    switch (target.id) {
      case 'languageToggle': return document.documentElement.lang === 'en' ? 'Hinglish mein padhein?' : 'Back to English?';
      case 'themeToggle': return target.title;
      case 'copy-email': return 'Copy the email address in one tap.';
      case 'more-tabs': return 'Explore all the pages.';
      case 'navHamburger': return target.getAttribute('aria-expanded') === 'true' ? 'Close the menu.' : 'Explore all the pages.';
    }
    const href = target.getAttribute('href') || '';
    if (href === '#top') return 'Going up!';
    if (href === '#main') return 'Skip straight to the page content.';
    if (href.startsWith('mailto:')) return 'Open your email app to write to Harsh.';
    if (href.startsWith('tel:')) return 'Call Harsh on this number.';
    if (href.startsWith('https://wa.me/')) return 'Open a WhatsApp chat with Harsh.';
    if (href.endsWith('.pdf')) return shortcuts.resume;
    if (href.includes('#')) return 'Jump straight to this section.';
    if (destinations[href]) return destinations[href];
    if (target.matches('.view-btn')) return 'Take a look in a new tab.';
    if (target.hostname === 'github.com') return 'See Harsh’s code on GitHub.';
    if (target.hostname === 'www.linkedin.com') return 'Connect with Harsh on LinkedIn.';
    if (target.hostname === 'youtube.com') return 'Watch Harsh’s videos on YouTube.';
    return target.getAttribute('aria-label') || target.textContent.trim();
  }

  const hint = createBugNote('');
  hint.classList.add('bug-hint');
  hint.hidden = true;
  hint.setAttribute('aria-hidden', 'true');
  // Manual popovers also work above a modal without taking keyboard focus.
  if (hint.showPopover) hint.popover = 'manual';
  document.body.append(hint);
  let current, delay, expiry;
  function hide() {
    clearTimeout(delay);
    clearTimeout(expiry);
    if (hint.hidePopover && hint.matches(':popover-open')) hint.hidePopover();
    hint.hidden = true;
    current = null;
  }

  function show(target, touch = false) {
    if (current === target) return;
    hide();
    if (!target || target.matches('.sidekick, :disabled')) return;
    current = target;
    const message = messageFor(target);
    delay = setTimeout(() => {
      if (!target.getClientRects().length || target.closest('dialog') !== document.querySelector('dialog[open]')) return;
      const box = target.getBoundingClientRect();
      const edge = target.closest('header, dialog') ? 8 : document.querySelector('.site-nav').getBoundingClientRect().bottom + 6;
      if (box.bottom <= edge || box.top >= innerHeight) return;

      const local = document.documentElement.lang === 'hi-Latn';
      hint.querySelector('span').textContent = local ? hinglishMessages[message] || message : message;
      if (!hint.showPopover) (target.closest('dialog') || document.body).append(hint);
      hint.hidden = false;
      hint.showPopover?.();
      const x = box.left + (box.width - hint.offsetWidth) / 2;
      const above = box.top - hint.offsetHeight - 9;
      const below = box.bottom + 9;
      const bottom = innerHeight - hint.offsetHeight - 8;
      const top = above >= edge ? above : below <= bottom ? below : edge;
      hint.style.left = Math.max(12, Math.min(x, innerWidth - hint.offsetWidth - 12)) + 'px';
      hint.style.top = Math.max(8, Math.min(top, bottom)) + 'px';
      if (touch) expiry = setTimeout(hide, 1450);
    }, touch ? 100 : 300);
  }

  const selector = 'a[href], button, [data-bug-tip]';
  function hover(event) {
    if (event.pointerType === 'mouse' && !event.buttons) show(event.target.closest(selector));
  }
  document.addEventListener('pointerover', hover);
  document.addEventListener('pointermove', hover);
  document.addEventListener('pointerout', event => {
    if (event.pointerType === 'mouse' && current && !current.contains(event.relatedTarget)) hide();
  });
  document.addEventListener('pointerdown', event => {
    hide();
    if (event.pointerType !== 'mouse') show(event.target.closest('a[href], button'), true);
  });
  document.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) show(event.target.closest(selector));
  });
  document.addEventListener('focusout', hide);
  document.addEventListener('close', hide, true);
  document.addEventListener('projects:filtered', hide);
  window.addEventListener('resize', hide);
  window.addEventListener('pagehide', hide);
  window.addEventListener('scroll', () => {
    hide();
    const focus = document.activeElement;
    if (focus.matches(':focus-visible')) show(focus.closest(selector));
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') hide();
  });

  // Count only time on a visible page. One invitation per tab session.
  const idleMs = 90_000;
  const storageKey = 'portfolio-bug-check-in';
  let timer, lastActivity, panel;
  function alreadyOffered() {
    try {
      return sessionStorage.getItem(storageKey) === 'seen';
    } catch {
      return false;
    }
  }

  function dismiss() {
    if (!panel) return;
    hide();
    panel.remove();
  }

  function offerHelp() {
    if (document.hidden || panel || alreadyOffered()) return;
    const remaining = idleMs - (Date.now() - lastActivity);
    if (remaining > 0) {
      timer = setTimeout(offerHelp, remaining);
      return;
    }
    if (document.querySelector('dialog[open], .nav-links.open, #contactForm:focus-within, #contactForm button:disabled')) {
      timer = setTimeout(offerHelp, idleMs);
      return;
    }

    hide();
    panel = document.createElement('aside');
    panel.id = 'bug-check-in';
    panel.setAttribute('aria-labelledby', 'bug-question');
    panel.innerHTML = `
      <button type="button" class="icon-btn" data-dismiss aria-label="Dismiss help">
        <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#x"></use></svg>
      </button>
      <div role="status">
        <h2 id="bug-question">Need a hand?</h2>
        <p>I can show you around, or you can ask Harsh directly.</p>
      </div>
      <div class="bug-options">
        <button type="button" class="btn primary">Show me around</button>
        <a class="btn secondary" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      </div>`;
    const mascot = createBugNote('', 'coffee').querySelector('svg');
    panel.querySelector('[role="status"]').prepend(mascot);
    panel.querySelector('a').href = document.querySelector('.plane').href;
    panel.querySelector('[data-dismiss]').addEventListener('click', dismiss);
    panel.querySelector('a').addEventListener('click', dismiss);
    panel.querySelector('.primary').addEventListener('click', () => {
      dismiss();
      document.dispatchEvent(new Event('bug:guide'));
    });
    document.body.append(panel);
    try {
      sessionStorage.setItem(storageKey, 'seen');
    } catch {
      // With storage disabled the invitation still appears only once on this page.
    }
  }

  function activity(event) {
    lastActivity = Date.now();
    if (panel?.isConnected && (event.key === 'Escape' ||
      (event.type === 'pointerdown' && !panel.contains(event.target)))) dismiss();
  }
  function restart() {
    clearTimeout(timer);
    if (document.hidden || panel || alreadyOffered()) return;
    lastActivity = Date.now();
    timer = setTimeout(offerHelp, idleMs);
  }
  for (const type of ['pointermove', 'pointerdown', 'keydown', 'input', 'focusin', 'scroll', 'wheel']) {
    document.addEventListener(type, activity, { passive: true, capture: true });
  }
  document.addEventListener('visibilitychange', restart);
  document.addEventListener('toggle', event => {
    if (event.target.matches('dialog[open]')) dismiss();
  }, true);
  window.addEventListener('pagehide', () => {
    clearTimeout(timer);
    dismiss();
  });
  window.addEventListener('pageshow', restart);
})();
