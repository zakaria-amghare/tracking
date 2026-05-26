const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');
const PUBLIC_DIR = __dirname;

const MIME = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.ico': 'image/x-icon'
};

function readData() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API routes
  if (url.pathname.startsWith('/api/')) {

    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {

      try {
        // GET /api/data — full data
        if (req.method === 'GET' && url.pathname === '/api/data') {
          const data = readData();
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(data));

        // POST /api/data — save full data
        } else if (req.method === 'POST' && url.pathname === '/api/data') {
          const data = JSON.parse(body);
          writeData(data);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true }));

        // POST /api/tasks — add a new task
        } else if (req.method === 'POST' && url.pathname === '/api/tasks') {
          const newTask = JSON.parse(body);
          const data = readData();
          data.tasks.push(newTask);
          writeData(data);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true }));

        // DELETE /api/tasks/:id — remove a task
        } else if (req.method === 'DELETE' && url.pathname.startsWith('/api/tasks/')) {
          const id = decodeURIComponent(url.pathname.split('/api/tasks/')[1]);
          const data = readData();
          data.tasks = data.tasks.filter(t => t.id !== id);
          writeData(data);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true }));

        // POST /api/books — add a book category
        } else if (req.method === 'POST' && url.pathname === '/api/books') {
          const newBook = JSON.parse(body);
          const data = readData();
          data.books.push(newBook);
          writeData(data);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true }));

        // DELETE /api/books/:id
        } else if (req.method === 'DELETE' && url.pathname.startsWith('/api/books/')) {
          const id = decodeURIComponent(url.pathname.split('/api/books/')[1]);
          const data = readData();
          data.books = data.books.filter(b => b.id !== id);
          writeData(data);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true }));

        } else {
          res.writeHead(404);
          res.end('Not found');
        }

      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: e.message }));
      }
    });

    return;
  }

  // Serve static files
  let filePath = url.pathname === '/' ? '/index.html' : url.pathname;
  filePath = path.join(PUBLIC_DIR, filePath);

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`\n  Progress Tracker running at http://localhost:${PORT}\n`);
  console.log(`  Your data is saved in: data.json`);
  console.log(`  Press Ctrl+C to stop.\n`);
});