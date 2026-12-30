// Engelsiz Meydan yerel router (:8080 -> servisler)
// Onceden D:\tmp\opencode\router.js olarak yasiyordu; proje kopyasiyla
// birlikte calismasi icin kok dizine tasindi. Bagimlilik: yalnizca Node stdlib.
// Kullanim: node router.js [port]   (varsayilan 8080)
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const net = require('net');

const PORT = parseInt(process.argv[2] || process.env.ROUTER_PORT || '8080', 10);
const ROOT = __dirname;

// Uzun prefix once eslesir.
const ROUTES = [
  ['/servers/search', 3070], // Rust (axum) — apis 30301'de devam eder, çakışma yok
  ['/!upload', 30301],
  ['/!online', 3021],
  ['/!access', 3031],
  ['/!direct', 3041],
  ['/!cable', 3051],
  ['/!auth', 3061],
  ['/!apis', 30301],
  ['/!api', 30301],
];

// Statik alt alanlar (varsa): /!cdn ve /!pro altindaki dosyalar
const STATIC = [
  ['/!cdn', path.join(ROOT, '.storage', 'cdn.topluyo.com')],
  ['/!pro', path.join(ROOT, 'sites', 'pro.topluyo.com')],
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8',
};

function targetPort(urlPath) {
  for (const [prefix, port] of ROUTES) {
    if (urlPath === prefix || urlPath.startsWith(prefix + '/') || urlPath.startsWith(prefix + '?')) {
      return port;
    }
  }
  return 3001; // "/" -> uygulama
}

function serveStatic(req, res, prefix, baseDir) {
  let rel;
  try {
    rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname.slice(prefix.length));
  } catch (_) {
    res.writeHead(400); res.end('bad request'); return true;
  }
  if (rel === '' || rel === '/') rel = '/index.html';
  // Nokta ile baslayan segmentler (.env, .git vb.) ve MIME haritasinda
  // olmayan uzantilar (or. .php kaynak dosyalari) statik servis edilmez.
  const segments = rel.split(/[\\/]+/);
  if (segments.some(s => s.startsWith('.'))) {
    res.writeHead(404); res.end('not found'); return true;
  }
  const mime = MIME[path.extname(rel).toLowerCase()];
  if (!mime) {
    res.writeHead(404); res.end('not found'); return true;
  }
  const filePath = path.join(baseDir, path.normalize('/' + rel));
  if (filePath !== baseDir && !filePath.startsWith(baseDir + path.sep)) {
    res.writeHead(404); res.end('not found'); return true;
  }
  let realBase;
  try { realBase = fs.realpathSync(baseDir); } catch (_) { realBase = baseDir; }
  // Symlink uzerinden kok dizin disina cikma denetimi.
  fs.realpath(filePath, (rpErr, realPath) => {
    if (rpErr || (realPath !== realBase && !realPath.startsWith(realBase + path.sep))) {
      res.writeHead(404); res.end('not found'); return;
    }
    fs.readFile(realPath, (err, data) => {
      if (err) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, {
        'content-type': mime,
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'strict-origin-when-cross-origin',
      });
      res.end(data);
    });
  });
  return true;
}

const server = http.createServer((req, res) => {
  const urlPath = req.url.split('?')[0];
  for (const [prefix, dir] of STATIC) {
    if (urlPath === prefix || urlPath.startsWith(prefix + '/')) {
      serveStatic(req, res, prefix, dir);
      return;
    }
  }
  const port = targetPort(urlPath);
  const headers = Object.assign({}, req.headers);
  const remote = req.socket.remoteAddress || '';
  headers['x-forwarded-for'] = headers['x-forwarded-for'] ? headers['x-forwarded-for'] + ', ' + remote : remote;
  headers['x-forwarded-proto'] = 'http';
  const proxy = http.request(
    { host: '127.0.0.1', port, path: req.url, method: req.method, headers },
    (up) => {
      res.writeHead(up.statusCode || 502, up.headers);
      up.pipe(res);
    }
  );
  proxy.on('error', () => {
    if (!res.headersSent) res.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('502 - servis kapalI (port ' + port + ')');
  });
  req.pipe(proxy);
});

// WebSocket upgrade'lerini ilgili servise ham TCP ile aktar.
server.on('upgrade', (req, socket, head) => {
  const urlPath = req.url.split('?')[0];
  const port = targetPort(urlPath);
  const upstream = net.connect(port, '127.0.0.1', () => {
    const lines = [`${req.method} ${req.url} HTTP/${req.httpVersion}`];
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      lines.push(`${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}`);
    }
    upstream.write(lines.join('\r\n') + '\r\n\r\n');
    if (head && head.length) upstream.write(head);
    upstream.pipe(socket);
    socket.pipe(upstream);
  });
  upstream.on('error', () => socket.destroy());
  socket.on('error', () => upstream.destroy());
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Engelsiz Meydan router http://0.0.0.0:${PORT} uzerinde dinleniyor`);
  for (const [prefix, port] of ROUTES) console.log(`  ${prefix}  -> 127.0.0.1:${port}`);
  console.log('  /        -> 127.0.0.1:3001 (uygulama)');
});
