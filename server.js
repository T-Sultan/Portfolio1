const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type });
  res.end(body);
}

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    return send(res, 400, 'text/plain', 'Bad request');
  }
  if (urlPath === '/') urlPath = '/index.html';

  const filePath = path.join(PUBLIC_DIR, urlPath);
  // Block requests that try to leave the public folder
  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
    return send(res, 403, 'text/plain', 'Forbidden');
  }

  fs.readFile(filePath, (err, data) => {
    if (err) return send(res, 404, 'text/plain', 'Page not found');
    const type = TYPES[path.extname(filePath)] || 'application/octet-stream';
    send(res, 200, type, data);
  });
});

server.listen(PORT, () => {
  console.log(`Site running at http://localhost:${PORT}`);
});
