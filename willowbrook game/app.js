(function () {
  'use strict';
  const E = window.Willowbrook, A = window.WillowArt;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const icon = (name, cls = '') => `<span${cls ? ` class="${cls}"` : ''}>${A.icon(name)}</span>`;
  const esc = A.esc;
  const SAVE_KEY = 'willowbrook.v1.village';
  const WELCOME_KEY = 'willowbrook.v1.welcomed';
  const fmt = n => Math.floor(n).toLocaleString();
  const short = n => n >= 100000 ? `${Math.floor(n / 1000)}k` : fmt(n);
  const humanTime = seconds => seconds < 60 ? `${Math.max(1, Math.ceil(seconds))}s` : `${Math.floor(seconds / 60)}m ${Math.ceil(seconds % 60)}s`;
  let state, selected = null, placement = null, buildAt = null, buildFilter = 'all', modalType = null;
  let lastFocus = null, lastFrame = Date.now(), lastSaved = 0, saveAvailable = true, savedErrorShown = false;
  let orderSignature = '', chapterSignature = '', inspectorSignature = '', quickSignature = '';
  let pendingImport = null, audioContext = null, renderedMap = new Map();
  let coOp, soloBackup = null, coOpStatus = '', coOpRevision = -1, arcadeSession = null, activeGame = null, gameTicket = null, gameSubmitting = false, villagersSignature = '', communitySignature = '';
  const COOP_BACKUP = 'willowbrook.solo.backup';
  let camera = { zoom: 1, x: 600, y: 380 }, drag = null, pinch = null;
  const pointers = new Map();
  let initialNotice = '';
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      state = E.restore(JSON.parse(raw));
      const away = Math.max(0, (Date.now() - state.savedAt) / 1000);
      E.advance(state, Math.min(E.MAX_OFFLINE, away));
      if (away > 90 && !state.settings.paused) initialNotice = 'Welcome back. Your village kept growing while you were away.';
    } else state = E.create();
  } catch (error) {
    state = E.create();
    try { const old = localStorage.getItem(SAVE_KEY); if (old) { localStorage.setItem(`${SAVE_KEY}.recovery`, old); initialNotice = 'The previous save could not be read. A recovery copy was kept on this device.'; } }
    catch { saveAvailable = false; initialNotice = 'This browser cannot save locally. Use Settings → Export village to keep a backup.'; }
  }
  function hydrate(root = document) { root.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = A.icon(el.dataset.icon); }); }
  hydrate();
  $('#world').innerHTML = A.world();
  $('#welcome-portrait').innerHTML = A.portrait(0);
  try { if (localStorage.getItem(WELCOME_KEY) || state.stats.crops) $('#welcome-note').hidden = true; } catch { /* The note remains available without browser storage. */ }
  function toast(text, error = false, symbol = 'check') {
    const el = document.createElement('div');
    el.className = `toast${error ? ' error' : ''}`;
    el.innerHTML = `${icon(error ? 'info' : symbol)}<div>${esc(text)}</div>`;
    $('#toasts').append(el);
    if ($('#toasts').children.length > 3) $('#toasts').firstElementChild.remove();
    setTimeout(() => { el.classList.add('leaving'); setTimeout(() => el.remove(), 300); }, error ? 4900 : 3800);
  }
  function chime(kind = 'collect') {
    if (window.CozySound) { window.CozySound.effect(kind); return; }
    if (!state.settings.sound) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      audioContext ||= new AudioCtx();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      const tones = kind === 'win' ? [523.25, 659.25, 783.99, 1046.5] : kind === 'build' ? [392, 523.25] : [659.25, 783.99];
      tones.forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator(), gain = audioContext.createGain(), start = audioContext.currentTime + index * .09;
        oscillator.type = 'sine'; oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0, start); gain.gain.linearRampToValueAtTime(.045, start + .02); gain.gain.exponentialRampToValueAtTime(.001, start + .4);
        oscillator.connect(gain); gain.connect(audioContext.destination); oscillator.start(start); oscillator.stop(start + .42);
      });
    } catch { /* Sound is optional; gameplay works without an audio device. */ }
  }
  function celebrate(count = 45) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#b0c781', '#dfb26e', '#cc9e9c', '#91afa4', '#f0db9c'];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('i'); piece.className = 'confetti';
      piece.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % colors.length]};animation-delay:${Math.random() * .6}s;animation-duration:${2.8 + Math.random() * 1.4}s;--drift:${Math.random() * 300 - 150}px;transform:rotate(${Math.random() * 180}deg)`;
      $('#celebration').append(piece); setTimeout(() => piece.remove(), 5200);
    }
  }
  function floatReward(result, el) {
    if (!result.gained || !el || !el.getBoundingClientRect) return;
    const box = el.getBoundingClientRect(), element = document.createElement('div');
    element.className = 'float-reward'; element.textContent = `+${Object.values(result.gained).reduce((a, b) => a + b, 0)}`;
    element.style.left = `${Math.min(innerWidth - 60, box.left + box.width / 2)}px`; element.style.top = `${box.top + box.height / 3}px`;
    document.body.append(element); setTimeout(() => element.remove(), 1600);
  }
  function save() {
    if (coOp?.active) {
      $('#save-status').textContent = coOpStatus === 'connected' ? 'Co-op · saved by your host' : 'Co-op · reconnecting';
      lastSaved = Date.now(); return;
    }
    state.savedAt = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state)); saveAvailable = true;
      $('#save-status').textContent = 'Saved on this device'; $('#saved-label').title = 'Your village saves automatically. Export a backup in Settings to move it to another browser or device.';
    } catch {
      saveAvailable = false; $('#save-status').textContent = 'Export to keep your village';
      if (!savedErrorShown) { toast('Local saving is unavailable. Export your village in Settings to keep your progress.', true); savedErrorShown = true; }
    }
    lastSaved = Date.now();
  }
  function forceRender() { orderSignature = chapterSignature = inspectorSignature = quickSignature = ''; renderedMap.clear(); render(); }
  async function run(action, options = {}) {
    const oldLevel = E.level(state);
    let result;
    try {
      if (coOp?.active) {
        if (!options.command) { toast('This action is only available in your solo village.', true); return { ok: false }; }
        result = await coOp.action(options.command);
      } else result = action();
    } catch (error) { toast(error.message, true); return { ok: false, error: error.message }; }
    if (!result.ok) { toast(result.error, true); return result; }
    if (options.select && result.buildingId) selected = { id: result.buildingId };
    if (options.closeModal) closeModal();
    render(); save(); chime(options.sound || 'collect');
    if (!options.quiet) {
      let text = result.message;
      if (options.listGains && result.gained) text = Object.entries(result.gained).map(([k, v]) => `+${v} ${E.RESOURCES[k]?.name.toLowerCase() || k}`).join(' · ');
      toast(text, false, options.symbol || 'check');
    }
    if (E.level(state) > oldLevel) {
      const unlocks = Object.values(E.BUILDINGS).filter(d => d.unlock > oldLevel && d.unlock <= E.level(state)).map(d => d.name.toLowerCase());
      setTimeout(() => toast(`Village level ${E.level(state)}!${unlocks.length ? ` Unlocked: ${unlocks.join(' and ')}.` : ' Your little village is flourishing.'}`, false, 'star'), 500);
      celebrate(25);
    }
    if (result.won) { setTimeout(() => { openFestival(); chime('win'); celebrate(100); }, 300); }
    return result;
  }
  function resourceCost(cost) { return `<div class="cost-list">${Object.entries(cost).map(([k, v]) => `<span class="cost-item${E.stock(state, k) < v ? ' short' : ''}" title="${esc(E.RESOURCES[k].name)}">${icon(k)}${fmt(v)}</span>`).join('')}</div>`; }
  function goalHTML(goal) { return `<div class="goal${goal.value >= goal.target ? ' completed' : ''}"><span>${goal.value >= goal.target ? A.icon('check') : ''}</span><span class="goal-label">${esc(goal.label)}</span><b>${fmt(Math.min(goal.value, goal.target))}/${fmt(goal.target)}</b></div>`; }
  function renderHud() {
    $('#coins-count').textContent = short(state.coins); $('#wood-count').textContent = short(state.inventory.wood); $('#stone-count').textContent = short(state.inventory.stone);
    $('#goods-count').textContent = short(Object.entries(state.inventory).filter(([k]) => !['wood', 'stone'].includes(k)).reduce((a, [, n]) => a + n, 0));
    const lvl = E.level(state), previous = E.LEVELS[lvl - 1], next = E.LEVELS[lvl];
    $('#level-number').textContent = String(lvl).padStart(2, '0');
    $('#level-ring-fill').style.strokeDashoffset = String(75.4 * (next ? 1 - (state.xp - previous) / (next - previous) : 0));
    $('.level-pill').title = next ? `Village level ${lvl} · ${state.xp - previous}/${next - previous} XP` : 'Village level 10 · A flourishing village';
    $('#population-label').innerHTML = `${E.population(state)} <small>/ ${E.capacity(state)}</small>`;
    $('#happiness-label').innerHTML = `${E.happiness(state)}<small>%</small>`;
    $('#happiness-fill').style.width = `${E.happiness(state)}%`;
    $('#happiness-note').textContent = `Happiness makes production ${Math.round((E.happiness(state) - 55) / 2)}% faster.`;
    const currentEvent = E.event(state);
    $('#event-chip').innerHTML = `${icon(currentEvent.icon)}${esc(currentEvent.name)}${currentEvent.bonus ? ' · +15% requests' : ''}`;
    $('#music-button').classList.toggle('playing', !!window.CozySound?.playing);
    $('#music-label').textContent = window.CozySound?.music ? window.CozySound.playing ? 'Now playing · The Willow Waltz' : 'Tap anywhere to start the Willow Waltz' : 'Music off · tap to tune in';
    $('#music-button').setAttribute('aria-pressed', String(!!window.CozySound?.music));
    $('#music-button').setAttribute('aria-label', window.CozySound?.music ? 'Turn background music off' : 'Turn background music on');
    $('#village-name').textContent = state.name;
    const weather = E.weather(state);
    $('#season-label').textContent = `${weather.season}, day ${weather.day}`;
    const weatherName = weather.kind === 'rainy' ? 'rain' : weather.kind === 'breezy' ? 'breeze' : 'sun';
    if ($('#weather-icon').dataset.current !== weatherName) { $('#weather-icon').innerHTML = A.icon(weatherName); $('#weather-icon').dataset.current = weatherName; }
    $('#weather-label').textContent = weather.kind === 'rainy' ? 'A soft rain. Crops grow a little faster.' : weather.kind === 'breezy' ? 'A gentle breeze through the willows' : 'A little sunshine goes a long way';
    const ready = state.buildings.filter(b => b.ready).length;
    $('#ready-count').textContent = ready; $('#collect-all').disabled = !ready;
    $('#collect-all').setAttribute('aria-label', `Collect goods from ${ready} ready building${ready === 1 ? '' : 's'}`);
    $('#speed-button').textContent = `${state.settings.speed}×`; $('#speed-button').setAttribute('aria-label', `Game speed: ${state.settings.speed} times. Click to change.`);
    $('#pause-overlay').hidden = !state.settings.paused;
    const pauseLabel = state.settings.paused ? 'Resume game' : 'Pause game';
    if ($('#pause-button').title !== pauseLabel) { $('#pause-button').innerHTML = A.icon(state.settings.paused ? 'play' : 'pause'); $('#pause-button').title = pauseLabel; $('#pause-button').setAttribute('aria-label', pauseLabel); }
    const soundLabel = `Turn sound ${state.settings.sound ? 'off' : 'on'}`;
    if ($('#sound-button').title !== soundLabel) { $('#sound-button').innerHTML = A.icon(state.settings.sound ? 'soundOn' : 'soundOff'); $('#sound-button').title = soundLabel; $('#sound-button').setAttribute('aria-label', soundLabel); }
    $('#sound-button').setAttribute('aria-pressed', String(state.settings.sound));
  }
  function renderMap() {
    const byPosition = new Map(state.buildings.map(b => [`${b.row},${b.col}`, b]));
    for (const tile of $$('#world .tile')) {
      const row = +tile.dataset.row, col = +tile.dataset.col, key = `${row},${col}`, b = byPosition.get(key);
      const p = b ? E.production(state, b) : null;
      const stage = b?.ready ? 2 : p?.time ? Math.min(2, Math.floor(b.progress / p.time * 3)) : 2;
      const signature = b ? `${b.id}|${b.type}|${b.level}|${b.crop}|${b.ready}|${stage}` : '';
      if (renderedMap.get(key) !== signature) {
        tile.querySelector('.structure-slot').innerHTML = b ? A.building(b, state) : '';
        renderedMap.set(key, signature);
        tile.setAttribute('aria-label', b ? `${E.BUILDINGS[b.type].name}, level ${b.level}${b.type === 'farm' ? `, ${E.CROPS[b.crop].name}` : ''}${b.ready ? ', ready to collect' : ''}. Row ${row + 1}, column ${col + 1}.` : `${E.terrain(row, col) === 'grass' ? 'Empty land, available to build' : E.terrain(row, col)}. Row ${row + 1}, column ${col + 1}.`);
      }
      tile.classList.toggle('selected', !!selected && (selected.id ? b?.id === selected.id : selected.row === row && selected.col === col));
      tile.classList.toggle('placeable', !!placement && E.empty(state, row, col));
      tile.classList.toggle('unavailable', !!placement && !E.empty(state, row, col));
    }
    const hint = placement ? `${icon(placement.moving ? 'move' : 'build')}<span>Choose a clear patch for your ${esc(E.BUILDINGS[placement.type].name.toLowerCase())}. <button class="cancel-placement" data-action="cancel-placement">Cancel</button></span>` : `${icon('pointer')}<span>${innerWidth < 760 ? 'Tap a building. Drag to explore. + to zoom.' : 'Tap a building to make a little magic.'}</span>`;
    if ($('#map-hint').innerHTML !== hint) $('#map-hint').innerHTML = hint;
  }
  function ordersHTML() {
    return state.orders.map(o => {
      const person = E.PEOPLE[o.person], can = E.canAfford(state, o.items);
      return `<article class="order-card" aria-label="${esc(person.name)}'s request"><div class="order-person"><span class="portrait">${A.portrait(o.person)}</span><div><strong>${esc(person.name)}’s ${o.person === 0 ? 'kitchen' : o.person === 2 ? 'little favor' : 'request'}</strong><small>${esc(person.role)}</small></div><button class="skip-order" data-action="skip-order" data-id="${o.id}" aria-label="Replace ${esc(person.name)}'s request for free" title="Replace this request for free">${A.icon('refresh')}</button></div><div class="order-goods">${Object.entries(o.items).map(([k, n]) => `<span class="order-good${E.stock(state, k) >= n ? ' met' : ''}">${icon(k)}<b>${Math.min(E.stock(state, k), n)}/${n}</b> ${esc(E.RESOURCES[k].name)}${E.stock(state, k) >= n ? `<i>${A.icon('check')}</i>` : ''}</span>`).join('')}</div><div class="order-bottom"><span class="order-reward">${icon('coins')}+${E.orderReward(state, o)} <small>+${o.xp} XP</small></span><button class="deliver-button" data-action="deliver" data-id="${o.id}" ${can ? '' : 'disabled'}>${can ? 'Deliver' : 'Gather goods'}${icon(can ? 'arrowRight' : 'time')}</button></div></article>`;
    }).join('');
  }
  function renderOrders() {
    const signature = JSON.stringify([state.orders, state.inventory, state.coins, E.tradeBonus(state), E.hall(state).level, E.event(state).bonus]);
    if (signature === orderSignature) return;
    orderSignature = signature; $('#order-list').innerHTML = ordersHTML();
  }
  function renderChapter() {
    const q = E.questProgress(state);
    const signature = JSON.stringify([state.quest, q?.goals]);
    if (signature === chapterSignature) return;
    chapterSignature = signature; $('#quest-nav-dot').hidden = !q?.complete;
    if (!q) { $('#chapter-card').innerHTML = `<div class="chapter-topline">${icon('flag')}A STORY WELL GROWN</div><h3>You made it a home.</h3><p class="chapter-subtitle">The festival was just the beginning. Keep building your own little world.</p><div class="chapter-bottom"><span>All 5 chapters complete</span><button data-action="festival">Celebrate ${icon('heart')}</button></div>`; return; }
    const fraction = q.goals.reduce((a, g) => a + Math.min(1, g.value / g.target), 0) / q.goals.length;
    $('#chapter-card').innerHTML = `<div class="chapter-topline">${icon('book')}YOUR STORY · CHAPTER ${String(state.quest + 1).padStart(2, '0')}</div><h3>${esc(q.name)}</h3><p class="chapter-subtitle">${esc(q.subtitle)}</p>${q.goals.map(goalHTML).join('')}<div class="quest-progress"><span style="width:${fraction * 100}%"></span></div><div class="chapter-bottom"><span class="chapter-reward">${icon('coins')}+${q.reward.coins}<small>+${q.reward.xp} XP</small></span><button class="${q.complete ? 'claim-button' : ''}" data-action="${q.complete ? 'claim-quest' : 'journal'}">${q.complete ? 'Claim reward' : 'Your journal'}${icon(q.complete ? 'star' : 'arrowRight')}</button></div>`;
  }
  function renderQuick() {
    const signature = `${E.level(state)}|${state.coins}|${state.inventory.wood}|${state.inventory.stone}`;
    if (signature === quickSignature) return;
    quickSignature = signature;
    $('#quick-build').innerHTML = ['farm', 'cottage', 'sawmill', 'coop'].map(type => {
      const d = E.BUILDINGS[type], locked = E.level(state) < d.unlock;
      return `<button class="quick-card${locked ? ' locked' : ''}" data-action="choose-build" data-type="${type}" aria-label="${locked ? `Unlock ${d.name} at level ${d.unlock}` : `Build ${d.name} for ${d.cost.coins} coins and resources`}"><span class="quick-art">${A.thumbnail(type)}</span><strong>${esc(d.name)}</strong><small>${locked ? `Village level ${d.unlock}` : type === 'farm' ? 'Plant a little possibility' : type === 'cottage' ? 'A place to belong' : 'Good things, made here'}</small><span class="quick-cost">${icon('coins')}${d.cost.coins}<small> coins</small></span><i class="add-badge">${A.icon(locked ? 'lock' : 'plus')}</i></button>`;
    }).join('');
  }
  function buildingStatus(b) {
    const p = E.production(state, b);
    if (!p.time) return '';
    if (b.ready >= p.capacity) return 'Storage full · ready to collect';
    if (b.type === 'bakery' && !b.working && state.inventory.wheat < 3) return 'Waiting for 3 wheat';
    if (state.settings.paused) return 'Taking a little break';
    return `${humanTime((p.time - b.progress) / state.settings.speed)} until next ${b.type === 'farm' ? 'harvest' : 'batch'}`;
  }
  function renderInspector() {
    const container = $('#inspector');
    if (!selected || placement) { container.hidden = true; return; }
    const b = state.buildings.find(x => x.id === selected.id);
    if (selected.id && !b) { selected = null; container.hidden = true; return; }
    container.hidden = false;
    if (!b) {
      const sig = `empty-${selected.row},${selected.col}`;
      if (inspectorSignature !== sig) { inspectorSignature = sig; container.innerHTML = `<button class="inspector-close" data-action="close-inspector" aria-label="Close selected plot">${A.icon('close')}</button><div class="inspector-head"><span class="inspector-art" style="padding:12px;color:#98ae78">${A.icon('sprout')}</span><div><h3>A little possibility.</h3><small>Clear land · ready for your ideas</small></div></div><p class="inspector-description">A cozy cottage, a patch of carrots, or something entirely new. What will grow here?</p><div class="inspector-actions"><button class="button primary" data-action="build-here">${icon('plus')}Build on this plot</button></div>`; }
      return;
    }
    const p = E.production(state, b), d = E.BUILDINGS[b.type];
    const signature = JSON.stringify([b.id, b.type, b.level, b.crop, b.ready, E.level(state), state.coins, state.inventory, b.working]);
    if (signature !== inspectorSignature) {
      inspectorSignature = signature;
      let extra = b.type === 'hall' ? `Room for ${E.capacity(state)} neighbors. ${b.level > 1 ? `Requests pay ${(b.level - 1) * 5}% more.` : 'Upgrade for a bigger village and better request rewards.'}` : b.type === 'park' ? `Adds ${b.level * 8} happiness. A lovely place to stop and smell the blossoms.` : d.description;
      container.innerHTML = `<button class="inspector-close" data-action="close-inspector" aria-label="Close selected building">${A.icon('close')}</button><div class="inspector-head"><span class="inspector-art">${A.thumbnail(b.type, b.crop, b.level)}</span><div><h3>${esc(d.name)}</h3><small>LEVEL ${b.level}${b.level === 3 ? ' · FULLY GROWN' : ''}${b.type === 'farm' ? ` · ${esc(E.CROPS[b.crop].name).toUpperCase()}` : ''}</small></div></div><p class="inspector-description">${esc(extra)}</p>${p.time ? `<div class="production-row"><strong>${icon(p.resource)}${b.ready ? `${b.ready * p.amount} ready` : `${p.amount} per batch`}</strong><span id="production-time">${buildingStatus(b)}</span></div><div class="progress-track"><span id="production-fill" style="width:${b.ready >= p.capacity ? 100 : b.progress / p.time * 100}%"></span></div>` : ''}${b.type === 'farm' ? `<div class="crop-options" aria-label="Choose a crop">${Object.entries(E.CROPS).map(([key, crop]) => `<button class="crop-option${b.crop === key ? ' active' : ''}" data-action="plant" data-crop="${key}" data-id="${b.id}" aria-label="Plant ${crop.name}${E.level(state) < crop.unlock ? `, unlocks at level ${crop.unlock}` : ''}" aria-pressed="${b.crop === key}" ${(E.level(state) < crop.unlock || !!b.ready) ? 'disabled' : ''}>${icon(key)}${crop.name}<small>${E.level(state) < crop.unlock ? `Level ${crop.unlock}` : `~${crop.time}s`}</small></button>`).join('')}</div>` : ''}<div class="inspector-actions">${p.time ? `<button class="button primary" data-action="collect" data-id="${b.id}" ${b.ready ? '' : 'disabled'}>${icon('basket')}${b.ready ? `Collect ${b.ready * p.amount}` : 'Growing…'}</button>` : ''}<button class="button ${p.time ? 'secondary' : 'primary'}" data-action="upgrade" data-id="${b.id}" ${b.level >= 3 ? 'disabled' : ''}>${icon(b.level < 3 ? 'arrowUp' : 'check')}${b.level < 3 ? 'Upgrade' : 'Fully upgraded'}</button></div><div class="inspector-footer"><button data-action="move" data-id="${b.id}">${icon('move')}Move building</button>${b.type !== 'hall' ? `<button class="danger-link" data-action="remove" data-id="${b.id}">${icon('trash')}Remove</button>` : '<button data-action="settings">Rename village</button>'}</div>`;
    } else if (p.time) {
      $('#production-time').textContent = buildingStatus(b);
      $('#production-fill').style.width = `${b.ready >= p.capacity ? 100 : Math.min(100, b.progress / p.time * 100)}%`;
    }
  }
  function renderCommunity() {
    const players = coOp?.room?.players || [], signature = JSON.stringify([E.population(state), players]);
    if (signature !== villagersSignature) { villagersSignature = signature; $('#villager-layer').innerHTML = A.villagers(E.population(state), players); }
    if (signature === communitySignature) return;
    communitySignature = signature;
    $('#friends-nav-dot').hidden = !coOp?.active;
    $('#community-card').innerHTML = coOp?.active ? `<div class="avatar-stack">${players.map((p, i) => `<span>${A.portrait(i % E.PEOPLE.length)}</span>`).join('')}<small>${players.filter(p => p.online).length} here now</small></div><p class="room-label"><i class="live-dot"></i>CO-OP VILLAGE · ${coOp.session.code}</p><h3>A little better, together.</h3><p>Shared harvests, shared dreams. ${players.length} of 6 players have a place in this village.</p><button class="button secondary" data-action="friends">${icon('friends')}Your village friends</button>` : `<div class="avatar-stack">${[0, 1, 2].map(i => `<span>${A.portrait(i)}</span>`).join('')}<small>room for everyone</small></div><h3>Bring a little company.</h3><p>Invite up to five friends to grow the same village. Build together, play the arcade, and celebrate every little thing.</p><button class="button secondary" data-action="friends">${icon('friends')}Play with friends</button>`;
  }
  function renderMiniGames() {
    $('#mini-game-grid').innerHTML = Object.entries(E.GAMES).map(([key, game]) => `<button class="mini-game-card" data-action="start-game" data-game="${key}" aria-label="Play ${esc(game.name)}"><span class="game-image">${A.gameScene(key)}</span><strong>${esc(game.name)}</strong><small>${esc(game.tagline)}</small><span class="game-meta">${icon('coins')}Village rewards ${icon('arrowRight')}</span></button>`).join('');
  }
  function render() { renderHud(); renderMap(); renderOrders(); renderChapter(); renderQuick(); renderInspector(); renderCommunity(); }
  function closeInspector() { selected = null; inspectorSignature = ''; renderMap(); renderInspector(); }
  function setPlacement(type, moving = null) {
    placement = { type, moving }; selected = null; buildAt = null; closeModal(); render();
    if (innerWidth < 760) $('.world-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast(`Choose a clear patch of grass for your ${E.BUILDINGS[type].name.toLowerCase()}.`, false, moving ? 'move' : 'build');
  }
  async function chooseBuild(type) {
    const d = E.BUILDINGS[type];
    if (E.level(state) < d.unlock) { toast(`${d.name} unlocks at village level ${d.unlock}. Harvest and deliver requests to earn XP.`, true); return; }
    if (!E.canAfford(state, d.cost)) { toast(`For ${d.name.toLowerCase()}, you need ${Object.entries(d.cost).map(([k, n]) => `${n} ${E.RESOURCES[k].name.toLowerCase()}`).join(', ')}.`, true); return; }
    if (type === 'cottage' && E.population(state) + 4 > E.capacity(state)) { toast('Upgrade your village hall to welcome more neighbors.', true); return; }
    if (buildAt) {
      const target = { ...buildAt };
      const result = await run(() => E.build(state, type, target.row, target.col), { select: true, closeModal: true, sound: 'build', command: { type: 'build', building: type, row: target.row, col: target.col } });
      if (result.ok) { buildAt = null; render(); }
    } else setPlacement(type);
  }
  async function selectTile(row, col) {
    if (coOp?.active) coOp.presence(row, col);
    if (placement) {
      const current = { ...placement };
      const command = current.moving ? { type: 'move', id: current.moving, row, col } : { type: 'build', building: current.type, row, col };
      const result = await run(() => current.moving ? E.move(state, current.moving, row, col) : E.build(state, current.type, row, col), { sound: 'build', command });
      if (result.ok) { placement = null; selected = { id: current.moving || result.buildingId }; render(); }
      return;
    }
    const b = E.at(state, row, col);
    if (b) { selected = { id: b.id }; render(); }
    else if (E.terrain(row, col) === 'grass') { selected = { row, col }; render(); }
    else { closeInspector(); if (E.terrain(row, col) === 'water') toast('Willow Creek. A little room for the ducks.', false, 'leaf'); else if (E.terrain(row, col) === 'tree') toast('The old willows are part of the village. Build on the clear grass nearby.', false, 'leaf'); }
  }
  function openModal(type, content, compact = false) {
    if (arcadeSession && modalType === 'game' && type !== 'game') { arcadeSession.stop(); arcadeSession = null; activeGame = null; gameTicket = null; }
    if ($('#modal-backdrop').hidden) lastFocus = document.activeElement;
    modalType = type; $('#modal').className = `modal${compact ? ' compact' : ''}`;
    $('#modal').innerHTML = `<button class="modal-close" data-action="close-modal" aria-label="Close dialog">${A.icon('close')}</button>${content}`;
    $('#modal-backdrop').hidden = false; document.body.style.overflow = 'hidden';
    $('.app-header').inert = true; $('.app-shell').inert = true;
    $('#modal').scrollTop = 0; $('#modal').focus({ preventScroll: true });
    $$('.nav-button').forEach(button => button.classList.toggle('active', button.dataset.action === type));
  }
  function closeModal() {
    if (arcadeSession) { arcadeSession.stop(); arcadeSession = null; activeGame = null; gameTicket = null; }
    if ($('#modal-backdrop').hidden) return;
    $('#modal-backdrop').hidden = true; modalType = null; document.body.style.overflow = '';
    $('.app-header').inert = false; $('.app-shell').inert = false;
    $$('.nav-button').forEach(button => button.classList.toggle('active', button.dataset.action === 'village'));
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
  }
  function openBuild(filter = 'all') {
    buildFilter = filter;
    const cards = Object.entries(E.BUILDINGS).filter(([key, d]) => key !== 'hall' && (filter === 'all' || d.category === filter)).map(([key, d]) => {
      const locked = E.level(state) < d.unlock, can = E.canAfford(state, d.cost);
      return `<article class="catalog-card${locked ? ' locked' : ''}"><div class="catalog-art">${A.thumbnail(key)}${locked ? `<span class="unlock-badge">${icon('lock')}Level ${d.unlock}</span>` : ''}</div><h3>${esc(d.name)}</h3><p>${esc(d.description)}</p>${resourceCost(d.cost)}<button class="button ${can && !locked ? 'primary' : 'secondary'}" data-action="choose-build" data-type="${key}" ${locked ? 'disabled' : ''}>${icon(locked ? 'lock' : 'plus')}${locked ? `Unlock at level ${d.unlock}` : can ? buildAt ? 'Build on this plot' : 'Choose a spot' : 'Need more resources'}</button></article>`;
    }).join('');
    openModal('build', `<p class="eyebrow">DREAM A LITTLE. BUILD A LITTLE.</p><h2 id="modal-title">A place for everything.</h2><p class="modal-subtitle">${buildAt ? 'Choose what you would like to build on the selected plot.' : 'Choose a building, then tap a clear patch of grass in your village.'} Every building can be moved later.</p><div class="filter-tabs" role="group" aria-label="Filter buildings">${[['all', 'Everything'], ['grow', 'Grow'], ['work', 'Make & trade'], ['community', 'Community']].map(([key, label]) => `<button data-action="filter-build" data-filter="${key}" class="${filter === key ? 'active' : ''}" aria-pressed="${filter === key}">${label}</button>`).join('')}</div><div class="catalog-grid">${cards}</div>`);
  }
  function openJournal() {
    const lvl = E.level(state), previous = E.LEVELS[lvl - 1], next = E.LEVELS[lvl];
    const chapters = E.QUESTS.map((q, i) => {
      const done = i < state.quest, current = i === state.quest, goals = q.goals.map(g => ({ label: g.label, target: g.target, value: g.get(state) }));
      return `<article class="journal-chapter ${current ? 'current' : done ? 'done' : 'locked'}"><span class="journal-label">CHAPTER ${String(i + 1).padStart(2, '0')} · ${done ? 'COMPLETE' : current ? 'YOUR NEXT LITTLE ADVENTURE' : 'UP AHEAD'}</span><h3>${esc(q.name)}</h3><p>${esc(q.subtitle)}</p>${done ? `<div class="goal completed"><span>${A.icon('check')}</span><span>A chapter to remember. Reward collected.</span></div>` : goals.map(goalHTML).join('')}${current && goals.every(g => g.value >= g.target) ? `<button class="button primary" data-action="claim-quest">${icon('star')}Claim ${q.reward.coins} coins & ${q.reward.xp} XP</button>` : ''}</article>`;
    }).join('');
    openModal('journal', `<p class="eyebrow">EVERY LITTLE THING ADDS UP</p><h2 id="modal-title">Your village story.</h2><p class="modal-subtitle">Five chapters take you from a quiet patch of land to a village worth celebrating. Complete a chapter and claim its reward to begin the next.</p><div class="level-overview">${icon('star')}<div><strong>Village level ${lvl}</strong> <small>· ${next ? `${fmt(state.xp - previous)} / ${fmt(next - previous)} XP to the next level` : 'A little world, fully grown'}</small><div class="progress-track"><span style="width:${next ? (state.xp - previous) / (next - previous) * 100 : 100}%"></span></div></div></div><button class="text-button" data-action="badges" style="margin-top:17px">Your village badges ${icon('star')}</button>${chapters}`);
  }
  function openInventory() {
    const cards = Object.entries(E.RESOURCES).filter(([key]) => key !== 'coins').map(([key, d]) => {
      const amount = state.inventory[key], price = Math.floor(d.price * (1 + E.tradeBonus(state)));
      return `<article class="inventory-card">${icon(key)}<strong>${fmt(amount)}</strong><small>${esc(d.name)}</small><div class="sell-controls"><button data-action="sell" data-resource="${key}" data-amount="1" ${amount < 1 ? 'disabled' : ''} title="Sell 1 for ${price} coins">Sell 1 · ${price}c</button><button data-action="sell" data-resource="${key}" data-amount="5" ${amount < 5 ? 'disabled' : ''} title="Sell 5 for ${Math.floor(5 * d.price * (1 + E.tradeBonus(state)))} coins">Sell 5</button></div></article>`;
    }).join('');
    openModal('inventory', `<p class="eyebrow">FROM YOUR VILLAGE, WITH LOVE</p><h2 id="modal-title">Good things in store.</h2><p class="modal-subtitle">Your barn has room for all your goods. Fill requests for better rewards, or sell a little extra here.</p><div class="inventory-grid">${cards}</div><p class="inventory-note">${E.tradeBonus(state) ? `Your markets add ${Math.round(E.tradeBonus(state) * 100)}% to sales and request rewards. ` : 'A little market boosts your sales and request rewards. '}Keep wheat for the bakery: it uses 3 wheat for each batch of bread. Seeds are free and crop patches replant themselves.</p>`);
  }
  function openSettings() {
    openModal('settings', `<p class="eyebrow">MAKE IT YOUR OWN</p><h2 id="modal-title">The little details.</h2><div class="settings-field"><label for="town-name-input">YOUR VILLAGE NAME</label><form id="rename-form" class="settings-input-row"><input id="town-name-input" value="${esc(state.name)}" maxlength="28" minlength="1" required autocomplete="off"><button class="button secondary" type="submit">Save name</button></form></div><div class="settings-row"><div><h3>A little sound</h3><p>Soft chimes for everyday accomplishments.</p></div><button class="button secondary" data-action="toggle-sound">${icon(state.settings.sound ? 'soundOn' : 'soundOff')}${state.settings.sound ? 'Sound on' : 'Sound off'}</button></div><div class="settings-row"><div><h3>Your own pace</h3><p>Speed up production or take a quiet break.</p></div><button class="button secondary" data-action="toggle-speed">${state.settings.speed}× speed</button></div><div class="settings-row"><div><h3>Keep your village safe</h3><p>${saveAvailable ? 'Saved automatically in this browser.' : 'Local saving unavailable. Please export a backup.'}</p></div>${icon('leaf')}</div><div class="settings-buttons"><button class="button secondary" data-action="export">${icon('download')}Export village</button><button class="button secondary" data-action="import">${icon('upload')}Import village</button></div><p class="settings-smallprint">Your village belongs to this browser on this device. Export a backup to move it or keep it before clearing browser data. While you’re away, production continues for up to 4 hours, until each building’s storage is full. Paused villages stay paused.</p><div class="settings-danger"><button data-action="reset">Start a new village</button></div>`, true);
    const audioPanel = document.createElement('div');
    audioPanel.innerHTML = `<div class="settings-row"><div><h3>Willow radio</h3><p>Original piano, warm chords, and a gentle breeze.</p></div><button class="button secondary" data-action="toggle-music">${icon('music')}Music ${window.CozySound.music ? 'on' : 'off'}</button></div><div class="settings-row"><div><h3>Music & effects volume</h3><p>A little softer or a little louder.</p></div><input class="volume-slider" id="volume-slider" type="range" min="0" max="100" value="${Math.round(window.CozySound.level * 100)}" aria-label="Music and effects volume"></div>`;
    $('#modal-title').after(audioPanel);
    const effectButton = $('#modal [data-action="toggle-sound"]'); effectButton.innerHTML = `${icon(window.CozySound.effects ? 'soundOn' : 'soundOff')}Effects ${window.CozySound.effects ? 'on' : 'off'}`;
    if (coOp?.active) { $('#modal [data-action="import"]').disabled = true; $('#modal [data-action="reset"]').disabled = true; if (!coOp.isHost) { $('#town-name-input').disabled = true; $('#rename-form button').disabled = true; $('#modal [data-action="toggle-speed"]').disabled = true; } }
  }
  function openArcade() {
    const cards = Object.entries(E.GAMES).map(([key, game]) => `<article class="catalog-card"><div class="catalog-art">${A.gameScene(key)}</div><h3>${esc(game.name)}</h3><p>${esc(game.tagline)} ${key === 'fireflies' ? 'Catch the glowing lights before the evening ends.' : key === 'pairs' ? 'Find matching fruits and crops in the garden.' : 'Reel in at just the right moment for a fresh catch.'}</p><p class="arcade-card-note">Best: ${state.games.bests[key]} points · ${key === 'pairs' ? 'Up to 90' : game.duration} seconds</p><button class="button primary" data-action="start-game" data-game="${key}">${icon('play')}Play a little</button></article>`).join('');
    const players = coOp?.room?.players || [];
    const leaderboard = players.length ? `<div class="leaderboard"><h3>A little friendly competition.</h3>${players.map(p => `<div class="leaderboard-row"><strong>${esc(p.name)}</strong><span>${Object.values(p.bests || {}).reduce((a, n) => a + n, 0)} best-score points</span></div>`).join('')}</div>` : '';
    openModal('arcade', `<p class="eyebrow">SMALL GAMES. LOVELY LITTLE REWARDS.</p><h2 id="modal-title">The village arcade.</h2><p class="modal-subtitle">Your village keeps growing while you play. Earn coins, XP, and a fresh catch to bring back home.</p><div class="arcade-picker">${cards}</div>${leaderboard}<button class="text-button" data-action="badges" style="margin-top:20px">Your village badges ${icon('star')}</button>`);
  }
  async function startArcade(kind) {
    if (!Object.hasOwn(E.GAMES, kind) || gameSubmitting) return;
    try {
      gameTicket = coOp?.active ? (await coOp.startGame(kind)).gameSession : null;
      activeGame = kind; const game = E.GAMES[kind];
      openModal('game', `<p class="eyebrow">A LITTLE TIME FOR YOURSELF</p><h2 id="modal-title">${esc(game.name)}</h2><p class="modal-subtitle">${kind === 'fireflies' ? 'Tap the glowing fireflies. Golden ones are worth three points.' : kind === 'pairs' ? 'Turn over two cards at a time and find all eight matching pairs.' : 'Tap Reel in when the marker is inside the green zone. You have five casts.'}</p><div id="arcade-root"></div>`);
      arcadeSession = window.CozyGames.start(kind, $('#arcade-root'), async completed => {
        const ticket = gameTicket; arcadeSession = null; activeGame = null; gameSubmitting = true;
        const result = await run(() => E.finishGame(state, kind, completed.score), { quiet: true, sound: 'win', command: { type: 'finishGame', game: kind, score: completed.score, gameSession: ticket } });
        gameSubmitting = false;
        if (!result.ok) { openArcade(); return; }
        celebrate(25);
        openModal('game-result', `<div class="game-result">${icon('star')}<p class="eyebrow">A WELL-EARNED LITTLE BREAK</p><h2 id="modal-title">${completed.score > 0 ? 'That was lovely.' : 'A little practice goes a long way.'}</h2><div class="result-score">${completed.score}</div><div class="result-subtitle">${esc(game.name.toUpperCase())} · POINTS</div><div class="result-rewards">${Object.entries(result.gained).filter(([, n]) => n > 0).map(([key, n]) => `<span>${icon(key === 'xp' ? 'star' : key)}+${n}${key === 'xp' ? ' XP' : ''}</span>`).join('')}</div><div class="result-actions"><button class="button secondary" data-action="arcade">All games</button><button class="button primary" data-action="start-game" data-game="${kind}">${icon('play')}Play again</button></div><button class="text-button" data-action="close-modal" style="margin-top:20px">Back to the village ${icon('arrowRight')}</button></div>`, true);
      });
    } catch (error) { toast(error.message, true); }
  }
  function openBadges() {
    const cards = E.ACHIEVEMENTS.map(a => {
      const claimed = state.achievements.includes(a.id), value = Math.min(a.target, a.value(state)), can = !claimed && value >= a.target;
      return `<article class="badge-card${claimed ? ' claimed' : ''}">${icon(a.icon)}<div><h3>${esc(a.name)}</h3><p>${esc(a.description)}</p><div class="progress-track"><span style="width:${value / a.target * 100}%"></span></div><small>${value}/${a.target} · ${a.coins} coins, ${a.xp} XP</small><br><button data-action="claim-badge" data-id="${a.id}" ${!can ? 'disabled' : ''}>${claimed ? 'Badge earned' : can ? 'Claim your badge' : 'A little further to go'}</button></div></article>`;
    }).join('');
    openModal('badges', `<p class="eyebrow">LITTLE THINGS WORTH CELEBRATING</p><h2 id="modal-title">A pocketful of badges.</h2><p class="modal-subtitle">Grow, build, play, and help your neighbors. Every milestone comes with a little reward.</p><div class="badge-grid">${cards}</div>`);
  }
  function openEvent() {
    const e = E.event(state);
    openModal('event', `<p class="eyebrow">TODAY IN THE VALLEY</p><h2 id="modal-title">${esc(e.name)}.</h2><p class="modal-subtitle">${esc(e.description)}</p><div class="confirm-art">${e.bonus ? A.thumbnail('market') : A.gameScene('fireflies')}</div><div class="confirm-actions"><button class="button secondary" data-action="close-modal">Back to the village</button><button class="button primary" data-action="arcade">${icon('gamepad')}Take a little break</button></div>`, true);
  }
  function rememberSolo() { soloBackup = JSON.parse(JSON.stringify(state)); try { localStorage.setItem(COOP_BACKUP, JSON.stringify(soloBackup)); } catch { /* The backup also stays available for this visit. */ } }
  async function openFriends() {
    if (coOp?.active) { renderFriends(); return; }
    let info = null;
    if (coOp.available) try { const response = await fetch('/api/info'); if (response.ok) info = await response.json(); } catch { /* Show the local launcher instructions. */ }
    const inviteCode = new URLSearchParams(location.search).get('room') || '';
    const available = !!info?.multiplayer;
    openModal('friends', `<p class="eyebrow">GOOD THINGS HAPPEN TOGETHER</p><h2 id="modal-title">A village for your friends.</h2><p class="modal-subtitle">Up to six players share one village, its goods, and its story. Build together, help neighbors, and play the arcade.</p>${available ? `<div class="friends-forms"><form id="create-room-form" class="friends-form-card"><h3>Make a little room.</h3><p>Share your current village. Your solo village stays safely backed up on this device.</p><label for="host-name">YOUR PLAYER NAME</label><input id="host-name" maxlength="20" required placeholder="A little name for you" autocomplete="nickname"><button class="button primary" type="submit">${icon('friends')}Create co-op village</button></form><form id="join-room-form" class="friends-form-card"><h3>Join your friends.</h3><p>Open your friend’s invite link, or enter their room code here on the same host.</p><label for="guest-name">YOUR PLAYER NAME</label><input id="guest-name" maxlength="20" required placeholder="What should we call you?" autocomplete="nickname"><label for="room-code-input">ROOM CODE</label><input id="room-code-input" maxlength="6" minlength="6" required value="${esc(inviteCode)}" placeholder="ABC234" autocomplete="off" style="text-transform:uppercase;letter-spacing:3px"><button class="button secondary" type="submit">${icon('arrowRight')}Join village</button></form></div><p class="host-note">${info.lan ? 'Your host is open to players on the same network. Share the invite address shown after creating a room.' : 'For friends on phones or other computers, use the “Host a co-op village” launcher. It opens this game to your home network.'} Online play across the internet needs the included server running on a web host.</p>` : `<div class="host-note"><strong>Start the co-op launcher to invite friends.</strong><br>Close this file preview and run <strong>Host-Coop.cmd</strong> from the Willowbrook folder. Then open Friends in the browser window it launches. Node.js 18 or later is required by the room server.</div><div class="confirm-actions"><button class="button secondary" data-action="close-modal">Keep playing solo</button><button class="button primary" data-action="help">A little help</button></div>`}`);
  }
  function renderFriends() {
    const room = coOp.room, online = room.players.filter(p => p.online).length;
    const code = coOp.session.code, info = coOp.hostInfo;
    const origin = info?.addresses?.[0] || location.origin, link = `${origin}/?room=${code}`;
    const rows = room.players.map((p, i) => `<div class="friend-row"><span class="portrait">${A.portrait(i % E.PEOPLE.length)}</span><div><strong>${esc(p.name)}${p.id === coOp.session.playerId ? ' · you' : ''}</strong><small>${p.id === room.owner ? 'Your village host' : 'A very good neighbor'}</small></div><span class="friend-status">${p.online ? '<i class="live-dot"></i>Here now' : 'Out for a little walk'}</span></div>`).join('');
    const feed = state.activity.slice(0, 6).map(a => `<p>${icon(a.kind === 'build' ? 'build' : a.kind === 'star' ? 'star' : 'heart')}${esc(a.text)}</p>`).join('');
    openModal('friends', `<p class="eyebrow"><i class="live-dot"></i>CO-OP VILLAGE · ${online} HERE NOW</p><h2 id="modal-title">A little better, together.</h2><p class="modal-subtitle">This is ${esc(state.name)}, shared with your friends. Everyone can build, harvest, trade, and earn village rewards.</p><div class="room-code-box"><div><small>YOUR PRIVATE ROOM CODE</small><strong>${code}</strong></div><button class="button secondary" data-action="copy-invite">${icon('copy')}Copy invite</button></div><input class="room-link-field" value="${esc(link)}" readonly aria-label="Village invite link">${rows}<div class="room-emotes"><button class="button secondary" data-action="emote" data-emote="hello">${icon('friends')}Say hello</button><button class="button secondary" data-action="emote" data-emote="heart">${icon('heart')}A little love</button><button class="button secondary" data-action="emote" data-emote="cheer">${icon('star')}Cheer on</button></div><div class="room-feed">${feed}</div><p class="host-note">Room progress saves on this host. Keep the host running while friends play. The host controls the village’s name, speed, and pause. Your solo village is waiting for you whenever you leave.</p><div class="room-actions"><button class="button secondary" data-action="arcade">${icon('gamepad')}Play the arcade</button><button class="text-button" data-action="leave-room">Return to solo village</button></div>`);
  }
  async function leaveRoom() {
    await coOp.leave();
    try { state = E.restore(soloBackup || JSON.parse(localStorage.getItem(COOP_BACKUP) || 'null')); } catch { state = E.create(); }
    soloBackup = null; coOpStatus = ''; coOpRevision = -1; selected = null; placement = null; closeModal(); lastFrame = Date.now(); forceRender(); save(); toast('Back to your own little village.', false, 'leaf');
  }
  function openHelp() {
    openModal('help', `<p class="eyebrow">A FEW SEEDS OF WISDOM</p><h2 id="modal-title">Welcome to the slow life.</h2><p class="modal-subtitle">No timers to beat. No wrong turns. Just a little village waiting to become yours.</p><div class="help-grid"><article class="help-card">${icon('basket')}<h3>Grow & gather.</h3><p>Tap your golden wheat patch, then Collect. Crops replant automatically with free seeds. A floating basket means goods are ready. Use “Collect ready goods” to gather everything at once.</p></article><article class="help-card">${icon('build')}<h3>Make room for more.</h3><p>Open Build, choose a building, then tap clear grass. Tap any building to move or upgrade it. Cottages bring neighbors; upgrade the village hall when your village is full.</p></article><article class="help-card">${icon('heart')}<h3>Be a good neighbor.</h3><p>Fill requests on the village board to earn coins and XP. You can replace a request for free. Need coins sooner? Sell spare goods in Storage. Mills supply timber and workshops supply stone.</p></article><article class="help-card">${icon('book')}<h3>Write your story.</h3><p>Follow your journal’s five chapters and claim each reward. Level up to unlock hen houses, gardens, markets, berries, a bakery, and pumpkins. Your final goal: throw a village festival!</p></article></div><p class="inventory-note">Tap or click to select. Drag to explore the map, and use + / − or a pinch to zoom. Each game day lasts 3 minutes at normal speed. Seasons change every 6 days. Rain helps crops; gardens make all production faster. For a bakery to run, keep at least 3 wheat in storage.</p><div class="shortcut-row"><span><kbd>B</kbd>Build</span><span><kbd>I</kbd>Storage</span><span><kbd>J</kbd>Journal</span><span><kbd>C</kbd>Collect all</span><span><kbd>Space</kbd>Pause</span><span><kbd>Esc</kbd>Close / cancel</span></div><p class="settings-smallprint" style="margin-top:14px">Keyboard map controls: Tab to the map, use arrow keys to explore a plot at a time, and press Enter to select. The game follows your device’s reduced-motion preference.</p>`);
  }
  function openUpgrade(id) {
    const b = state.buildings.find(x => x.id === id); if (!b || b.level >= 3) return;
    const cost = E.upgradeCost(b), newLevel = b.level + 1;
    const benefit = b.type === 'hall' ? `Room for ${[0, 12, 20, 32][newLevel]} neighbors and ${newLevel === 2 ? 5 : 10}% extra coins from requests.` : b.type === 'cottage' ? `Room for ${newLevel * 4} neighbors, more rent, and room for ${newLevel + 1} completed batches.` : b.type === 'park' ? `${newLevel * 8} happiness from this garden. Happy villages produce goods faster.` : `Bigger harvests, faster production, and storage for ${newLevel + 1} completed batches.`;
    openModal('upgrade', `<div class="confirm-art">${A.thumbnail(b.type, b.crop, newLevel)}</div><p class="eyebrow">A LITTLE BETTER, EVERY DAY</p><h2 id="modal-title">${esc(E.BUILDINGS[b.type].name)}, level ${newLevel}.</h2><p class="modal-subtitle">${benefit}</p>${resourceCost(cost)}${E.level(state) < newLevel ? `<p class="inventory-note">Unlock this upgrade at village level ${newLevel}.</p>` : ''}<div class="confirm-actions"><button class="button secondary" data-action="close-modal">Maybe later</button><button class="button primary" data-action="confirm-upgrade" data-id="${id}" ${!E.canAfford(state, cost) || E.level(state) < newLevel ? 'disabled' : ''}>${icon('arrowUp')}Upgrade</button></div>`, true);
  }
  function openRemove(id) {
    const b = state.buildings.find(x => x.id === id); if (!b || b.type === 'hall') return;
    const back = E.refund(b);
    openModal('remove', `<div class="confirm-art">${A.thumbnail(b.type, b.crop, b.level)}</div><p class="eyebrow">ROOM FOR A NEW IDEA</p><h2 id="modal-title">Remove this ${esc(E.BUILDINGS[b.type].name.toLowerCase())}?</h2><p class="modal-subtitle">You’ll get half of its building and upgrade costs back. Ready goods are collected, and any wheat in the oven is returned.${b.type === 'cottage' ? ` Its ${b.level * 4} neighbors will move away.` : ''}</p>${resourceCost(back)}<div class="confirm-actions"><button class="button secondary" data-action="close-modal">Keep it</button><button class="button danger" data-action="confirm-remove" data-id="${id}">${icon('trash')}Remove building</button></div>`, true);
  }
  function openFestival() {
    if (!state.won) { openJournal(); return; }
    openModal('festival', `<div class="festival-art">${A.thumbnail('hall', 'wheat', 3)}</div><div class="festival-heading"><p class="eyebrow">THE WILLOWBROOK FESTIVAL</p><h2 id="modal-title">Look what you’ve grown.</h2><p>From the first handful of wheat to a village full of life.<br>Every little thing you did made this place a home.</p></div><div class="festival-stats"><div><strong>${E.population(state)}</strong><small>NEIGHBORS</small></div><div><strong>${state.buildings.length}</strong><small>BUILDINGS</small></div><div><strong>${state.stats.orders}</strong><small>FAVORS DONE</small></div></div><p class="settings-smallprint" style="text-align:center">Your story can keep growing. All your progress is saved.</p><div class="confirm-actions" style="justify-content:center"><button class="button primary" data-action="close-modal">${icon('heart')}Keep growing</button><button class="button secondary" data-action="export">${icon('download')}Keep a backup</button></div>`, true);
  }
  function setZoom(value, center = null) {
    camera.zoom = Math.max(.8, Math.min(2.5, value));
    if (center) { camera.x = center.x; camera.y = center.y; }
    camera.x = Math.max(240, Math.min(960, camera.x)); camera.y = Math.max(180, Math.min(620, camera.y));
    const w = 1200 / camera.zoom, h = 760 / camera.zoom;
    $('#world').setAttribute('viewBox', `${camera.x - w / 2} ${camera.y - h / 2} ${w} ${h}`);
    $('#zoom-out').disabled = camera.zoom <= .81; $('#zoom-in').disabled = camera.zoom >= 2.49;
  }
  function tick() {
    const now = Date.now(), delta = Math.max(0, (now - lastFrame) / 1000); lastFrame = now;
    E.advance(state, delta * state.settings.speed);
    render();
    if (now - lastSaved > 4000) save();
  }
  function togglePause() { tick(); state.settings.paused = !state.settings.paused; lastFrame = Date.now(); renderHud(); save(); }
  function toggleSound() { state.settings.sound = !state.settings.sound; renderHud(); save(); if (state.settings.sound) chime(); }
  function toggleSpeed() { tick(); state.settings.speed = state.settings.speed === 1 ? 2 : 1; renderHud(); save(); }
  function exportVillage() {
    tick(); save();
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }), url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href = url; link.download = `Willowbrook-${state.name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'village'}-save.json`;
    document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast('Your village backup is ready in your downloads.', false, 'download');
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action]'); if (!button || button.disabled) return;
    const action = button.dataset.action, id = button.dataset.id;
    switch (action) {
      case 'village': closeModal(); placement = null; closeInspector(); $('#village').scrollIntoView({ behavior: 'smooth', block: 'start' }); break;
      case 'build': buildAt = null; openBuild(); break;
      case 'build-here': buildAt = { row: selected.row, col: selected.col }; openBuild(); break;
      case 'filter-build': openBuild(button.dataset.filter); break;
      case 'choose-build': chooseBuild(button.dataset.type); break;
      case 'cancel-placement': placement = null; render(); break;
      case 'journal': openJournal(); break;
      case 'inventory': openInventory(); break;
      case 'settings': openSettings(); break;
      case 'help': openHelp(); break;
      case 'festival': openFestival(); break;
      case 'close-modal': closeModal(); break;
      case 'close-inspector': closeInspector(); break;
      case 'collect': { const result = run(() => E.collect(state, id), { symbol: 'basket' }); if (result.ok) floatReward(result, button); break; }
      case 'deliver': run(() => E.fulfill(state, id), { symbol: 'heart' }); break;
      case 'skip-order': run(() => E.skipOrder(state, id)); break;
      case 'claim-quest': { const wasJournal = modalType === 'journal'; const result = run(() => E.claimQuest(state), { symbol: 'star' }); if (result.ok) { celebrate(50); if (wasJournal && !state.won) openJournal(); } break; }
      case 'upgrade': openUpgrade(id); break;
      case 'confirm-upgrade': run(() => E.upgrade(state, id), { closeModal: true, sound: 'build', symbol: 'star' }); break;
      case 'move': { const b = state.buildings.find(x => x.id === id); if (b) setPlacement(b.type, b.id); break; }
      case 'remove': openRemove(id); break;
      case 'confirm-remove': { const result = run(() => E.remove(state, id), { closeModal: true }); if (result.ok) closeInspector(); break; }
      case 'plant': {
        const b = state.buildings.find(x => x.id === id), crop = button.dataset.crop;
        if (!b || b.crop === crop) break;
        if (b.progress > 1) openModal('replant', `<p class="eyebrow">SOMETHING NEW IN THE SOIL</p><h2 id="modal-title">Switch to ${esc(E.CROPS[crop].name.toLowerCase())}?</h2><p class="modal-subtitle">The current crop is still growing. Switching starts a fresh growing cycle. Seeds are free.</p><div class="confirm-actions"><button class="button secondary" data-action="close-modal">Keep growing</button><button class="button primary" data-action="confirm-plant" data-id="${id}" data-crop="${crop}">${icon('sprout')}Plant ${esc(E.CROPS[crop].name.toLowerCase())}</button></div>`, true);
        else run(() => E.plant(state, id, crop));
        break;
      }
      case 'confirm-plant': run(() => E.plant(state, id, button.dataset.crop), { closeModal: true }); break;
      case 'sell': { const result = run(() => E.sell(state, button.dataset.resource, +button.dataset.amount)); if (result.ok) openInventory(); break; }
      case 'toggle-sound': toggleSound(); if (modalType === 'settings') openSettings(); break;
      case 'toggle-speed': toggleSpeed(); if (modalType === 'settings') openSettings(); break;
      case 'export': exportVillage(); break;
      case 'import': $('#import-file').click(); break;
      case 'confirm-import': {
        if (!pendingImport) break;
        state = pendingImport; pendingImport = null; E.advance(state, Math.min(E.MAX_OFFLINE, Math.max(0, (Date.now() - state.savedAt) / 1000)));
        selected = null; placement = null; buildAt = null; lastFrame = Date.now(); closeModal(); forceRender(); save(); toast(`Welcome to ${state.name}. Your village is restored.`, false, 'leaf'); break;
      }
      case 'reset': openModal('reset', `<p class="eyebrow">A FRESH PATCH OF POSSIBILITY</p><h2 id="modal-title">Start a new village?</h2><p class="modal-subtitle">This replaces your current village and its progress on this device. Export a backup first if you’d like to visit it again.</p><button class="button secondary" data-action="export">${icon('download')}Export current village</button><div class="confirm-actions"><button class="button secondary" data-action="close-modal">Keep my village</button><button class="button danger" data-action="confirm-reset">Start fresh</button></div>`, true); break;
      case 'confirm-reset': state = E.create(); selected = null; placement = null; buildAt = null; lastFrame = Date.now(); closeModal(); setZoom(1, { x: 600, y: 380 }); forceRender(); save(); $('#welcome-note').hidden = false; toast('A new beginning. Welcome home.', false, 'leaf'); break;
    }
  });
  $('#brand-home').addEventListener('click', event => { event.preventDefault(); closeModal(); placement = null; closeInspector(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  $('#collect-all').addEventListener('click', () => run(() => E.collectAll(state), { listGains: true, symbol: 'basket' }));
  $('#sound-button').addEventListener('click', toggleSound);
  $('#pause-button').addEventListener('click', togglePause); $('#resume-button').addEventListener('click', togglePause);
  $('#speed-button').addEventListener('click', () => { toggleSpeed(); toast(`${state.settings.speed === 2 ? 'A little quicker' : 'Back to the slow life'}. ${state.settings.speed}× speed.`, false, 'time'); });
  $('#zoom-in').addEventListener('click', () => setZoom(camera.zoom + .25)); $('#zoom-out').addEventListener('click', () => setZoom(camera.zoom - .25)); $('#zoom-reset').addEventListener('click', () => setZoom(1, { x: 600, y: 380 }));
  $('#dismiss-welcome').addEventListener('click', () => { $('#welcome-note').hidden = true; try { localStorage.setItem(WELCOME_KEY, 'yes'); } catch { /* Dismissing the note works for this visit. */ } });
  $('#modal-backdrop').addEventListener('click', event => { if (event.target === $('#modal-backdrop')) closeModal(); });
  document.addEventListener('submit', event => {
    if (event.target.id !== 'rename-form') return;
    event.preventDefault(); const name = $('#town-name-input').value.trim().replace(/[\u0000-\u001f]/g, '').slice(0, 28);
    if (!name) { toast('Give your village a little name first.', true); return; }
    state.name = name; renderHud(); save(); toast(`${name}. That has a lovely ring to it.`, false, 'leaf');
  });
  $('#import-file').addEventListener('change', async event => {
    const file = event.target.files?.[0]; event.target.value = ''; if (!file) return;
    try {
      if (file.size > 512000) throw new Error('This file is too large to be a Willowbrook save.');
      const restored = E.restore(JSON.parse(await file.text())); pendingImport = restored;
      openModal('import-confirm', `<p class="eyebrow">WELCOME BACK, OLD FRIEND</p><h2 id="modal-title">Restore ${esc(restored.name)}?</h2><p class="modal-subtitle">Village level ${E.level(restored)} · ${E.population(restored)} neighbors · ${restored.buildings.length} buildings.<br>This replaces the current village on this device.</p><button class="button secondary" data-action="export">${icon('download')}Back up current village</button><div class="confirm-actions"><button class="button secondary" data-action="close-modal">Cancel</button><button class="button primary" data-action="confirm-import">${icon('upload')}Restore village</button></div>`, true);
    } catch (error) { pendingImport = null; toast(error instanceof SyntaxError ? 'This file is not a valid village backup. Choose a Willowbrook JSON save.' : error.message, true); }
  });
  const map = $('#world');
  map.addEventListener('pointerdown', event => {
    if (event.button !== 0 && event.pointerType !== 'touch') return;
    const tile = event.target.closest('.tile');
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const values = [...pointers.values()]; pinch = { distance: Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y), zoom: camera.zoom }; if (drag) drag.moved = true;
    } else drag = { x: event.clientX, y: event.clientY, startX: camera.x, startY: camera.y, moved: false, tile, zoom: camera.zoom };
    map.setPointerCapture(event.pointerId);
  });
  map.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2 && pinch) {
      const values = [...pointers.values()], distance = Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y);
      if (pinch.distance > 0) setZoom(pinch.zoom * distance / pinch.distance); return;
    }
    if (!drag) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    if (drag.moved) {
      $('#map-viewport').classList.add('dragging');
      const rect = map.getBoundingClientRect(), scale = Math.max(1200 / drag.zoom / rect.width, 760 / drag.zoom / rect.height);
      camera.x = drag.startX - dx * scale; camera.y = drag.startY - dy * scale; setZoom(camera.zoom);
    }
  });
  map.addEventListener('pointerup', event => {
    pointers.delete(event.pointerId);
    if (!pointers.size && drag && !drag.moved && !pinch && drag.tile) selectTile(+drag.tile.dataset.row, +drag.tile.dataset.col);
    if (!pointers.size) { drag = null; pinch = null; $('#map-viewport').classList.remove('dragging'); }
  });
  map.addEventListener('pointercancel', () => { pointers.clear(); drag = null; pinch = null; $('#map-viewport').classList.remove('dragging'); });
  map.addEventListener('wheel', event => { if (event.ctrlKey || event.metaKey) { event.preventDefault(); setZoom(camera.zoom - event.deltaY * .003); } }, { passive: false });
  map.addEventListener('keydown', event => {
    const tile = event.target.closest('.tile'); if (!tile) return;
    let row = +tile.dataset.row, col = +tile.dataset.col;
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); event.stopPropagation(); selectTile(row, col); return; }
    const directions = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (directions[event.key]) {
      event.preventDefault(); const [dr, dc] = directions[event.key]; row = Math.max(0, Math.min(E.SIZE - 1, row + dr)); col = Math.max(0, Math.min(E.SIZE - 1, col + dc));
      tile.tabIndex = -1; const target = map.querySelector(`[data-row="${row}"][data-col="${col}"]`); target.tabIndex = 0; target.focus({ preventScroll: true });
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') { if (modalType) closeModal(); else if (placement) { placement = null; render(); } else closeInspector(); return; }
    if (modalType) {
      if (event.key === 'Tab') {
        const all = [...$('#modal').querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),[tabindex="0"]')].filter(el => el.getClientRects().length);
        const first = all[0], last = all[all.length - 1];
        if (!first) { event.preventDefault(); return; }
        if (event.shiftKey && (document.activeElement === first || document.activeElement === $('#modal'))) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName) || event.repeat) return;
    if (event.key === ' ' && event.target.closest('button,a')) return;
    switch (event.key.toLowerCase()) {
      case 'b': event.preventDefault(); buildAt = null; openBuild(); break;
      case 'i': event.preventDefault(); openInventory(); break;
      case 'j': event.preventDefault(); openJournal(); break;
      case 'c': event.preventDefault(); run(() => E.collectAll(state), { listGains: true, symbol: 'basket' }); break;
      case ' ': event.preventDefault(); togglePause(); break;
    }
  });
  document.addEventListener('visibilitychange', () => { tick(); save(); });
  window.addEventListener('pagehide', () => { tick(); save(); });
  window.addEventListener('resize', () => renderMap());
  render(); save();
  if (initialNotice) setTimeout(() => toast(initialNotice, !saveAvailable, 'leaf'), 700);
  setInterval(tick, 250);
})();
