'use strict';

// A small portfolio command palette. Input is always treated as plain text.
(() => {
  const dialog = document.getElementById('terminal-modal');
  const input = dialog.querySelector('#terminal-input');
  const log = dialog.querySelector('#terminal-log');
  const viewport = dialog.querySelector('.terminal-body');
  const greeting = 'I’m Bug. Type “bug” for a page tip or “surprise” for a project.';
  const guide = createBugNote(greeting);
  dialog.querySelector('.terminal-top').after(guide);
  const mascot = document.createElement('button');
  mascot.type = 'button';
  mascot.title = 'Get a page tip from Bug';
  mascot.setAttribute('aria-label', mascot.title);
  mascot.append(guide.querySelector('svg'));
  mascot.addEventListener('click', () => run('bug'));
  guide.prepend(mascot);
  const guideText = guide.querySelector('span');
  guideText.setAttribute('role', 'status');
  const pageTips = {
    'page-index': ['The computer opens this terminal. Ctrl or ⌘ + K works on every page.', 'Try the computer', '#hero'],
    'page-projects': ['GymPulse started as an HTML prototype. See where it landed.', 'Find GymPulse', '#gympulse'],
    'page-about': ['Curious how Harsh runs GymPulse? Look for Deployment.', 'How I work', '#how-i-work'],
    'page-skills': ['Project links under each stack show where Harsh used it.', 'Explore the stack', '#skills-grid'],
    'page-services': ['There are five steps. Testing makes me nervous.', 'Development process', '#process'],
    'page-experience': ['Look for the subscription billing work on GymPulse.', 'Work highlights', '#highlights'],
    'page-contact': ['Tap the paper plane for WhatsApp. I’ll bring the envelope.', 'Send a message', '#contactForm']
  };
  const picks = [
    ['GymPulse', 'gympulse', 'From a prototype to a gym SaaS.'],
    ['SmartHub', 'stackshooter', 'A business page builder inside StackShooter.'],
    ['StackStay', 'stackstay', 'Explore a hostel management prototype.'],
    ['The Aviyaan', 'aviyaan', 'A resort website with a Django blog.'],
    ['GymPulse Prototype', 'demo-9', 'Meet the early frontend before the SaaS.'],
    ['Bike Expense Tracker', 'demo-13', 'Fuel, servicing and mods in one demo.']
  ];
  let lastPick;
  const history = [];
  let cursor = 0;

  function print(text, className = '') {
    const line = document.createElement('div');
    line.className = className;
    line.textContent = text;
    log.append(line);
  }
  function link(label, href) {
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.textContent = label + ' ↗';
    log.append(anchor, document.createElement('br'));
  }
  function profile() {
    print('Harsh Pandey · Full Stack Developer\nLucknow, India · 3+ years of experience');
    link('About me', 'about.html');
  }
  function stack() {
    print('Django, Python, PHP, Next.js, TypeScript, React, PostgreSQL, SQLite, MySQL, Nginx and PM2');
    link('Technical skills', 'skills.html');
  }
  function showProjects() {
    link('GymPulse · Early access', 'projects.html#gympulse');
    link('StackShooter + SmartHub · Live', 'projects.html#stackshooter');
    link('StackStay · Frontend demo', 'projects.html#stackstay');
    link('All projects', 'projects.html');
  }

  const commands = {
    bug() {
      const page = Object.keys(pageTips).find(key => document.body.classList.contains(key));
      const [tip, label, href] = pageTips[page] || [greeting, 'Explore projects', 'projects.html'];
      guideText.textContent = tip;
      link(label, href);
    },
    surprise() {
      const choices = picks.filter(pick => pick !== lastPick);
      lastPick = choices[Math.floor(Math.random() * choices.length)];
      const [name, id, hint] = lastPick;
      guideText.textContent = hint;
      link('Bug’s pick · ' + name, 'projects.html#' + id);
    },
    help() {
      print('Commands\n' + Object.keys(commands).join('  '));
      print('↑ ↓ for command history · Esc to close');
    },
    about: profile,
    whoami: profile,
    projects: showProjects,
    skills: stack,
    stack,
    experience() {
      print('The Aviyaan · Mar 2024 – Present\nDigital Software Sewa · Jan 2023 – Feb 2024');
      link('Work history', 'experience.html');
    },
    achievements() {
      print('Built GymPulse with Next.js and deployed it on a VPS.\nBuilt the Django blog for The Aviyaan.');
      link('Work highlights', 'experience.html');
    },
    services() {
      print('Web apps, SaaS, e-commerce, payments, deployment, SEO and maintenance');
      link('Explore services', 'services.html');
    },
    contact() {
      const email = document.querySelector('footer a[href^="mailto:"]');
      link(email.textContent.trim(), email.href);
      link('Send a message', 'contact.html');
    },
    github: () => link('GitHub', document.querySelector('footer [aria-label="GitHub"]').href),
    linkedin: () => link('LinkedIn', document.querySelector('footer [aria-label="LinkedIn"]').href),
    resume: () => link('View résumé', 'assets/resume/harsh-resume.pdf'),
    clear: () => log.replaceChildren(),
    exit: () => dialog.close()
  };

  const replies = {
    help: 'Type a command below. Use ↑ to bring back the last one.',
    projects: 'Open a project card for details and a tip from me.',
    contact: 'Prefer WhatsApp? Try the paper plane on the contact page.',
    services: 'Tell Harsh which task takes up most of your time.',
    resume: 'That’s Harsh’s résumé. Mine is mostly bug reports.',
    clear: greeting
  };

  function run(value) {
    const command = value.trim().toLowerCase();
    if (!command) return;
    history.push(command);
    cursor = history.length;
    print('~ $ ' + command, 'command');
    if (Object.hasOwn(commands, command)) {
      if (!['bug', 'surprise'].includes(command)) {
        guideText.textContent = replies[command] || 'Try “surprise” for a project pick.';
      }
      commands[command]();
    } else {
      const match = Object.keys(commands).find(key => key.startsWith(command.slice(0, 3)));
      guideText.textContent = match ? 'Did you mean “' + match + '”?' : 'I’m a bug, not a shell. Try “help”.';
      print('Unknown command. Type help to see the list.');
    }
    input.value = '';
    if (dialog.open) input.focus({ preventScroll: true });
    viewport.scrollTop = viewport.scrollHeight;
  }
  print('Welcome to Harsh’s terminal. Type help or pick a shortcut.');
  for (const command of ['bug', 'surprise', 'help', 'projects', 'skills', 'resume', 'contact']) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = command;
    button.addEventListener('click', () => run(command));
    dialog.querySelector('#shortcuts').append(button);
  }
  dialog.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    run(input.value);
  });
  input.addEventListener('keydown', event => {
    if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    cursor = Math.max(0, Math.min(history.length, cursor + (event.key === 'ArrowUp' ? -1 : 1)));
    input.value = history[cursor] || '';
  });
  for (const button of document.querySelectorAll('[data-terminal]')) {
    button.addEventListener('click', () => dialog.showModal());
  }
  document.addEventListener('bug:guide', () => {
    if (document.querySelector('dialog[open]')) return;
    dialog.showModal();
    run('bug');
  });
  dialog.addEventListener('click', event => {
    if (event.target.closest('a')) dialog.close();
  });
  document.addEventListener('keydown', event => {
    if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
    event.preventDefault();
    if (dialog.open) dialog.close();
    else if (!document.querySelector('dialog[open]')) dialog.showModal();
  });
})();
