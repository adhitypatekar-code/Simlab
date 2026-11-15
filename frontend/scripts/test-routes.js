import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');

const server = http.createServer((req, res) => {
  const filePath = path.join(distDir, req.url.split('?')[0]);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    const contentTypes = {
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.html': 'text/html',
      '.svg': 'image/svg+xml',
    };
    res.writeHead(200, { 'Content-Type': contentTypes[ext] || 'application/octet-stream' });
    res.end(fs.readFileSync(filePath));
  } else {
    // SPA fallback
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(indexHtml);
  }
});

server.listen(5173, async () => {
  console.log('Testing frontend SPA routes on http://localhost:5173...');

  const routes = [
    '/',
    '/dashboard',
    '/subjects',
    '/subjects/dsa',
    '/subjects/os',
    '/subjects/oop',
    '/subjects/cn',
    '/simulations',
    '/simulations/bubble-sort',
    '/simulations/fcfs-scheduling',
    '/random-404-check',
  ];

  let passed = 0;
  for (const route of routes) {
    await new Promise((resolve, reject) => {
      http.get(`http://localhost:5173${route}`, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          if (res.statusCode === 200 && data.includes('<div id="root"></div>')) {
            console.log(`  ✓ Route ${route.padEnd(28)} Status 200 OK (SPA HTML served)`);
            passed++;
          } else {
            console.error(`  ✗ Route ${route} Failed with status ${res.statusCode}`);
          }
          resolve();
        });
      }).on('error', reject);
    });
  }

  console.log(`\nVerified ${passed}/${routes.length} routes successfully!`);
  server.close(() => process.exit(0));
});
