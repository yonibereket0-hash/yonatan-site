const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const config = require(process.env.SITE_ROOT === 'dist' ? './dist/vercel.json' : './vercel.json');
require('./dist/build.mjs');
const root = path.join(__dirname, 'dist/public');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
};
const headers = Object.fromEntries(config.headers[0].headers.map(({ key, value }) => [key, value]));
http
  .createServer((req, res) => {
    let requested;
    try {
      requested = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/\/$/, '');
    } catch {
      res.writeHead(400);
      res.end();
      return;
    }
    if (requested === '/api/inquiry') {
      res.writeHead(503, { ...headers, 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          ok: false,
          code: 'unavailable',
          message: 'Email delivery is off in this local preview.',
        })
      );
      return;
    }
    const route = config.rewrites.find((r) => r.source === requested);
    const relative = route?.destination || requested || '/index.html';
    let file = path.join(root, relative);
    const found =
      /^\/[a-z0-9./_-]+$/i.test(relative) &&
      file.startsWith(root + path.sep) &&
      fs.statSync(file, { throwIfNoEntry: false })?.isFile();
    if (!found) file = path.join(root, '404.html');
    res.writeHead(found ? 200 : 404, {
      ...headers,
      'Content-Type': types[path.extname(file)] || 'application/octet-stream',
    });
    fs.createReadStream(file).pipe(res);
  })
  .listen(Number(process.env.PORT || 4173), '127.0.0.1', function () {
    console.log('Preview at http://127.0.0.1:' + this.address().port);
  });
