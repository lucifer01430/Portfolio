'use strict';

// A small portfolio command palette. Input is always treated as plain text.
(() => {
  const dialog = document.getElementById('terminal-modal');
  const input = dialog.querySelector('#terminal-input');
  const log = dialog.querySelector('#terminal-log');
  const viewport = dialog.querySelector('.terminal-body');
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
      link(email.textContent, email.href);
      link('Send a message', 'contact.html');
    },
    github: () => link('GitHub', document.querySelector('footer [aria-label="GitHub"]').href),
    linkedin: () => link('LinkedIn', document.querySelector('footer [aria-label="LinkedIn"]').href),
    resume: () => link('View résumé', 'assets/resume/harsh-resume.pdf'),
    clear: () => log.replaceChildren(),
    exit: () => dialog.close()
  };

  function run(value) {
    const command = value.trim().toLowerCase();
    if (!command) return;
    history.push(command);
    cursor = history.length;
    print('~ $ ' + command, 'command');
    if (Object.hasOwn(commands, command)) commands[command]();
    else print('Unknown command. Type help to see the list.');
    input.value = '';
    if (dialog.open) input.focus({ preventScroll: true });
    viewport.scrollTop = viewport.scrollHeight;
  }
  print('Welcome to Harsh’s terminal. Type help or pick a shortcut.');
  for (const command of ['help', 'projects', 'skills', 'resume', 'contact']) {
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
