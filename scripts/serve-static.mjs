import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const port = Number(process.argv[2] || process.env.PORT || 4173);
const outDir = path.join(process.cwd(), 'out');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.pagefind': 'application/octet-stream',
  '.pf_meta': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_fragment': 'application/octet-stream',
};

function resolveFile(reqPath) {
  const clean = decodeURIComponent(reqPath.split('?')[0]);
  const safePath = path.normalize(clean).replace(/^(\.\.[/\\])+/, '');
  let candidate = path.join(outDir, safePath);

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return { status: 200, filePath: candidate };
  }
  const indexCandidate = path.join(candidate, 'index.html');
  if (fs.existsSync(indexCandidate) && fs.statSync(indexCandidate).isFile()) {
    return { status: 200, filePath: indexCandidate };
  }
  const htmlCandidate = `${candidate.replace(/\/$/, '')}.html`;
  if (fs.existsSync(htmlCandidate) && fs.statSync(htmlCandidate).isFile()) {
    return { status: 200, filePath: htmlCandidate };
  }
  const notFound = path.join(outDir, '404.html');
  if (fs.existsSync(notFound)) {
    return { status: 404, filePath: notFound };
  }
  return { status: 404, filePath: null };
}

const server = http.createServer((req, res) => {
  const resolved = resolveFile(req.url || '/');
  if (!resolved.filePath) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
    return;
  }
  const ext = path.extname(resolved.filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(resolved.status, { 'Content-Type': contentType });
  fs.createReadStream(resolved.filePath).pipe(res);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`GlobalOps static server listening on http://127.0.0.1:${port}`);
});
