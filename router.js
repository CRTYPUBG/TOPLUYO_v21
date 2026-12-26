// Topluyo yerel router: 8080 -> servisler
// Kullanim: node D:\tmp\opencode\router.js
const http = require('http');
const net = require('net');
const fs = require('fs');
const path = require('path');

const APP_PORT = 3001;
const SITES = path.join(__dirname, 'sites');
const CDN_DIRS = [
  path.join(__dirname, '.storage', 'cdn.topluyo.com'),
  'D:\\webdn\\cdn.topluyo.com',
  'D:\\web\\sites\\cdn.topluyo.com',
  path.join(SITES, 'cdn.topluyo.com'),
  'D:\\tmp\\opencode\\cdn',
];

// /!cdn altinda eksik kullanici/sunucu gorseli varsa bozuk ikon yerine
// ayni turdeki varsayilan gorseli dondur.
const CDN_FALLBACKS = {
  banner: 'banner/16-8cc5da6488c2553cdfc81061.webp',
  group: 'group/1-a3d2f69a3f9be38989421231.webp',
  profile: 'profile/-1984841256-a80513d9a8db96bba580c3ce.webp',
};

// önek -> hedef port (uzun önek önce denenir)
const PROXY = [
  { prefix: '/!auth', port: 3061 },
  { prefix: '/!apis', port: 30301 },
  { prefix: '/!api', port: 30301 },
  { prefix: '/!upload', port: 30301 },
  { prefix: '/!access', port: 3031 },
  { prefix: '/!onlines', port: 3021 },
  { prefix: '/!online', port: 3021 },
  { prefix: '/!direct', port: 3041 },
  { prefix: '/!cable', port: 3051 },
];

function matchPort(url) {
  for (const r of PROXY) {
    if (url === r.prefix || url.startsWith(r.prefix + '/') || url.startsWith(r.prefix + '?')) {
      return r.port;
    }
  }
  return APP_PORT;
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.ttf': 'font/ttf', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4',
  '.pdf': 'application/pdf', '.php': 'text/html; charset=utf-8',
};

function serveStatic(res, file, isCdn) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, isCdn ? { 'Cache-Control': 'no-store' } : undefined);
      res.end('not found'); return;
    }
    const headers = { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' };
    if (isCdn) headers['Cache-Control'] = 'no-cache, must-revalidate';
    res.writeHead(200, headers);
    fs.createReadStream(file).pipe(res);
  });
}

function safeJoin(root, sub) {
  const p = path.normalize(path.join(root, sub));
  return p.startsWith(root) ? p : null;
}

const server = http.createServer((req, res) => {
  const url = req.url || '/';

  if (url.startsWith('/!cdn')) {
    const sub = decodeURIComponent(url.split('?')[0].slice(5)).replace(/^\/+/, '');
    let dirs = CDN_DIRS;
    let rest = sub;
    if (sub.startsWith('cdn.topluyo.com/')) { dirs = [CDN_DIRS[0]]; rest = sub.slice(16); }
    for (const d of dirs) {
      const f = safeJoin(d, rest);
      if (f && fs.existsSync(f)) return serveStatic(res, f, true);
    }
    const category = rest.split('/')[0];
    const fallbackRel = CDN_FALLBACKS[category];
    if (fallbackRel) {
      for (const d of dirs) {
        const f = safeJoin(d, fallbackRel);
        if (f && fs.existsSync(f)) {
          res.writeHead(200, {
            'Content-Type': MIME[path.extname(f).toLowerCase()] || 'image/webp',
            'Cache-Control': 'no-cache, must-revalidate',
            'X-CDN-Fallback': category,
          });
          return fs.createReadStream(f).pipe(res);
        }
      }
    }
    res.writeHead(404, { 'Cache-Control': 'no-store' }); res.end('not found'); return;
  }

  if (url.startsWith('/!pro/')) {
    const sub = decodeURIComponent(url.split('?')[0].slice(5)).replace(/^\/+/, '');
    let f = safeJoin(SITES + '\\pro.topluyo.com', sub);
    if (f && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (f && fs.existsSync(f)) return serveStatic(res, f);
    res.writeHead(404); res.end('not found'); return;
  }

  const port = matchPort(url);
  const proxyReq = http.request(
    { host: '127.0.0.1', port, method: req.method, path: url, headers: req.headers },
    (proxyRes) => { res.writeHead(proxyRes.statusCode, proxyRes.headers); proxyRes.pipe(res); }
  );
  proxyReq.on('error', () => { res.writeHead(502); res.end('bad gateway'); });
  req.pipe(proxyReq);
});

// WebSocket / upgrade yönlendirmesi
server.on('upgrade', (req, socket, head) => {
  const port = matchPort(req.url || '/');
  const up = net.connect(port, '127.0.0.1', () => {
    let raw = `${req.method} ${req.url} HTTP/1.1\r\n`;
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      raw += `${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}\r\n`;
    }
    raw += '\r\n';
    up.write(raw);
    if (head && head.length) up.write(head);
    up.pipe(socket); socket.pipe(up);
  });
  up.on('error', () => socket.destroy());
  socket.on('error', () => up.destroy());
});

server.listen(8080, () => console.log('router 8080 hazir'));
