import { randomBytes, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const E = createRequire(import.meta.url)('./engine.js');
const dataDir = path.resolve(process.env.WILLOWBROOK_DATA_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), 'data'));
const rooms = new Map(), limits = new Map();
const MAX_PLAYERS = 6, MAX_ROOMS = 80;
const token = () => randomBytes(24).toString('hex');
const roomCode = () => [...randomBytes(6)].map(n => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n % 32]).join('');
const cleanName = name => typeof name === 'string' && name.trim().length > 0 && name.trim().length <= 20 && !/[\u0000-\u001f]/.test(name) ? name.trim() : null;
await mkdir(dataDir, { recursive: true });
for (const file of (await readdir(dataDir)).filter(name => /^[A-Z2-9]{6}\.json$/.test(name)).slice(0, MAX_ROOMS)) {
  try {
    const raw = JSON.parse(await readFile(path.join(dataDir, file), 'utf8'));
    if (Date.now() - raw.lastActive > 7 * 86400000 || !Array.isArray(raw.players)) continue;
    const state = E.restore(raw.state); E.advance(state, Math.min(E.MAX_OFFLINE, (Date.now() - state.savedAt) / 1000));
    const players = new Map();
    for (const p of raw.players.slice(0, MAX_PLAYERS)) if (cleanName(p.name) && /^[a-f0-9]{48}$/.test(p.token) && /^[a-f0-9]{12}$/.test(p.id)) players.set(p.id, { ...p, streams: new Set(), lastSeen: 0, game: null });
    if (!players.size || !players.has(raw.owner)) continue;
    rooms.set(file.slice(0, -5), { code: file.slice(0, -5), state, players, owner: raw.owner, rev: raw.rev || 0, lastTick: Date.now(), lastActive: raw.lastActive, dirty: false, saving: null });
  } catch { /* An unreadable room file is kept for manual recovery. */ }
}
function json(response, status, body) { response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); response.end(JSON.stringify(body)); }
async function body(request) {
  let text = '';
  for await (const chunk of request) { text += chunk; if (text.length > 150000) throw new Error('This request is too large.'); }
  try { return text ? JSON.parse(text) : {}; } catch { throw new Error('Send a valid game request.'); }
}
function authenticate(request, room) {
  const presented = String(request.headers.authorization || '').replace(/^Bearer /, '');
  if (!/^[a-f0-9]{48}$/.test(presented)) return null;
  for (const p of room.players.values()) if (p.token.length === presented.length && timingSafeEqual(Buffer.from(p.token), Buffer.from(presented))) { p.lastSeen = Date.now(); return p; }
  return null;
}
function metadata(room) {
  return { code: room.code, owner: room.owner, maxPlayers: MAX_PLAYERS, players: [...room.players.values()].map(p => ({ id: p.id, name: p.name, online: !!p.streams.size || Date.now() - p.lastSeen < 15000, position: p.position || null, bests: p.bests || {} })) };
}
function packet(room) { return { state: room.state, room: metadata(room), revision: room.rev }; }
function publish(room) {
  const payload = `data: ${JSON.stringify(packet(room))}\n\n`;
  for (const p of room.players.values()) for (const stream of p.streams) { if (!stream.destroyed && !stream.writableEnded) stream.write(payload); else p.streams.delete(stream); }
}
function advance(room) { const now = Date.now(); E.advance(room.state, Math.max(0, (now - room.lastTick) / 1000) * room.state.settings.speed); room.lastTick = now; }
async function persist(room) {
  if (room.saving) return room.saving;
  room.state.savedAt = Date.now(); room.dirty = false;
  const snapshot = JSON.stringify({ state: room.state, owner: room.owner, rev: room.rev, lastActive: room.lastActive, players: [...room.players.values()].map(({ streams, lastSeen, game, ...p }) => p) });
  room.saving = (async () => { const file = path.join(dataDir, `${room.code}.json`); await writeFile(file + '.tmp', snapshot, 'utf8'); await rename(file + '.tmp', file); })();
  try { await room.saving; } catch (error) { room.dirty = true; console.error(`Room ${room.code} could not save: ${error.message}`); } finally { room.saving = null; }
}
function player(name) { return { id: randomBytes(6).toString('hex'), token: token(), name, lastSeen: Date.now(), streams: new Set(), bests: {}, game: null, position: null }; }
function admission(room, p) { return { ...packet(room), session: { code: room.code, token: p.token, playerId: p.id, name: p.name } }; }
function allowedRate(request) {
  const id = request.socket.remoteAddress, now = Date.now(), current = limits.get(id);
  if (!current || now - current.at > 10000) { limits.set(id, { at: now, count: 1 }); return true; }
  current.count++; return current.count <= 100;
}
export async function handleRooms(request, response, url) {
  if (!url.pathname.startsWith('/api/rooms')) return false;
  if (!allowedRate(request)) { json(response, 429, { error: 'A little too quick. Try again in a moment.' }); return true; }
  try {
    if (url.pathname === '/api/rooms' && request.method === 'POST') {
      if (rooms.size >= MAX_ROOMS) { json(response, 503, { error: 'This host has enough villages for now. Please join an existing room.' }); return true; }
      const input = await body(request), name = cleanName(input.name);
      if (!name) { json(response, 400, { error: 'Choose a player name of 1 to 20 characters.' }); return true; }
      const state = input.state ? E.restore(input.state) : E.create(); state.settings.paused = false;
      let code; do { code = roomCode(); } while (rooms.has(code));
      const p = player(name), room = { code, state, players: new Map([[p.id, p]]), owner: p.id, rev: 1, lastTick: Date.now(), lastActive: Date.now(), dirty: true, saving: null };
      rooms.set(code, room); await persist(room); json(response, 201, admission(room, p)); return true;
    }
    const match = /^\/api\/rooms\/([A-Z2-9]{6})(?:\/(join|events|action|leave|game|emote|presence))?$/.exec(url.pathname);
    if (!match) { json(response, 404, { error: 'This village room is not available.' }); return true; }
    const room = rooms.get(match[1]), endpoint = match[2] || 'state';
    if (!room) { json(response, 404, { error: 'This room is not on this host. Check the room code and invite link.' }); return true; }
    if (endpoint === 'join' && request.method === 'POST') {
      const input = await body(request), name = cleanName(input.name);
      if (!name) { json(response, 400, { error: 'Choose a player name of 1 to 20 characters.' }); return true; }
      if (room.players.size >= MAX_PLAYERS) { json(response, 409, { error: 'This village already has 6 players. A player can leave to make room.' }); return true; }
      if ([...room.players.values()].some(p => p.name.toLowerCase() === name.toLowerCase())) { json(response, 409, { error: 'Someone in this village already has that name. Choose another little name.' }); return true; }
      const p = player(name); room.players.set(p.id, p); room.rev++; room.lastActive = Date.now(); room.dirty = true;
      room.state.activity.unshift({ text: `${name} joined the village.`, kind: 'heart', at: room.state.elapsed }); room.state.activity = room.state.activity.slice(0, 16);
      publish(room); await persist(room); json(response, 200, admission(room, p)); return true;
    }
    const p = authenticate(request, room);
    if (!p) { json(response, 401, { error: 'Please join this room again to keep playing.' }); return true; }
    room.lastActive = Date.now();
    if (endpoint === 'state' && request.method === 'GET') { advance(room); json(response, 200, packet(room)); return true; }
    if (endpoint === 'events' && request.method === 'GET') {
      response.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      for (const old of p.streams) old.end(); p.streams.clear(); p.streams.add(response);
      response.write(`data: ${JSON.stringify(packet(room))}\n\n`);
      response.on('close', () => { p.streams.delete(response); p.lastSeen = Date.now(); }); publish(room); return true;
    }
    if (endpoint === 'game' && request.method === 'POST') {
      const input = await body(request);
      if (!Object.hasOwn(E.GAMES, input.game)) { json(response, 400, { error: 'Choose a game from the village arcade.' }); return true; }
      p.game = { id: token(), kind: input.game, at: Date.now(), used: false };
      json(response, 200, { gameSession: p.game.id }); return true;
    }
    if (endpoint === 'action' && request.method === 'POST') {
      const input = await body(request), action = input.action;
      if (!action || typeof action !== 'object') { json(response, 400, { error: 'Choose an action first.' }); return true; }
      if (['pause', 'speed', 'rename'].includes(action.type) && room.owner !== p.id) { json(response, 403, { error: 'The room host controls the village name, speed, and pause.' }); return true; }
      if (action.type === 'finishGame') {
        const game = p.game, elapsed = game ? (Date.now() - game.at) / 1000 : 0;
        const minimum = action.game === 'fireflies' ? 28 : 3;
        if (!game || game.used || game.id !== action.gameSession || game.kind !== action.game || elapsed < minimum || elapsed > (E.GAMES[action.game]?.duration || 0) + 120) { json(response, 400, { error: 'Finish your current arcade game before collecting its reward.' }); return true; }
        if (!Number.isInteger(action.score) || action.score < 0 || action.score > E.GAMES[action.game].maxScore) { json(response, 400, { error: 'This game score is invalid.' }); return true; }
        game.used = true;
      }
      advance(room); const result = E.dispatch(room.state, action);
      if (result.ok) {
        room.rev++; room.dirty = true;
        const building = action.id ? room.state.buildings.find(b => b.id === action.id) : result.buildingId ? room.state.buildings.find(b => b.id === result.buildingId) : null;
        if (building) p.position = { row: building.row, col: building.col };
        if (action.type === 'finishGame') p.bests[action.game] = Math.max(p.bests[action.game] || 0, action.score);
        if (!['skipOrder', 'pause', 'speed'].includes(action.type)) { room.state.activity.unshift({ text: `${p.name}: ${result.message}`, kind: action.type === 'build' ? 'build' : 'heart', at: room.state.elapsed }); room.state.activity = room.state.activity.slice(0, 16); }
        publish(room); await persist(room);
      }
      json(response, 200, { result, ...packet(room) }); return true;
    }
    if (endpoint === 'emote' && request.method === 'POST') {
      const input = await body(request), emotes = { hello: 'says hello to everyone!', heart: 'sends a little love to the village.', cheer: 'is cheering everyone on!' };
      if (!Object.hasOwn(emotes, input.emote)) { json(response, 400, { error: 'Choose a village greeting.' }); return true; }
      room.state.activity.unshift({ text: `${p.name} ${emotes[input.emote]}`, kind: 'heart', at: room.state.elapsed }); room.state.activity = room.state.activity.slice(0, 16); room.rev++; room.dirty = true; publish(room);
      json(response, 200, packet(room)); return true;
    }
    if (endpoint === 'presence' && request.method === 'POST') {
      const input = await body(request);
      if (Number.isInteger(input.row) && Number.isInteger(input.col) && input.row >= 0 && input.row < E.SIZE && input.col >= 0 && input.col < E.SIZE) p.position = { row: input.row, col: input.col };
      json(response, 200, { ok: true }); return true;
    }
    if (endpoint === 'leave' && request.method === 'POST') {
      for (const stream of p.streams) stream.end(); room.players.delete(p.id);
      if (room.owner === p.id && room.players.size) room.owner = room.players.keys().next().value;
      room.rev++; room.dirty = true; publish(room); await persist(room);
      json(response, 200, { ok: true }); return true;
    }
    json(response, 405, { error: 'That game action is not available.' }); return true;
  } catch (error) { if (!response.headersSent) json(response, 400, { error: error.message || 'The game request could not be completed.' }); return true; }
}
const ticker = setInterval(() => {
  for (const room of rooms.values()) {
    if (!room.players.size) continue;
    const active = [...room.players.values()].some(p => p.streams.size);
    if (active) { advance(room); room.rev++; room.dirty = true; publish(room); }
  }
}, 600);
const saver = setInterval(() => { for (const room of rooms.values()) if (room.dirty) persist(room); for (const [id, value] of limits) if (Date.now() - value.at > 60000) limits.delete(id); }, 5000);
ticker.unref(); saver.unref();
export async function closeRooms() { clearInterval(ticker); clearInterval(saver); for (const room of rooms.values()) for (const p of room.players.values()) for (const stream of p.streams) stream.end(); await Promise.all([...rooms.values()].map(persist)); }
