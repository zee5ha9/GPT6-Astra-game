(function (root) {
  'use strict';
  const KEY = 'willowbrook.coop.session';
  class VillageRooms {
    constructor(onUpdate, onStatus) { this.onUpdate = onUpdate; this.onStatus = onStatus; this.session = null; this.room = null; this.controller = null; this.revision = -1; this.connecting = false; this.retry = null; }
    get available() { return ['http:', 'https:'].includes(location.protocol); }
    get active() { return !!this.session; }
    get isHost() { return !!this.session && this.room?.owner === this.session.playerId; }
    async request(path, method = 'GET', body = null) {
      const headers = { 'Content-Type': 'application/json' };
      if (this.session) headers.Authorization = `Bearer ${this.session.token}`;
      const response = await fetch(path, { method, headers, ...(body ? { body: JSON.stringify(body) } : {}), cache: 'no-store' });
      let result; try { result = await response.json(); } catch { throw new Error('Multiplayer needs the included Willowbrook server. Open the game through its launcher.'); }
      if (!response.ok) throw new Error(result.error || 'The village connection needs a moment.');
      return result;
    }
    accept(payload) {
      if (!payload.state || !payload.room) return;
      if (payload.revision < this.revision) return;
      this.revision = payload.revision; this.room = payload.room; this.onUpdate(payload);
    }
    async enter(payload) {
      this.session = payload.session; this.revision = -1;
      localStorage.setItem(KEY, JSON.stringify(this.session)); this.accept(payload); this.stream(); return payload;
    }
    async create(name, state) { const result = await this.request('/api/rooms', 'POST', { name, state }); return this.enter(result); }
    async join(code, name) { const result = await this.request(`/api/rooms/${code.toUpperCase()}/join`, 'POST', { name }); return this.enter(result); }
    async reconnect() {
      if (!this.available) return false;
      let saved; try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return false; }
      if (!saved || !/^[A-Z2-9]{6}$/.test(saved.code) || !/^[a-f0-9]{48}$/.test(saved.token)) return false;
      this.session = saved;
      try { const payload = await this.request(`/api/rooms/${saved.code}`); this.revision = -1; this.accept(payload); this.stream(); return true; }
      catch { this.session = null; try { localStorage.removeItem(KEY); } catch { /* Solo progress stays available. */ } return false; }
    }
    async stream() {
      if (!this.session || this.connecting) return;
      this.controller?.abort(); this.controller = new AbortController(); const controller = this.controller, code = this.session.code;
      this.connecting = true;
      try {
        const response = await fetch(`/api/rooms/${code}/events`, { headers: { Authorization: `Bearer ${this.session.token}` }, signal: controller.signal, cache: 'no-store' });
        if (!response.ok || !response.body) throw new Error('The village connection was interrupted.');
        this.onStatus('connected'); const reader = response.body.getReader(), decoder = new TextDecoder(); let buffer = '';
        while (this.session && !controller.signal.aborted) {
          const chunk = await reader.read(); if (chunk.done) break; buffer += decoder.decode(chunk.value, { stream: true });
          let boundary;
          while ((boundary = buffer.indexOf('\n\n')) >= 0) { const message = buffer.slice(0, boundary); buffer = buffer.slice(boundary + 2); if (message.startsWith('data: ')) { try { this.accept(JSON.parse(message.slice(6))); } catch { /* Wait for the next complete village update. */ } } }
        }
      } catch (error) { if (!controller.signal.aborted && this.session) this.onStatus('reconnecting'); }
      finally {
        this.connecting = false;
        if (this.session && !controller.signal.aborted) this.retry = setTimeout(() => this.stream(), 1800);
      }
    }
    async action(action) { const payload = await this.request(`/api/rooms/${this.session.code}/action`, 'POST', { action }); this.accept(payload); return payload.result; }
    async startGame(game) { return this.request(`/api/rooms/${this.session.code}/game`, 'POST', { game }); }
    async emote(emote) { const payload = await this.request(`/api/rooms/${this.session.code}/emote`, 'POST', { emote }); this.accept(payload); }
    async presence(row, col) { if (this.session) try { await this.request(`/api/rooms/${this.session.code}/presence`, 'POST', { row, col }); } catch { /* Presence is decorative, never a game action. */ } }
    async leave() {
      if (this.session) try { await this.request(`/api/rooms/${this.session.code}/leave`, 'POST', {}); } catch { /* A player can return to solo even while offline. */ }
      this.session = null; this.room = null; this.controller?.abort(); clearTimeout(this.retry); this.revision = -1;
      try { localStorage.removeItem(KEY); } catch { /* The room is closed for this visit. */ }
    }
  }
  root.VillageRooms = VillageRooms;
})(window);
