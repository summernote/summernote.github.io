// Serves a built site the way GitHub Pages does: /examples/ is
// examples/index.html, /plugins is plugins.html, and anything else is 404.
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const TYPES = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};

const isFile = (path) => statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;

// The file that answers a URL path, or null
export function resolveFile(dir, urlPath) {
  let path;
  try {
    path = normalize(decodeURIComponent(urlPath));
  } catch {
    return null;
  }
  if (path.split(/[\\/]/).includes('..')) {
    return null;
  }
  const file = join(dir, path);
  const candidates = path.endsWith('/') ? [join(file, 'index.html')] : [file, `${file}.html`, join(file, 'index.html')];
  return candidates.find(isFile) ?? null;
}

export function serve(dir) {
  const server = createServer((request, response) => {
    const file = resolveFile(dir, new URL(request.url, 'http://localhost').pathname);
    if (!file) {
      response.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
      return;
    }
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(response);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() });
    });
  });
}
