// The checks that read the built files: links, anchors, ids and snippets.
// Each returns a list of problems, one line per problem, empty when all is well.
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import vm from 'node:vm';
import { resolveFile } from './serve.mjs';

export const listPages = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
  .map((entry) => relative(dir, join(entry.parentPath, entry.name)).split(sep).join('/'))
  .sort();

export const toUrlPath = (file) => `/${file.replace(/(^|\/)index\.html$/, '$1')}`;

// Reads the pages with the HTML parser of the browser. Runs no script.
export async function readPages(browserPage, dir) {
  const files = listPages(dir).map((file) => ({ file, html: readFileSync(join(dir, file), 'utf8') }));
  return browserPage.evaluate((sources) => sources.map(({ file, html }) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const describe = (element) => {
      const copy = element.cloneNode(false);
      return copy.outerHTML.replace(/\s+/g, ' ').replace(/<\/[^>]+>$/, '').slice(0, 160);
    };
    const attributes = ['href', 'src', 'poster'];
    return {
      file,
      ids: Array.from(doc.querySelectorAll('[id]'), (e) => e.id),
      names: Array.from(doc.querySelectorAll('a[name]'), (e) => e.getAttribute('name')),
      links: attributes.flatMap((name) => Array.from(doc.querySelectorAll(`[${name}]`), (e) => ({
        target: e.getAttribute(name),
        element: describe(e),
      }))),
      // {% highlight %} and fenced blocks
      snippets: Array.from(doc.querySelectorAll('pre code'), (code) => ({
        language: code.dataset.lang
          ?? code.closest('[class*="language-"]')?.className.match(/language-(\S+)/)[1]
          ?? '',
        code: code.textContent,
      })),
    };
  }), files);
}

/* Links and ids
-------------------------------------------------- */

export function checkIds(pages) {
  return pages.flatMap(({ file, ids }) => {
    const repeated = ids.filter((id, i) => ids.indexOf(id) !== i);
    return [...new Set(repeated)].map((id) => `${file}: more than one element has the id "${id}"`);
  });
}

// `siteUrl` is the public address: absolute links to it are internal too
export function checkLinks(pages, dir, siteUrl) {
  const byFile = new Map(pages.map((page) => [page.file, page]));

  return pages.flatMap(({ file, links }) => links.flatMap(({ target, element }) => {
    const base = new URL(toUrlPath(file), siteUrl);
    if (!URL.canParse(target, base)) {
      return [`${file}: not a URL: ${element}`];
    }
    const url = new URL(target, base);
    if (url.host !== base.host || !/^https?:$/.test(url.protocol)) {
      return [];
    }
    const found = resolveFile(dir, url.pathname);
    if (!found) {
      return [`${file}: nothing at ${url.pathname}: ${element}`];
    }
    const anchor = decodeURIComponent(url.hash.slice(1));
    const page = byFile.get(relative(dir, found).split(sep).join('/'));
    if (anchor && anchor !== 'top' && page && ![...page.ids, ...page.names].includes(anchor)) {
      return [`${file}: no anchor "${anchor}" in ${page.file}: ${element}`];
    }
    return [];
  }));
}

/* Snippets
-------------------------------------------------- */

const moduleError = (code) => {
  const { status, stderr } = spawnSync(process.execPath, ['--input-type=module', '--check', '-'], {
    input: code,
    encoding: 'utf8',
  });
  return status ? stderr.match(/^SyntaxError: (.*)$/m)?.[1] ?? stderr : null;
};

const syntaxError = (code) => {
  if (/^\s*(import|export)\b(?!\s*\()/m.test(code)) {
    return moduleError(code);
  }
  try {
    new vm.Script(code);
    return null;
  } catch (error) {
    return error.message;
  }
};

// The documentation also shows code that is not a whole program. A block
// passes as one of:
//   1. a program, or a module if it has an `import` or `export` line
//   2. a value, such as `{ tag: 'p' }`
//   3. a list of options, such as `toolbar: [...], height: 300`
// The error is the one of the program, which is the one a reader would see.
const fragmentError = (code) => {
  const error = syntaxError(code);
  const isFragment = error && (!syntaxError(`(${code}\n)`) || !syntaxError(`({${code}\n})`));
  return isFragment ? null : error;
};

// A program may also be shown in parts, one block after the other. A block
// that stops too early passes if the next blocks complete it.
function checkScripts(file, scripts) {
  const problems = [];
  for (let i = 0; i < scripts.length; i++) {
    const error = fragmentError(scripts[i]);
    if (!error) {
      continue;
    }
    let last = i;
    if (error === 'Unexpected end of input') {
      let code = scripts[i];
      for (let j = i + 1; j < scripts.length && last === i; j++) {
        code += `\n${scripts[j]}`;
        if (!syntaxError(code)) {
          last = j;
        }
      }
    }
    if (last === i) {
      problems.push(`${file}: JavaScript snippet does not parse (${error}):\n${quote(scripts[i])}`);
    }
    i = last;
  }
  return problems;
}

const quote = (code) => code.trim().split('\n').slice(0, 6).map((line) => `    ${line}`).join('\n');

// With the scheme of the reader's page (//host/x.js), without encryption
// (http://host/x.js), or without the scheme it needs (host.net/x.js)
const isBadUrl = (url) => /^(\/\/|http:|[\w-]+(\.[\w-]+)+\/)/i.test(url);

export function checkSnippets(pages) {
  return pages.flatMap(({ file, snippets }) => {
    const problems = [];
    const scripts = [];

    for (const { language, code } of snippets) {
      if (/^(js|javascript)$/.test(language)) {
        scripts.push(code);
      }
      if (/\btabsize\b/.test(code)) {
        problems.push(`${file}: the option is tabSize, not tabsize:\n${quote(code)}`);
      }
      for (const [tag, , url] of code.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*(["']?)([^"'\s>]*)[^>]*>/gi)) {
        if (!url) {
          problems.push(`${file}: snippet with an empty URL, is a value missing in _config.yml? ${tag}`);
        } else if (isBadUrl(url)) {
          problems.push(`${file}: snippet loads a file without https:// : ${tag}`);
        }
      }
      if (language === 'html') {
        for (const [, attributes, body] of code.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
          // Import maps and templates are data, not code
          const type = attributes.match(/\btype\s*=\s*["']?([^"'\s>]+)/i)?.[1] ?? 'module';
          const error = /^(module|.*javascript)$/i.test(type) ? syntaxError(body) : null;
          if (error) {
            problems.push(`${file}: <script> in an HTML snippet does not parse (${error}):\n${quote(body)}`);
          }
        }
      }
    }
    return [...problems, ...checkScripts(file, scripts)];
  });
}
