'use strict';

// The head script restores an explicit choice before the first paint.
const themeButton = document.getElementById('themeToggle');
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
}

applyTheme(document.documentElement.dataset.theme === 'dark');
themeButton.addEventListener('click', () => {
  applyTheme(document.documentElement.dataset.theme !== 'dark');
  try {
    localStorage.setItem('portfolio-theme', document.documentElement.dataset.theme);
  } catch {
    // Private browsing may only allow a per-page choice.
  }
});
window.addEventListener('storage', event => {
  if (event.key === 'portfolio-theme') applyTheme(event.newValue === 'dark');
});
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  try {
    applyTheme(localStorage.getItem('portfolio-theme') === 'dark');
  } catch {
    // Keep the restored page's current theme.
  }
});

const menuButton = document.getElementById('navHamburger');
const nav = document.getElementById('navLinks');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  if (open) nav.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
matchMedia('(max-width: 1010px)').addEventListener('change', () => setMenu(false));

// Keep the header navigation as the source for page names and current links.
function initMobileTabs() {
  const phone = matchMedia('(max-width: 767px)');
  const tabs = document.createElement('nav');
  tabs.className = 'mobile-tabs';
  tabs.setAttribute('aria-label', 'Main navigation');
  const sheet = document.createElement('dialog');
  sheet.id = 'more-sheet';
  sheet.setAttribute('aria-labelledby', 'more-heading');

  const icon = name => `<svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#${name}"></use></svg>`;
  function pageLink(file, symbol, label) {
    const source = document.querySelector(`#navbar a:not(.brand)[href="${file}.html"]`);
    const link = source.cloneNode(false);
    link.removeAttribute('class');
    link.innerHTML = icon(symbol);
    link.append(label || source.textContent);
    return link;
  }

  const more = document.createElement('button');
  more.type = 'button';
  more.id = 'more-tabs';
  more.setAttribute('aria-haspopup', 'dialog');
  more.setAttribute('aria-controls', sheet.id);
  more.innerHTML = `
    <svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>
    </svg>More`;
  tabs.append(pageLink('index', 'home'), pageLink('projects', 'panels-top-left'),
    pageLink('skills', 'layers'), pageLink('contact', 'mail', 'Contact'), more);

  sheet.innerHTML = `
    <div class="sheet-heading">
      <h2 id="more-heading">More</h2>
      <button type="button" class="icon-btn" data-close aria-label="Close menu">${icon('x')}</button>
    </div>
    <a href="assets/resume/harsh-resume.pdf" download>${icon('download')}Download résumé</a>`;
  sheet.lastElementChild.before(pageLink('about', 'user'), pageLink('experience', 'briefcase'),
    pageLink('services', 'wrench'));
  if (sheet.querySelector('[aria-current]')) more.classList.add('current-section');
  const active = tabs.querySelector('[aria-current], .current-section');
  active?.insertAdjacentHTML('beforeend', '<img class="tab-bug" src="assets/favicon/favicon.svg" alt="" width="26" height="26">');

  more.addEventListener('click', () => sheet.showModal());
  sheet.addEventListener('click', event => {
    if (event.target.closest('a')) sheet.close();
  });
  document.getElementById('navbar').after(tabs, sheet);
  phone.addEventListener('change', () => {
    setMenu(false);
    if (sheet.open) sheet.close();
  });
}

initMobileTabs();

// The plane remains a direct WhatsApp link without JavaScript.
function initChat(plane) {
  const dialog = document.createElement('dialog');
  dialog.id = 'chat-dialog';
  dialog.setAttribute('aria-labelledby', 'chat-question');
  dialog.setAttribute('aria-describedby', 'chat-note');
  dialog.innerHTML = `
    <button type="button" class="icon-btn" data-close aria-label="Close chat invitation">
      <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#x"></use></svg>
    </button>
    <svg class="chat-mascot" viewBox="0 0 206 120" aria-hidden="true">
      <path d="M22 47v12m-6-6h12m145 29v10m-5-5h10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M148 21q1 11 11 12-10 1-11 12-1-11-11-12 10-1 11-12M48 76q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9" fill="var(--orange)"/>
      <g transform="translate(43 10)">
        <use href="assets/img/bug.svg#bug" width="120" height="104"></use>
        <use class="invite" href="assets/img/bug.svg#wink" width="120" height="104"></use>
        <use class="invite" href="assets/img/bug.svg#letter" width="120" height="104"></use>
        <use class="protest" href="assets/img/bug.svg#grumpy" width="120" height="104"></use>
      </g>
    </svg>
    <h2 id="chat-question">
      <span class="invite">Want to chat <br>with Harsh<span class="accent">?</span></span>
      <span class="protest" lang="hi-Latn">Arre bhai<span class="accent">!</span></span>
    </h2>
    <p id="chat-note">
      <span class="invite">Both buttons open WhatsApp.</span>
      <span class="protest" lang="hi-Latn">Itna issue hai toh Harsh se WhatsApp pe baat kar lo. Mujhe baar-baar ungli mat karo!</span>
    </p>
    <div class="chat-actions">
      <a class="btn secondary">Yes</a>
      <a class="btn primary">For sure!
        <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#send"></use></svg>
      </a>
    </div>`;
  for (const link of dialog.querySelectorAll('a')) {
    link.href = plane.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.addEventListener('click', () => dialog.close());
  }
  document.body.append(dialog);

  function openChat(trigger) {
    const origin = trigger.getBoundingClientRect();
    dialog.classList.toggle('poked', trigger !== plane);
    dialog.style.setProperty('--flight-x', origin.left + origin.width / 2 - innerWidth / 2 + 'px');
    dialog.style.setProperty('--flight-y', origin.top + origin.height / 2 - innerHeight / 2 + 'px');
    dialog.showModal();
  }

  plane.setAttribute('aria-haspopup', 'dialog');
  plane.addEventListener('click', event => {
    event.preventDefault();
    openChat(plane);
  });

  const bug = document.querySelector('.sidekick');
  let taps = [];
  bug?.addEventListener('click', () => {
    const now = performance.now();
    taps = taps.filter(time => now - time < 4000);
    taps.push(now);
    if (taps.length === 3) {
      taps = [];
      openChat(bug);
    }
  });
}

const plane = document.querySelector('.plane');
if (plane && typeof HTMLDialogElement !== 'undefined') initChat(plane);

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}

// The same little guide appears beside cards, in dialogs and on the contact form.
function createBugNote(message, prop = 'wave') {
  const note = document.createElement('span');
  note.className = 'bug-note';
  note.innerHTML = `
    <svg viewBox="0 0 120 104" aria-hidden="true">
      <use href="assets/img/bug.svg#bug"></use>
      <use href="assets/img/bug.svg#eyes"></use>
      <use href="assets/img/bug.svg#${prop}"></use>
    </svg>
    <span></span>`;
  note.querySelector('span').textContent = message;
  return note;
}

// Touch users can expand tips on cards that don't already open a project dialog.
for (const card of document.querySelectorAll('[data-bug-tip]:not([data-project])')) {
  const details = document.createElement('details');
  details.className = 'bug-disclosure';
  const label = document.createElement('summary');
  label.append(createBugNote('Bug tip'));
  details.append(label, document.createTextNode(card.dataset.bugTip));
  card.append(details);
  if (!card.querySelector('a')) card.tabIndex = 0;
  card.setAttribute('aria-description', card.dataset.bugTip);
}

// Keep a single source for each card's description, role, tags and links.
function initProjects(dialog) {
  const cards = document.querySelectorAll('[data-project]');
  const filters = document.querySelectorAll('[data-filter]');
  const count = document.getElementById('project-count');
  function filterProjects(category) {
    let visible = 0;
    for (const card of cards) {
      card.hidden = category !== 'all' && card.dataset.category !== category;
      if (!card.hidden) visible++;
    }
    for (const button of filters) {
      const active = button.dataset.filter === category;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }
    count.textContent = visible + (visible === 1 ? ' project' : ' projects');
    document.dispatchEvent(new Event('projects:filtered'));
  }
  for (const button of filters) {
    button.addEventListener('click', () => filterProjects(button.dataset.filter));
  }

  function openCard(card) {
    const title = document.createElement('h2');
    title.id = 'project-title';
    title.textContent = card.querySelector('.project-card-title').textContent.trim();
    const clone = selector => card.querySelector(selector).cloneNode(true);
    const details = Array.from(card.querySelectorAll('.project-card-desc'), p => p.cloneNode(true));
    const note = createBugNote(card.dataset.bugTip, 'flag');
    const related = {
      gympulse: ['demo-9', 'GymPulse Prototype'],
      kips: ['demo-6', 'KIPS Hospital Template']
    }[card.id];
    if (related) {
      const [id, label] = related;
      const anchor = document.createElement('a');
      anchor.className = 'inline-link';
      anchor.href = document.getElementById(id) ? '#' + id : 'projects.html#' + id;
      anchor.textContent = label;
      const [before, after] = card.dataset.bugTip.split(label);
      note.querySelector('span').replaceChildren(before, anchor, after);
    }
    dialog.querySelector('.modal-body').replaceChildren(
      clone('.project-meta'), title, ...details, clone('.tags'), note, clone('.project-card-footer')
    );
    card.querySelector('button').focus({ preventScroll: true });
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  for (const card of cards) {
    card.addEventListener('click', event => {
      if (event.target.closest('a')) return;
      const selection = window.getSelection();
      if (event.detail && !selection.isCollapsed && card.contains(selection.anchorNode)) return;
      openCard(card);
    });
  }
  // A prototype may link to a card hidden by the current category.
  function revealCard(hash) {
    const target = document.getElementById(hash.slice(1));
    if (!target?.matches('[data-project]')) return;
    if (dialog.open) dialog.close();
    if (target.hidden) filterProjects('all');
    target.querySelector('button').focus({ preventScroll: true });
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link) revealCard(link.hash);
  });
  window.addEventListener('hashchange', () => revealCard(location.hash));
}
const projectDialog = document.getElementById('projectModal');
if (projectDialog) initProjects(projectDialog);

const copyEmail = document.getElementById('copy-email');
copyEmail?.addEventListener('click', async () => {
  const address = document.querySelector('.contact-info a[href^="mailto:"]').textContent;
  const status = document.getElementById('copy-status');
  try {
    await navigator.clipboard.writeText(address);
    copyEmail.classList.add('copied');
    status.textContent = 'Email address copied.';
    setTimeout(() => {
      copyEmail.classList.remove('copied');
      status.textContent = '';
    }, 2500);
  } catch {
    status.textContent = 'Select the email address above to copy it.';
  }
});

const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const guide = createBugNote('Tell Harsh what you’d like to build.', 'letter');
  const hint = guide.querySelector('span');
  const tips = {
    name: 'What should Harsh call you?',
    email: 'Use an inbox you check often.',
    phone: 'Include your country code.',
    budget: 'Still deciding? Skip this one.',
    subject: 'A short project title works here.',
    message: 'Who is it for, and what should it do?'
  };
  contactForm.querySelector('h2').after(guide);
  hint.setAttribute('role', 'status');
  contactForm.addEventListener('focusin', event => {
    if (Object.hasOwn(tips, event.target.name)) hint.textContent = tips[event.target.name];
  });
  contactForm.addEventListener('reset', () => {
    hint.textContent = 'That’s my cue to deliver the mail!';
  });
}
contactForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const button = contactForm.querySelector('[type="submit"]');
  if (button.disabled) return;
  const label = button.querySelector('span');
  const status = document.getElementById('form-status');
  button.disabled = true;
  label.textContent = 'Sending…';
  status.textContent = '';
  status.classList.remove('error');
  try {
    const response = await fetch(contactForm.action, {
      method: 'POST',
      body: new FormData(contactForm),
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(20000)
    });
    if (!response.ok) throw new Error('Form submission failed');
    status.textContent = 'Thanks! Your message has been sent.';
    contactForm.reset();
  } catch {
    status.classList.add('error');
    status.textContent = 'I couldn’t confirm delivery. Please try again or email me directly.';
  } finally {
    button.disabled = false;
    label.textContent = 'Send message';
  }
});
