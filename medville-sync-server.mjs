/**
 * MedVille 本地零依赖预览 + WebSocket 多人同步服务器
 * 运行：node medville/medville-sync-server.mjs
 * 访问：http://127.0.0.1:8787/
 * 协议：ws://127.0.0.1:8787/ws  (精简帧: w / j / m / e / l + ping/pong)
 */
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT || 8787);
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.glb': 'model/gltf-binary',
  '.woff2': 'font/woff2'
};

// roomKey -> Map<clientId, Client>
const rooms = new Map();
let seq = 1;

function encodeFrame(text) {
  const payload = Buffer.from(text, 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.from([0x81, len]);
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81; header[1] = 126; header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81; header[1] = 127; header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function send(client, msg) {
  if (client.socket.destroyed) return;
  const data = typeof msg === 'string' ? msg : JSON.stringify(msg);
  try { client.socket.write(encodeFrame(data)); } catch (_) {}
}

function broadcast(room, msg, exceptId = null) {
  for (const c of room.values()) {
    if (c.id !== exceptId) send(c, msg);
  }
}

function parseFrames(buffer) {
  const messages = [];
  let offset = 0;
  while (offset + 2 <= buffer.length) {
    const opcode = buffer[offset] & 0x0f;
    const masked = (buffer[offset + 1] & 0x80) !== 0;
    let len = buffer[offset + 1] & 0x7f;
    let pos = offset + 2;
    if (len === 126) {
      if (pos + 2 > buffer.length) break;
      len = buffer.readUInt16BE(pos); pos += 2;
    } else if (len === 127) {
      if (pos + 8 > buffer.length) break;
      len = Number(buffer.readBigUInt64BE(pos)); pos += 8;
    }
    const maskLen = masked ? 4 : 0;
    if (pos + maskLen + len > buffer.length) break;
    const mask = masked ? buffer.subarray(pos, pos + 4) : null;
    pos += maskLen;
    const payload = Buffer.from(buffer.subarray(pos, pos + len));
    if (mask) {
      for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i & 3];
    }
    messages.push({ opcode, payload });
    offset = pos + len;
  }
  return { messages, rest: buffer.subarray(offset) };
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  if (reqUrl.pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size }));
    return;
  }
  let filePath = path.join(ROOT, decodeURIComponent(reqUrl.pathname === '/' ? '/index.html' : reqUrl.pathname));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404); res.end('Not Found'); return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.on('upgrade', (req, socket) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  if (url.pathname !== '/ws') {
    socket.destroy();
    return;
  }
  const key = req.headers['sec-websocket-key'];
  if (!key) { socket.destroy(); return; }
  const accept = crypto.createHash('sha1').update(key + WS_MAGIC).digest('base64');
  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
  );

  const place = (url.searchParams.get('place') || 'town').slice(0, 32);
  const copy = Math.min(100, Math.max(1, Number(url.searchParams.get('copy')) || 1));
  const roomKey = `${place}#${copy}`;
  if (!rooms.has(roomKey)) rooms.set(roomKey, new Map());
  const room = rooms.get(roomKey);

  const id = `p${seq++}`;
  const palette = [0x0f766e, 0x2563eb, 0xb45309, 0x7c3aed, 0xbe123c];
  const client = {
    id,
    n: (url.searchParams.get('n') || `Dr.${id}`).slice(0, 20),
    role: 'Resident',
    color: palette[seq % palette.length],
    x: 0, z: 320, r: 0,
    socket
  };
  room.set(id, client);

  const peers = [];
  for (const c of room.values()) {
    if (c.id !== id) peers.push({ id: c.id, n: c.n, role: c.role, color: c.color, x: c.x, z: c.z, r: c.r });
  }
  send(client, { t: 'w', id, copy, cap: 20, p: peers });
  broadcast(room, { t: 'j', p: { id: client.id, n: client.n, role: client.role, color: client.color, x: client.x, z: client.z, r: client.r } }, id);

  let buf = Buffer.alloc(0);
  socket.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    const { messages, rest } = parseFrames(buf);
    buf = rest;
    for (const msg of messages) {
      if (msg.opcode === 0x08) { socket.end(); return; } // close
      if (msg.opcode !== 0x01) continue;
      const text = msg.payload.toString('utf8');
      if (text === 'ping') { send(client, 'pong'); continue; }
      let data;
      try { data = JSON.parse(text); } catch (_) { continue; }
      if (data.t === 'm' && Number.isFinite(data.x) && Number.isFinite(data.z)) {
        client.x = Math.round(data.x);
        client.z = Math.round(data.z);
        client.r = Number.isFinite(data.r) ? Math.round(data.r) : client.r;
        broadcast(room, { t: 'm', id, x: client.x, z: client.z, r: client.r }, id);
      } else if (data.t === 'e' && typeof data.k === 'string') {
        broadcast(room, { t: 'e', id, k: data.k.slice(0, 16) }, id);
      }
    }
  });

  const cleanup = () => {
    if (!room.delete(id)) return;
    broadcast(room, { t: 'l', id });
    if (room.size === 0) rooms.delete(roomKey);
  };
  socket.on('close', cleanup);
  socket.on('error', cleanup);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[MedVille Sync] HTTP preview: http://127.0.0.1:${PORT}/`);
  console.log(`[MedVille Sync] WebSocket WS: ws://127.0.0.1:${PORT}/ws`);
});
