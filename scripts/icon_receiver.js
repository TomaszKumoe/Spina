#!/usr/bin/env node
const http = require('http');
const fs   = require('fs');
const path = require('path');

const OUT_DIR = path.join(__dirname, '..', 'illustrations');
let received = 0;

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  if (req.method === 'POST' && req.url === '/icon') {
    let body = '';
    req.on('data', d => body += d);
    req.on('end', () => {
      try {
        const { name, data } = JSON.parse(body);
        const base64 = data.replace(/^data:image\/png;base64,/, '');
        const buf = Buffer.from(base64, 'base64');
        const filepath = path.join(OUT_DIR, name + '.png');
        fs.writeFileSync(filepath, buf);
        received++;
        process.stdout.write(`\r  Saved: ${received} — ${name}.png          `);
        res.writeHead(200); res.end('ok');
      } catch(e) {
        res.writeHead(500); res.end(e.message);
      }
    });
  } else if (req.method === 'POST' && req.url === '/done') {
    console.log(`\n\nDone! ${received} icons saved to ${OUT_DIR}`);
    res.writeHead(200); res.end('done');
    setTimeout(() => server.close(), 500);
  } else {
    res.writeHead(404); res.end();
  }
});

server.listen(9999, () => {
  console.log(`Icon receiver listening on :9999`);
  console.log(`Waiting for Chrome to send ${81} icons...`);
});
