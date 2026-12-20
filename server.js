const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const PUBLIC_FILES = new Set([
  '/index.html',
  '/style.css',
  '/app.js',
  '/data.js',
  '/bgm.mp3',
]);

app.use('/images', express.static(path.join(__dirname, 'images')));

app.use((req, res, next) => {
  if ((req.method === 'GET' || req.method === 'HEAD') && PUBLIC_FILES.has(req.path)) {
    return res.sendFile(path.join(__dirname, req.path.slice(1)));
  }
  next();
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get(/.*/, (req, res) => {
  if (path.extname(req.path)) {
    return res.status(404).send('Not found');
  }
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
