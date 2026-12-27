// Search of the documentation, without a service or a build step: the first
// focus fetches the pages and indexes their headings and the rows of their
// reference tables. The markup is in _includes/search.html.
(function () {
  const PAGES = ['/getting-started/', '/deep-dive/', '/examples/', '/plugins/'];
  const MAX_RESULTS = 12;

  const form = document.querySelector('.site-search');
  if (!form) {
    return;
  }

  const input = form.querySelector('.site-search-input');
  const status = form.querySelector('[role="status"]');
  const panel = form.querySelector('.site-search-panel');
  const message = form.querySelector('.site-search-message');
  const list = form.querySelector('[role="listbox"]');
  const base = form.dataset.baseurl;

  let state = 'idle'; // idle, loading, ready or failed
  let entries = [];
  let missingPages = 0;
  let active = -1;

  /* Index
  -------------------------------------------------- */

  const clean = (text) => text.replace(/\s+/g, ' ').trim();

  // "Custom lineHeights" gives custom, lineheights, line, heights
  const toWords = (text) => {
    const split = text.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
    return `${text} ${split}`.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  };

  const createEntry = (title, isName, page, url) => ({
    title,
    isName, // the name of an option, method or callback, from a table
    page,
    section: '',
    url,
    text: '',
    code: '', // examples and the like, shown only if the match is there
    order: 0,
  });

  // An entry for each name in the first cell of a row
  const readRow = (row, page, pageUrl, section) => {
    const cell = row.cells[0];
    // The last cell describes, the ones between are types and defaults
    const [text = '', ...rest] = Array.from(row.cells).slice(1).map((c) => c.textContent).reverse();

    return Array.from(cell ? cell.querySelectorAll('code') : []).map((code) => {
      const link = code.closest('a[href]') || cell.querySelector('a[href]');
      const target = link && new URL(link.getAttribute('href'), pageUrl);
      const url = target && target.origin === location.origin
        ? target.href
        : (section ? section.url : pageUrl);
      const entry = createEntry(clean(code.textContent), true, page, url);
      entry.section = section ? section.title : '';
      entry.text = text;
      entry.code = rest.reverse().join(' ');
      return entry;
    });
  };

  const readPage = (html, pageUrl) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const root = doc.querySelector('.doc-content, main, [role="main"]') || doc.body;
    const page = clean(doc.title.split(' - ')[0]);
    const found = [];
    let section = null;

    const visit = (node, field) => {
      if (node.nodeType === Node.TEXT_NODE) {
        if (section) {
          section[field] += node.data;
        }
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE || node.matches('script, style, iframe, noscript')) {
        return;
      }
      if (node.matches('h2[id], h3[id], h4[id]')) {
        section = createEntry(clean(node.textContent), false, page, `${pageUrl}#${encodeURIComponent(node.id)}`);
        found.push(section);
        return;
      }
      if (node.matches('tr')) {
        found.push(...readRow(node, page, pageUrl, section));
      }
      if (section && node.matches('p, li, div, pre, tr, td, th, br')) {
        section[field] += ' ';
      }
      const childField = node.matches('pre') ? 'code' : field;
      node.childNodes.forEach((child) => visit(child, childField));
    };
    visit(root, 'text');

    return found;
  };

  const fetchPage = async (path) => {
    const url = new URL(base + path, location.href).href;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`${url}: ${response.status}`);
    }
    return readPage(await response.text(), url);
  };

  const load = async () => {
    if (state === 'loading' || (state === 'ready' && !missingPages)) {
      return;
    }
    state = 'loading';
    const pages = await Promise.allSettled(PAGES.map(fetchPage));
    entries = pages.flatMap((page) => page.value || []);
    entries.forEach((entry, order) => {
      entry.order = order;
      entry.text = clean(entry.text);
      entry.code = clean(entry.code);
      entry.name = entry.title.toLowerCase();
      entry.words = toWords(entry.title);
      entry.haystack = `${entry.title} ${entry.text} ${entry.code}`.toLowerCase();
    });
    missingPages = pages.filter((page) => page.status === 'rejected').length;
    state = missingPages === PAGES.length ? 'failed' : 'ready';
    if (document.activeElement === input) {
      render();
    }
  };

  /* Matching
  -------------------------------------------------- */

  // The lower, the better; -1 for no match
  const rank = (entry, query, queryWords) => {
    const isExact = entry.name === query || entry.name.split('.').pop() === query;
    if (isExact) {
      return entry.isName ? 0 : 1;
    }
    if (entry.name.startsWith(query)) {
      return entry.isName ? 2 : 3;
    }
    if (queryWords.length && queryWords.every((q) => entry.words.some((word) => word.startsWith(q)))) {
      return 4;
    }
    if (entry.name.includes(query)) {
      return 5;
    }
    const terms = queryWords.length ? queryWords : [query];
    return terms.every((term) => entry.haystack.includes(term)) ? 6 : -1;
  };

  const search = (query) => {
    const queryWords = query.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    return entries
      .map((entry) => ({ entry, rank: rank(entry, query, queryWords) }))
      .filter((match) => match.rank >= 0)
      .sort((a, b) => a.rank - b.rank || a.entry.order - b.entry.order)
      .map((match) => match.entry);
  };

  // The part of the text, or else of the examples, around the first match
  const excerpt = ({ text, code }, query) => {
    const find = (source) => source.toLowerCase().indexOf(query);
    const source = find(text) < 0 && find(code) >= 0 ? code : text;
    const at = find(source);
    const start = at > 40 ? source.indexOf(' ', at - 40) + 1 : 0;
    const part = source.slice(start, start + 110);
    return (start ? '… ' : '') + part + (start + 110 < source.length ? ' …' : '');
  };

  /* Results
  -------------------------------------------------- */

  const setActive = (index) => {
    const options = list.children;
    if (options[active]) {
      options[active].setAttribute('aria-selected', 'false');
    }
    active = index;
    if (options[active]) {
      options[active].setAttribute('aria-selected', 'true');
      options[active].scrollIntoView({ block: 'nearest' });
      input.setAttribute('aria-activedescendant', options[active].id);
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };

  const close = () => {
    setActive(-1);
    panel.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    status.textContent = '';
  };

  const append = (parent, tag, className, text) => {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    parent.appendChild(element);
    return element;
  };

  const createOption = (entry, index, query) => {
    const option = document.createElement('a');
    option.id = `site-search-result-${index}`;
    option.className = 'site-search-result';
    option.href = entry.url;
    option.tabIndex = -1;
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', 'false');

    append(option, entry.isName ? 'code' : 'span', 'site-search-title', entry.title);
    append(option, 'span', 'site-search-place', [entry.page, entry.section].filter(Boolean).join(', '));
    const text = excerpt(entry, query);
    if (text) {
      append(option, 'span', 'site-search-text', text);
    }
    return option;
  };

  const describe = (count) => {
    if (state === 'failed') {
      return 'The search couldn’t load the documentation. Check your connection and try again.';
    }
    if (state !== 'ready') {
      return 'Loading the documentation…';
    }
    let text = count ? `${count} ${count === 1 ? 'result' : 'results'}` : `No results for “${input.value.trim()}”`;
    if (count > MAX_RESULTS) {
      text += `, showing the first ${MAX_RESULTS}`;
    }
    return missingPages ? `${text}. Some pages couldn’t be loaded.` : text;
  };

  function render() {
    const query = clean(input.value).toLowerCase();
    if (!query) {
      close();
      return;
    }

    const results = state === 'ready' ? search(query) : [];
    setActive(-1);
    list.replaceChildren(...results.slice(0, MAX_RESULTS).map((entry, i) => createOption(entry, i, query)));
    list.hidden = !results.length;
    list.scrollTop = 0;
    message.textContent = describe(results.length);
    status.textContent = message.textContent;
    panel.hidden = false;
    input.setAttribute('aria-expanded', String(results.length > 0));
  }

  /* Events
  -------------------------------------------------- */

  input.addEventListener('focus', () => {
    load();
    render();
  });

  input.addEventListener('input', () => {
    // Tries again after a failure
    load();
    render();
  });

  input.addEventListener('keydown', (event) => {
    if (event.isComposing) {
      return;
    }
    const count = panel.hidden ? 0 : list.children.length;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (panel.hidden) {
        render();
      } else if (count) {
        // One more position than there are results: the field itself
        const step = event.key === 'ArrowDown' ? 1 : -1;
        setActive(((active + 1 + step + count + 1) % (count + 1)) - 1);
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (count) {
        list.children[Math.max(active, 0)].click();
      }
    } else if (event.key === 'Escape' && (!panel.hidden || input.value)) {
      // The first press closes the results, the second clears the field. The
      // menu around the field is not to see either.
      event.preventDefault();
      event.stopPropagation();
      if (panel.hidden) {
        input.value = '';
      } else {
        close();
      }
    }
  });

  form.addEventListener('submit', (event) => event.preventDefault());

  // Keeps the focus in the field while a result is pressed
  panel.addEventListener('mousedown', (event) => event.preventDefault());

  list.addEventListener('click', (event) => {
    const opensElsewhere = event.ctrlKey || event.metaKey || event.shiftKey;
    if (event.target.closest('a') && !opensElsewhere) {
      close();
      input.blur();
    }
  });

  form.addEventListener('focusout', (event) => {
    if (!form.contains(event.relatedTarget)) {
      close();
    }
  });

  document.addEventListener('keydown', (event) => {
    const isTyping = event.target.isContentEditable
      || event.target.closest('input, textarea, select, .note-editor, .CodeMirror');
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || isTyping) {
      return;
    }
    // The field is hidden while the menu of a small screen is closed
    if (input.getClientRects().length && getComputedStyle(input).visibility === 'visible') {
      event.preventDefault();
      input.focus();
      input.select();
    }
  });

  form.classList.add('is-ready');
})();
