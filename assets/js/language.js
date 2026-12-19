'use strict';

(() => {
  const key = 'portfolio-language';
  const root = document.documentElement;
  const attributes = ['alt', 'title', 'placeholder', 'aria-label', 'aria-description'];
  const originals = new WeakMap();
  const control = document.createElement('div');
  control.className = 'language';
  control.innerHTML = `
    <button type="button" id="languageToggle">
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
           stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5"/>
        <ellipse cx="12" cy="12" rx="4" ry="9.5"/>
        <path d="M3 9h18M3 15h18"/>
      </svg>
      <span></span>
    </button>`;
  const button = control.querySelector('button');
  const tip = createBugNote('');
  tip.setAttribute('aria-hidden', 'true');
  control.append(tip);
  document.getElementById('themeToggle').after(control);

  function translateLine(line) {
    if (line.endsWith(' ↗')) return translateLine(line.slice(0, -2)) + ' ↗';
    if (/^\d+ projects?$/.test(line)) return 'Kul ' + line;
    if (line.startsWith('Bug’s pick · ')) return line.replace('Bug’s pick', 'Bug ki pasand');
    const suggestion = line.match(/^Did you mean “(.+)”\?$/);
    if (suggestion) return 'Kya aapka matlab “' + suggestion[1] + '” tha?';
    return Object.hasOwn(hinglishMessages, line) ? hinglishMessages[line] : line;
  }

  // Retain the exact source string, including whitespace around inline links.
  // A new status message can replace the previous value on the same element.
  function renderValue(node, hinglish) {
    const value = node.nodeValue;
    const previous = originals.get(node);
    if (previous && previous.translation === value) {
      if (!hinglish) {
        node.nodeValue = previous.source;
        originals.delete(node);
      }
      return;
    }
    if (!hinglish || !value.trim()) return;
    const text = value.trim();
    const translation = node.parentElement?.closest('#terminal-log')
      ? text.split('\n').map(translateLine).join('\n')
      : translateLine(text.replace(/\s+/g, ' '));
    if (translation === text || translation === text.replace(/\s+/g, ' ')) return;
    const result = value.replace(text, () => translation);
    originals.set(node, { source: value, translation: result });
    node.nodeValue = result;
  }

  function render(node, hinglish) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!node.parentElement?.closest('script, style, .command, #shortcuts, [data-counter]')) {
        renderValue(node, hinglish);
      }
    } else if (node.nodeType === Node.ELEMENT_NODE && node !== control) {
      for (const name of attributes) {
        const attr = node.getAttributeNode(name);
        if (attr) renderValue(attr, hinglish);
      }
      for (const child of node.childNodes) render(child, hinglish);
    }
  }

  // Localize new dialog content, Bug replies, and form/terminal
  // messages. Never rebuild the page or touch typed values or command input.
  const updates = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') {
        const attr = record.target.getAttributeNode(record.attributeName);
        if (attr) renderValue(attr, true);
      } else {
        for (const node of record.addedNodes) render(node, true);
      }
    }
  });

  // The browser's native validation language can differ from the page language.
  const form = document.getElementById('contactForm');
  const required = {
    name: 'Apna naam likho.',
    email: 'Apna email address likho.',
    phone: 'Apna mobile number likho.',
    message: 'Apna message likho.'
  };
  function clearErrors() {
    if (!form) return;
    for (const name of Object.keys(required)) form.elements.namedItem(name).setCustomValidity('');
  }
  form?.addEventListener('invalid', ({ target }) => {
    if (root.lang !== 'hi-Latn') return;
    if (target.validity.valueMissing) target.setCustomValidity(required[target.name] || 'Ye field bharo.');
    else if (target.validity.typeMismatch) target.setCustomValidity('Sahi email address likho, jaise you@example.com.');
  }, true);
  form?.addEventListener('input', event => event.target.setCustomValidity(''));
  form?.addEventListener('reset', clearErrors);

  function apply(language) {
    const hinglish = language === 'hi-Latn';
    updates.disconnect();
    clearErrors();
    root.lang = hinglish ? 'hi-Latn' : 'en';
    button.lang = hinglish ? 'en' : 'hi-Latn';
    button.querySelector('span').textContent = hinglish ? 'English' : 'Hinglish';
    button.setAttribute('aria-label', hinglish ? 'Switch to English' : 'Hinglish mein padho');
    tip.querySelector('span').textContent = hinglish ? 'Back to English?' : 'Hinglish mein padhein?';
    tip.lang = button.lang;
    render(document.querySelector('title'), hinglish);
    render(document.body, hinglish);
    if (hinglish) {
      updates.observe(document.body, { subtree: true, childList: true, attributeFilter: attributes });
    }
    window.ScrollTrigger?.refresh();
  }

  function restore() {
    let saved;
    try {
      saved = localStorage.getItem(key);
    } catch {
      saved = root.lang;
    }
    apply(saved);
  }
  button.addEventListener('click', () => {
    const next = root.lang === 'en' ? 'hi-Latn' : 'en';
    apply(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // Switching still works on the current page when storage is blocked.
    }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) restore();
  });
  window.addEventListener('storage', event => {
    if (event.key === key) apply(event.newValue);
  });
  restore();
})();
