// StayHealthy (Medical Appointment Booking) backend server.
//
// Pure Node.js http server with no external dependencies. It provides:
//   POST /api/auth/register  - create an account (in-memory user store)
//   POST /api/auth/login     - authenticate and receive a session token
// and serves the production front-end build from the sibling build/
// folder (the output of `npm run build` in the repository root, which
// Vite writes to server/build).
//
// Start:  node server.js        (or: npm start, from this folder)
// Port:   5050 by default (override with the PORT environment variable)

import http from 'http';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const PORT = process.env.PORT || 5050;
const BUILD_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'build');

const users = new Map(); // email -> { name, email, phone, role, password }
const tokens = new Map(); // token -> email

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

const cors = (res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
};

const sendJson = (res, status, obj) => {
  cors(res);
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj, null, 2));
};

const readBody = (req) => new Promise((resolve) => {
  let data = '';
  req.on('data', (c) => { data += c; });
  req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { resolve({}); } });
});

const issueToken = (email) => {
  const token = crypto.randomBytes(24).toString('hex');
  tokens.set(token, email);
  return token;
};

const serveStatic = (req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  let filePath = path.join(BUILD_DIR, rel);
  if (!filePath.startsWith(BUILD_DIR)) return sendJson(res, 403, { error: 'Forbidden' });
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(BUILD_DIR, 'index.html'); // SPA fallback
  }
  if (!fs.existsSync(filePath)) return sendJson(res, 404, { error: 'Not found' });
  cors(res);
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
};

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    cors(res);
    res.writeHead(204);
    return res.end();
  }

  if (req.method === 'POST' && req.url === '/api/auth/register') {
    const { name, email, phone, password, role } = await readBody(req);
    if (!name || !email || !password) {
      return sendJson(res, 400, { error: 'name, email and password are required' });
    }
    if (users.has(email)) {
      return sendJson(res, 409, { error: 'User already exists with this email' });
    }
    const user = { name, email, phone, role: role || 'Patient' };
    users.set(email, { ...user, password });
    const token = issueToken(email);
    return sendJson(res, 201, { message: 'User registered successfully', user, token });
  }

  if (req.method === 'POST' && req.url === '/api/auth/login') {
    const { email, password } = await readBody(req);
    const record = users.get(email);
    if (!record || record.password !== password) {
      return sendJson(res, 401, { error: 'Invalid email or password' });
    }
    const token = issueToken(email);
    const { password: _pw, ...user } = record;
    return sendJson(res, 200, { message: 'Login successful', user, token });
  }

  if (req.method === 'GET' && req.url.startsWith('/api/')) {
    return sendJson(res, 404, { error: 'Not found' });
  }

  if (req.method === 'GET') return serveStatic(req, res);
  return sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`StayHealthy server listening on http://localhost:${PORT}`);
  console.log(`Serving front-end build from ${BUILD_DIR}`);
});
