(function (root) {
  'use strict';
  const VERSION = 1;
  const SIZE = 9;
  const DAY_SECONDS = 180;
  const MAX_OFFLINE = 4 * 60 * 60;
  const LEVELS = [0, 45, 115, 230, 420, 700, 1080, 1580, 2200, 3000];
  const RESOURCES = {
    coins: { name: 'Coins', price: 1 }, wood: { name: 'Timber', price: 5 }, stone: { name: 'Stone', price: 6 },
    wheat: { name: 'Wheat', price: 8 }, carrot: { name: 'Carrots', price: 12 }, berry: { name: 'Berries', price: 17 },
    pumpkin: { name: 'Pumpkins', price: 24 }, eggs: { name: 'Eggs', price: 15 }, bread: { name: 'Bread', price: 34 },
    fish: { name: 'Fish', price: 19 }, apple: { name: 'Apples', price: 14 }, honey: { name: 'Honey', price: 27 }
  };
  const CROPS = {
    wheat: { name: 'Wheat', time: 22, yield: 3, unlock: 1, color: '#e5b74b' },
    carrot: { name: 'Carrots', time: 35, yield: 3, unlock: 1, color: '#ea8650' },
    berry: { name: 'Berries', time: 50, yield: 3, unlock: 3, color: '#c9667c' },
    pumpkin: { name: 'Pumpkins', time: 70, yield: 3, unlock: 5, color: '#d88e41' }
  };
  const BUILDINGS = {
    hall: { name: 'Village hall', category: 'community', description: 'The heart of your village. Upgrade to welcome more neighbors.', cost: {}, unlock: 1, color: '#718f9a' },
    farm: { name: 'Crop patch', category: 'grow', description: 'A little soil, a little sunshine. Grows wheat, carrots, and more.', cost: { coins: 45, wood: 10 }, unlock: 1, color: '#d9aa4c' },
    cottage: { name: 'Cozy cottage', category: 'community', description: 'A home for 4 neighbors. Collects a little rent every minute.', cost: { coins: 110, wood: 25, stone: 8 }, unlock: 1, time: 60, output: 'coins', yield: 14, color: '#c87963' },
    sawmill: { name: 'Woodland mill', category: 'work', description: 'Gathers timber for your next big little idea.', cost: { coins: 90, wood: 12, stone: 10 }, unlock: 1, time: 30, output: 'wood', yield: 6, color: '#8b9d74' },
    quarry: { name: 'Stone workshop', category: 'work', description: 'Turns local rock into stone for sturdy buildings.', cost: { coins: 110, wood: 20 }, unlock: 2, time: 38, output: 'stone', yield: 5, color: '#949d9d' },
    coop: { name: 'Happy hen house', category: 'grow', description: 'Fresh eggs from the friendliest flock in the valley.', cost: { coins: 125, wood: 22, stone: 8 }, unlock: 2, time: 42, output: 'eggs', yield: 3, color: '#d99960' },
    park: { name: 'Blossom garden', category: 'community', description: 'Adds 8 happiness. Happy neighbors help everything grow faster.', cost: { coins: 75, wood: 12, stone: 5 }, unlock: 2, color: '#c9889e' },
    market: { name: 'Little market', category: 'work', description: 'Earns coins and adds 10% to requests and market sales.', cost: { coins: 160, wood: 30, stone: 15 }, unlock: 3, time: 55, output: 'coins', yield: 20, color: '#b97d66' },
    bakery: { name: 'Morning bakery', category: 'work', description: 'Automatically bakes 3 wheat into 2 loaves. Keep some wheat in storage!', cost: { coins: 200, wood: 35, stone: 25 }, unlock: 4, time: 36, output: 'bread', yield: 2, color: '#b78d5e' },
    pond: { name: 'Creekside pond', category: 'grow', description: 'A peaceful fishing spot. Produces fresh fish for the village.', cost: { coins: 135, wood: 18, stone: 18 }, unlock: 3, time: 48, output: 'fish', yield: 3, color: '#8eb9b1' },
    orchard: { name: 'Apple orchard', category: 'grow', description: 'Little trees, sweet apples, and a lovely place for a picnic.', cost: { coins: 145, wood: 20, stone: 5 }, unlock: 3, time: 45, output: 'apple', yield: 4, color: '#91a76b' },
    apiary: { name: 'Honey cottage', category: 'grow', description: 'Our busy little bees turn valley flowers into golden honey.', cost: { coins: 190, wood: 30, stone: 12 }, unlock: 5, time: 55, output: 'honey', yield: 3, color: '#c6ab67' }
  };
  const GAMES = {
    fireflies: { name: 'Firefly meadow', tagline: 'Catch a little starlight.', duration: 30, maxScore: 120, icon: 'sparkles', color: '#b5c98d' },
    pairs: { name: 'Garden pairs', tagline: 'A little game of remembering.', duration: 90, maxScore: 180, icon: 'cards', color: '#d5b8a3' },
    fishing: { name: 'Creekside fishing', tagline: 'Patience makes a good catch.', duration: 60, maxScore: 150, icon: 'fish', color: '#9fc5be' }
  };
  const ACHIEVEMENTS = [
    { id: 'green-thumb', name: 'Green thumb', description: 'Harvest 50 crops.', target: 50, value: s => s.stats.crops, coins: 80, xp: 20, icon: 'sprout' },
    { id: 'good-neighbor', name: 'A good neighbor', description: 'Deliver 10 requests.', target: 10, value: s => s.stats.orders, coins: 120, xp: 30, icon: 'heart' },
    { id: 'dream-builder', name: 'Dream builder', description: 'Place 10 new buildings.', target: 10, value: s => s.stats.built, coins: 150, xp: 35, icon: 'build' },
    { id: 'playful-heart', name: 'A playful heart', description: 'Finish 3 arcade games.', target: 3, value: s => s.games.plays, coins: 100, xp: 25, icon: 'gamepad' },
    { id: 'curious-soul', name: 'Curious soul', description: 'Play all 3 arcade games.', target: 3, value: s => Object.values(s.games.played).filter(Boolean).length, coins: 140, xp: 30, icon: 'sparkles' },
    { id: 'full-house', name: 'A full little house', description: 'Welcome 20 neighbors.', target: 20, value: s => population(s), coins: 180, xp: 40, icon: 'people' }
  ];
  const TREES = new Set(['0,3', '0,6', '1,7', '1,8', '2,8', '7,1', '8,2', '8,7', '7,8', '0,8']);
  const PEOPLE = [
    { name: 'Mabel', role: 'The village cook', color: '#eed4bb', hair: '#b07850' },
    { name: 'Oliver', role: 'Your next-door neighbor', color: '#cbded4', hair: '#6b6556' },
    { name: 'June', role: 'The flower keeper', color: '#ead2da', hair: '#584d44' },
    { name: 'Theo', role: 'The valley carpenter', color: '#d6deea', hair: '#937457' },
    { name: 'Nora', role: 'The morning baker', color: '#e8dfba', hair: '#685144' }
  ];
  const QUESTS = [
    { name: 'Put down roots', subtitle: 'Every good village starts small.', reward: { coins: 85, wood: 15, xp: 35 }, goals: [
      { label: 'Harvest 6 crops', target: 6, get: s => s.stats.crops },
      { label: 'Place your first new building', target: 1, get: s => s.stats.built }
    ] },
    { name: 'A place to call home', subtitle: 'There is always room for a new friend.', reward: { coins: 120, stone: 15, xp: 50 }, goals: [
      { label: 'Welcome 8 neighbors', target: 8, get: s => population(s) },
      { label: 'Complete 2 village requests', target: 2, get: s => s.stats.orders }
    ] },
    { name: 'Gather & grow', subtitle: 'Make something wonderful from what is here.', reward: { coins: 160, wood: 25, stone: 20, xp: 75 }, goals: [
      { label: 'Build a stone workshop', target: 1, get: s => count(s, 'quarry') },
      { label: 'Collect 30 timber from mills', target: 30, get: s => s.stats.collected.wood },
      { label: 'Complete 4 village requests', target: 4, get: s => s.stats.orders }
    ] },
    { name: 'A taste of home', subtitle: 'Follow the smell of fresh bread.', reward: { coins: 240, wood: 35, xp: 110 }, goals: [
      { label: 'Build a morning bakery', target: 1, get: s => count(s, 'bakery') },
      { label: 'Collect 4 loaves of bread', target: 4, get: s => s.stats.collected.bread },
      { label: 'Welcome 12 neighbors', target: 12, get: s => population(s) }
    ] },
    { name: 'The Willowbrook festival', subtitle: 'A little village. A very big heart.', reward: { coins: 600, xp: 200 }, goals: [
      { label: 'Welcome 20 neighbors', target: 20, get: s => population(s) },
      { label: 'Plant 2 blossom gardens', target: 2, get: s => count(s, 'park') },
      { label: 'Upgrade the village hall to level 3', target: 3, get: s => hall(s).level },
      { label: 'Complete 12 village requests', target: 12, get: s => s.stats.orders }
    ] }
  ];
  const bad = error => ({ ok: false, error });
  const good = (message, extra = {}) => ({ ok: true, message, ...extra });
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  function terrain(row, col) {
    if (!Number.isInteger(row) || !Number.isInteger(col) || row < 0 || col < 0 || row >= SIZE || col >= SIZE) return 'outside';
    if (col === 0) return row === 4 ? 'bridge' : 'water';
    if (row === 4 || (col === 4 && row >= 1)) return 'path';
    if (TREES.has(`${row},${col}`)) return 'tree';
    return 'grass';
  }
  function level(s) { let n = 1; while (n < LEVELS.length && s.xp >= LEVELS[n]) n++; return n; }
  function hall(s) { return s.buildings.find(b => b.type === 'hall'); }
  function count(s, type) { return s.buildings.filter(b => b.type === type).length; }
  function population(s) { return s.buildings.filter(b => b.type === 'cottage').reduce((a, b) => a + b.level * 4, 0); }
  function capacity(s) { return [0, 12, 20, 32][hall(s).level]; }
  function happiness(s) { return Math.min(100, 55 + new Set(s.buildings.map(b => b.type)).size * 2 + s.buildings.filter(b => b.type === 'park').reduce((a, b) => a + 8 * b.level, 0)); }
  function tradeBonus(s) { return Math.min(0.3, s.buildings.filter(b => b.type === 'market').reduce((a, b) => a + b.level * 0.1, 0)); }
  function event(s) {
    const day = Math.floor(s.elapsed / DAY_SECONDS) + 1;
    return day % 3 === 0 ? { name: 'Market day', description: 'Neighbors are stocking up. Village requests pay 15% more today!', bonus: .15, icon: 'basket' } : day % 3 === 2 ? { name: 'Firefly evening', description: 'The meadow is sparkling. Take a little break in the arcade.', bonus: 0, icon: 'sparkles' } : { name: 'A fresh little day', description: 'Plant something new, greet a friend, and make the village your own.', bonus: 0, icon: 'leaf' };
  }
  function weather(s) {
    const day = Math.floor(s.elapsed / DAY_SECONDS) + 1;
    return { day, season: ['Spring', 'Summer', 'Autumn', 'Winter'][Math.floor((day - 1) / 6) % 4], kind: ['sunny', 'breezy', 'sunny', 'rainy', 'sunny', 'breezy'][(day - 1) % 6] };
  }
  function product(b) { return b.type === 'farm' ? b.crop : BUILDINGS[b.type].output; }
  function production(s, b) {
    const def = b.type === 'farm' ? CROPS[b.crop] : BUILDINGS[b.type];
    const baseTime = def.time || 0;
    const boost = 1 + (happiness(s) - 55) / 200 + (b.level - 1) * 0.12 + (b.type === 'farm' && weather(s).kind === 'rainy' ? 0.12 : 0);
    return { time: baseTime ? baseTime / boost : 0, amount: Math.floor((def.yield || 0) * (1 + (b.level - 1) * 0.5)), capacity: b.level + 1, resource: product(b) };
  }
  function stock(s, key) { return key === 'coins' ? s.coins : (s.inventory[key] || 0); }
  function canAfford(s, costs) { return Object.entries(costs).every(([k, v]) => stock(s, k) >= v); }
  function spend(s, costs) { for (const [k, v] of Object.entries(costs)) { if (k === 'coins') s.coins -= v; else s.inventory[k] -= v; } }
  function credit(s, values) { for (const [k, v] of Object.entries(values)) { if (k === 'coins') s.coins += v; else if (k === 'xp') s.xp += v; else s.inventory[k] = (s.inventory[k] || 0) + v; } }
  function note(s, text, kind = 'leaf') { s.activity.unshift({ text, kind, at: s.elapsed }); s.activity = s.activity.slice(0, 16); }
  function rand(s) { s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0; return s.seed / 4294967296; }
  function makeOrder(s, slot) {
    const unlocked = ['wheat', 'carrot', 'wood'];
    if (count(s, 'quarry')) unlocked.push('stone');
    if (count(s, 'coop')) unlocked.push('eggs');
    if (level(s) >= 3) unlocked.push('berry');
    if (count(s, 'bakery')) unlocked.push('bread');
    if (count(s, 'pond')) unlocked.push('fish');
    if (count(s, 'orchard')) unlocked.push('apple');
    if (count(s, 'apiary')) unlocked.push('honey');
    if (level(s) >= 5) unlocked.push('pumpkin');
    const resource = unlocked[Math.floor(rand(s) * unlocked.length)];
    const amount = resource === 'bread' ? 2 + Math.floor(rand(s) * 2) : 4 + Math.floor(rand(s) * 4);
    const items = { [resource]: amount };
    if (level(s) >= 3 && rand(s) > 0.55) {
      const second = unlocked[Math.floor(rand(s) * unlocked.length)];
      if (second !== resource) items[second] = second === 'bread' ? 1 : 3;
    }
    const price = Object.entries(items).reduce((sum, [k, v]) => sum + RESOURCES[k].price * v, 0);
    return { id: `o-${s.nextOrder++}`, person: Math.floor(rand(s) * PEOPLE.length), items, coins: Math.round(price * 1.28), xp: 14 + Math.min(20, level(s) * 3), slot };
  }
  function create(now = Date.now()) {
    const s = {
      version: VERSION, name: 'Willowbrook', coins: 320, xp: 0,
      inventory: { wood: 75, stone: 40, wheat: 0, carrot: 0, berry: 0, pumpkin: 0, eggs: 0, bread: 0, fish: 0, apple: 0, honey: 0 },
      buildings: [
        { id: 'b-1', type: 'hall', row: 3, col: 3, level: 1, progress: 0, ready: 0 },
        { id: 'b-2', type: 'cottage', row: 2, col: 3, level: 1, progress: 18, ready: 0 },
        { id: 'b-3', type: 'farm', row: 5, col: 5, level: 1, crop: 'wheat', progress: 0, ready: 1 },
        { id: 'b-4', type: 'farm', row: 5, col: 6, level: 1, crop: 'carrot', progress: 10, ready: 0 },
        { id: 'b-5', type: 'sawmill', row: 6, col: 2, level: 1, progress: 8, ready: 0 }
      ],
      stats: { built: 0, crops: 0, orders: 0, earned: 0, collected: { wood: 0, stone: 0, wheat: 0, carrot: 0, berry: 0, pumpkin: 0, eggs: 0, bread: 0, coins: 0, fish: 0, apple: 0, honey: 0 } },
      games: { plays: 0, bests: { fireflies: 0, pairs: 0, fishing: 0 }, played: { fireflies: 0, pairs: 0, fishing: 0 } },
      achievements: [],
      quest: 0, won: false, elapsed: 0, seed: 97149, nextId: 6, nextOrder: 4, savedAt: now,
      settings: { sound: false, speed: 1, paused: false },
      orders: [
        { id: 'o-1', person: 0, items: { wheat: 5 }, coins: 52, xp: 17, slot: 0 },
        { id: 'o-2', person: 1, items: { carrot: 4 }, coins: 62, xp: 17, slot: 1 },
        { id: 'o-3', person: 2, items: { wood: 8 }, coins: 52, xp: 17, slot: 2 }
      ],
      activity: [{ text: 'A new chapter begins in Willowbrook.', kind: 'leaf', at: 0 }]
    };
    return s;
  }
  function at(s, row, col) { return s.buildings.find(b => b.row === row && b.col === col); }
  function empty(s, row, col) { return terrain(row, col) === 'grass' && !at(s, row, col); }
  function build(s, type, row, col) {
    if (!Object.hasOwn(BUILDINGS, type) || type === 'hall') return bad('Choose a building from the build menu.');
    const def = BUILDINGS[type];
    if (level(s) < def.unlock) return bad(`This unlocks at village level ${def.unlock}.`);
    if (!empty(s, row, col)) return bad('Choose a clear patch of grass. Paths, trees, and the creek stay open.');
    if (type === 'cottage' && population(s) + 4 > capacity(s)) return bad('Upgrade the village hall to make room for more neighbors.');
    if (!canAfford(s, def.cost)) return bad('Gather a few more resources first.');
    spend(s, def.cost);
    const b = { id: `b-${s.nextId++}`, type, row, col, level: 1, progress: 0, ready: 0 };
    if (type === 'farm') b.crop = 'wheat';
    if (type === 'bakery') b.working = false;
    s.buildings.push(b); s.stats.built++; s.xp += 9;
    note(s, `A new ${def.name.toLowerCase()} joins the village.`, 'build');
    return good(`${def.name} built. Make yourself at home!`, { buildingId: b.id });
  }
  function upgradeCost(b) {
    if (b.type === 'hall') return b.level === 1 ? { coins: 180, wood: 40, stone: 25 } : { coins: 300, wood: 65, stone: 45 };
    return Object.fromEntries(Object.entries(BUILDINGS[b.type].cost).map(([k, v]) => [k, Math.ceil(v * (0.8 + b.level * 0.35))]));
  }
  function upgrade(s, id) {
    const b = s.buildings.find(x => x.id === id);
    if (!b) return bad('Choose a building first.');
    if (b.level >= 3) return bad('This building is already fully upgraded.');
    if (level(s) < b.level + 1) return bad(`Reach village level ${b.level + 1} first.`);
    if (b.type === 'cottage' && population(s) + 4 > capacity(s)) return bad('Upgrade the village hall to welcome more neighbors.');
    const cost = upgradeCost(b);
    if (!canAfford(s, cost)) return bad('Gather a few more resources for this upgrade.');
    const oldProduction = production(s, b);
    spend(s, cost); b.level++; s.xp += 16;
    const nextProduction = production(s, b);
    if (oldProduction.time) b.progress = Math.min(0.999, b.progress / oldProduction.time) * nextProduction.time;
    note(s, `${BUILDINGS[b.type].name} upgraded to level ${b.level}.`, 'star');
    return good(`A little better! ${BUILDINGS[b.type].name} is now level ${b.level}.`);
  }
  function collect(s, id) {
    const b = s.buildings.find(x => x.id === id);
    if (!b || b.ready < 1) return bad('It needs a little more time.');
    const p = production(s, b);
    if (!p.resource) return bad('There is nothing to collect here.');
    const quantity = b.ready * p.amount;
    const values = { [p.resource]: quantity };
    credit(s, values); s.stats.collected[p.resource] += quantity;
    if (p.resource === 'coins') s.stats.earned += quantity;
    if (b.type === 'farm') s.stats.crops += quantity;
    s.xp += b.ready * (b.type === 'farm' ? 6 : 4); b.ready = 0;
    return good(`+${quantity} ${RESOURCES[p.resource].name.toLowerCase()}`, { gained: values, buildingId: b.id });
  }
  function collectAll(s) {
    const gained = {};
    for (const b of s.buildings) if (b.ready) {
      const result = collect(s, b.id);
      if (result.ok) for (const [k, v] of Object.entries(result.gained)) gained[k] = (gained[k] || 0) + v;
    }
    return Object.keys(gained).length ? good('A lovely little harvest.', { gained }) : bad('Nothing is ready yet. Good things are growing.');
  }
  function plant(s, id, crop) {
    const b = s.buildings.find(x => x.id === id);
    if (!b || b.type !== 'farm' || !Object.hasOwn(CROPS, crop)) return bad('Choose a crop patch and a crop.');
    if (level(s) < CROPS[crop].unlock) return bad(`${CROPS[crop].name} unlock at level ${CROPS[crop].unlock}.`);
    if (b.ready) return bad('Harvest this patch before changing crops.');
    if (b.crop === crop) return bad('This crop is already growing here.');
    b.crop = crop; b.progress = 0;
    return good(`${CROPS[crop].name} planted. Seeds are on the house.`);
  }
  function move(s, id, row, col) {
    const b = s.buildings.find(x => x.id === id);
    if (!b) return bad('Choose a building to move.');
    if (!empty(s, row, col)) return bad('Choose a clear patch of grass.');
    b.row = row; b.col = col;
    return good(`${BUILDINGS[b.type].name} has a new spot.`);
  }
  function refund(b) {
    const total = { ...BUILDINGS[b.type].cost };
    for (let n = 1; n < b.level; n++) for (const [k, v] of Object.entries(upgradeCost({ ...b, level: n }))) total[k] = (total[k] || 0) + v;
    return Object.fromEntries(Object.entries(total).map(([k, v]) => [k, Math.floor(v * 0.5)]));
  }
  function remove(s, id) {
    const b = s.buildings.find(x => x.id === id);
    if (!b || b.type === 'hall') return bad('The village hall is here to stay.');
    if (b.ready) collect(s, id);
    if (b.type === 'bakery' && b.working) credit(s, { wheat: 3 });
    const back = refund(b);
    credit(s, back); s.buildings = s.buildings.filter(x => x.id !== id);
    return good('A fresh start for this patch of land.', { gained: back });
  }
  function orderReward(s, order) { return Math.round(order.coins * (1 + tradeBonus(s) + (hall(s).level - 1) * 0.05 + event(s).bonus)); }
  function fulfill(s, id) {
    const index = s.orders.findIndex(o => o.id === id);
    if (index < 0) return bad('This request has already been delivered.');
    const order = s.orders[index];
    if (!canAfford(s, order.items)) return bad('Collect the requested goods first.');
    const coins = orderReward(s, order);
    spend(s, order.items); credit(s, { coins, xp: order.xp }); s.stats.orders++; s.stats.earned += coins;
    note(s, `${PEOPLE[order.person].name}'s request delivered. +${coins} coins`, 'heart');
    s.orders[index] = makeOrder(s, order.slot);
    return good(`${PEOPLE[order.person].name} says thank you! +${coins} coins`, { gained: { coins }, xp: order.xp });
  }
  function skipOrder(s, id) {
    const index = s.orders.findIndex(o => o.id === id);
    if (index < 0) return bad('This request is no longer on the board.');
    s.orders[index] = makeOrder(s, s.orders[index].slot);
    return good('A fresh request is on the board.');
  }
  function questProgress(s) {
    const quest = QUESTS[s.quest];
    if (!quest) return null;
    const goals = quest.goals.map(g => ({ label: g.label, target: g.target, value: Math.min(g.target, g.get(s)) }));
    return { ...quest, goals, complete: goals.every(g => g.value >= g.target) };
  }
  function claimQuest(s) {
    const q = questProgress(s);
    if (!q || !q.complete) return bad('Finish the chapter goals to claim your reward.');
    credit(s, q.reward); s.quest++;
    if (s.quest === QUESTS.length) s.won = true;
    note(s, `Chapter complete: ${q.name}.`, 'star');
    return good(s.won ? 'The festival is here. You made this place a home!' : `Chapter complete! ${q.name}.`, { won: s.won, gained: q.reward });
  }
  function sell(s, resource, amount) {
    if (!Object.hasOwn(RESOURCES, resource) || resource === 'coins' || !Number.isInteger(amount) || amount < 1) return bad('Choose some goods to sell.');
    if (stock(s, resource) < amount) return bad('You do not have that many in storage.');
    const coins = Math.floor(RESOURCES[resource].price * amount * (1 + tradeBonus(s)));
    spend(s, { [resource]: amount }); credit(s, { coins }); s.stats.earned += coins;
    return good(`Sold for ${coins} coins.`, { gained: { coins } });
  }
  function gameReward(kind, score) {
    const def = GAMES[kind];
    if (!def) return null;
    const n = clamp(Math.floor(score), 0, def.maxScore);
    if (kind === 'fishing') return { coins: Math.max(8, Math.floor(n * .65)), xp: Math.max(3, Math.floor(n / 8)), fish: Math.floor(n / 25) };
    return { coins: Math.max(10, Math.floor(n * .75)), xp: Math.max(3, Math.floor(n / 6)) };
  }
  function finishGame(s, kind, score) {
    if (!Object.hasOwn(GAMES, kind) || !Number.isInteger(score) || score < 0 || score > GAMES[kind].maxScore) return bad('This game score is invalid.');
    const reward = gameReward(kind, score);
    credit(s, reward); s.games.plays++; s.games.played[kind]++; s.games.bests[kind] = Math.max(s.games.bests[kind], score);
    note(s, `${GAMES[kind].name}: ${score} points. A well-earned little break.`, 'star');
    return good(`A lovely little game! +${reward.coins} coins, +${reward.xp} XP.`, { gained: reward, score });
  }
  function claimAchievement(s, id) {
    const a = ACHIEVEMENTS.find(x => x.id === id);
    if (!a || s.achievements.includes(id) || a.value(s) < a.target) return bad('Earn this badge first, or choose one you have not claimed.');
    s.achievements.push(id); credit(s, { coins: a.coins, xp: a.xp });
    note(s, `Badge earned: ${a.name}.`, 'star');
    return good(`${a.name}! +${a.coins} coins and +${a.xp} XP.`, { gained: { coins: a.coins, xp: a.xp } });
  }
  function dispatch(s, action) {
    if (!action || typeof action !== 'object') return bad('Choose an action first.');
    switch (action.type) {
      case 'build': return build(s, action.building, action.row, action.col);
      case 'collect': return collect(s, action.id);
      case 'collectAll': return collectAll(s);
      case 'upgrade': return upgrade(s, action.id);
      case 'plant': return plant(s, action.id, action.crop);
      case 'move': return move(s, action.id, action.row, action.col);
      case 'remove': return remove(s, action.id);
      case 'fulfill': return fulfill(s, action.id);
      case 'skipOrder': return skipOrder(s, action.id);
      case 'claimQuest': return claimQuest(s);
      case 'sell': return sell(s, action.resource, action.amount);
      case 'finishGame': return finishGame(s, action.game, action.score);
      case 'claimAchievement': return claimAchievement(s, action.id);
      case 'pause': s.settings.paused = !!action.paused; return good(s.settings.paused ? 'A quiet little moment.' : 'The village is growing again.');
      case 'speed': if (![1, 2].includes(action.speed)) return bad('Choose normal or double speed.'); s.settings.speed = action.speed; return good(`${action.speed}× speed.`);
      case 'rename': {
        if (typeof action.name !== 'string') return bad('Give your village a name.');
        const name = action.name.trim();
        if (!name || name.length > 28 || /[\u0000-\u001f]/.test(name)) return bad('Choose a village name of 1 to 28 characters.');
        s.name = name; return good(`${name}. That has a lovely ring to it.`);
      }
      default: return bad('This action is not available.');
    }
  }
  function advance(s, seconds) {
    if (s.settings.paused || !Number.isFinite(seconds) || seconds <= 0) return;
    const dt = Math.min(MAX_OFFLINE, seconds);
    s.elapsed += dt;
    for (const b of s.buildings) {
      const p = production(s, b);
      if (!p.time || b.ready >= p.capacity) continue;
      if (b.type === 'bakery') {
        let remaining = dt;
        while (remaining > 0 && b.ready < p.capacity) {
          if (!b.working) {
            if (s.inventory.wheat < 3) break;
            s.inventory.wheat -= 3; b.working = true;
          }
          const needed = Math.max(0, p.time - b.progress);
          if (remaining + 1e-8 >= needed) { remaining -= needed; b.ready++; b.progress = 0; b.working = false; }
          else { b.progress += remaining; remaining = 0; }
        }
      } else {
        const total = b.progress + dt;
        const cycles = Math.min(p.capacity - b.ready, Math.floor(total / p.time));
        b.ready += cycles;
        b.progress = b.ready >= p.capacity ? 0 : total - cycles * p.time;
      }
    }
  }
  function restore(raw, now = Date.now()) {
    if (!raw || raw.version !== VERSION || !Array.isArray(raw.buildings) || !raw.buildings.length || raw.buildings.length > SIZE * SIZE) throw new Error('This is not a supported Willowbrook save.');
    const num = (value, name, max = 1e9, integer = true) => {
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > max || (integer && !Number.isInteger(value))) throw new Error(`The save contains an invalid ${name}.`);
      return value;
    };
    const s = create(now);
    if (typeof raw.name !== 'string' || !raw.name.trim() || raw.name.length > 28 || /[\u0000-\u001f]/.test(raw.name)) throw new Error('The village name in this save is invalid.');
    s.name = raw.name; s.coins = num(raw.coins, 'coin total'); s.xp = num(raw.xp, 'experience');
    s.elapsed = num(raw.elapsed, 'time', 1e10, false);
    for (const key of Object.keys(s.inventory)) s.inventory[key] = num(['fish', 'apple', 'honey'].includes(key) ? raw.inventory?.[key] ?? 0 : raw.inventory?.[key], key);
    const positions = new Set(), ids = new Set(); let maxId = 0;
    s.buildings = raw.buildings.map(b => {
      if (!b || !Object.hasOwn(BUILDINGS, b.type) || !/^b-\d{1,8}$/.test(b.id) || ids.has(b.id) || terrain(b.row, b.col) !== 'grass' || positions.has(`${b.row},${b.col}`)) throw new Error('The building layout in this save is invalid.');
      if (![1, 2, 3].includes(b.level)) throw new Error('A building level in this save is invalid.');
      if (b.type === 'farm' && !Object.hasOwn(CROPS, b.crop)) throw new Error('A crop in this save is invalid.');
      ids.add(b.id); positions.add(`${b.row},${b.col}`); maxId = Math.max(maxId, Number(b.id.slice(2)));
      const clean = { id: b.id, type: b.type, row: b.row, col: b.col, level: b.level, progress: num(b.progress, 'production progress', 600, false), ready: num(b.ready, 'stored harvest', b.level + 1) };
      if (b.type === 'farm') clean.crop = b.crop;
      if (b.type === 'bakery') clean.working = !!b.working;
      return clean;
    });
    if (count(s, 'hall') !== 1) throw new Error('Every village needs exactly one village hall.');
    for (const b of s.buildings) {
      const p = production(s, b);
      if (!p.time && (b.ready || b.progress)) throw new Error('A community building contains invalid production.');
      if (p.time) b.progress = Math.min(b.progress, p.time * 0.999);
    }
    s.nextId = maxId + 1;
    for (const key of ['built', 'crops', 'orders', 'earned']) s.stats[key] = num(raw.stats?.[key], 'statistics');
    for (const key of Object.keys(s.stats.collected)) s.stats.collected[key] = num(['fish', 'apple', 'honey'].includes(key) ? raw.stats?.collected?.[key] ?? 0 : raw.stats?.collected?.[key], 'collection statistics');
    if (raw.games) {
      s.games.plays = num(raw.games.plays, 'games played');
      for (const key of Object.keys(GAMES)) { s.games.bests[key] = num(raw.games.bests?.[key] ?? 0, 'best score', GAMES[key].maxScore); s.games.played[key] = num(raw.games.played?.[key] ?? 0, 'games played'); }
    }
    s.achievements = Array.isArray(raw.achievements) ? [...new Set(raw.achievements.filter(id => ACHIEVEMENTS.some(a => a.id === id)))] : [];
    s.quest = num(raw.quest, 'chapter', QUESTS.length); s.won = s.quest === QUESTS.length;
    s.seed = num(raw.seed, 'random seed', 4294967295); s.nextOrder = num(raw.nextOrder, 'request number');
    if (!Array.isArray(raw.orders) || raw.orders.length !== 3) throw new Error('The request board in this save is invalid.');
    const orderIds = new Set();
    s.orders = raw.orders.map((o, index) => {
      if (!o || !/^o-\d{1,12}$/.test(o.id) || orderIds.has(o.id) || !o.items || typeof o.items !== 'object' || !Object.keys(o.items).length || Object.keys(o.items).length > 3) throw new Error('A request in this save is invalid.');
      orderIds.add(o.id);
      const items = {};
      for (const [k, v] of Object.entries(o.items)) {
        if (!Object.hasOwn(RESOURCES, k) || k === 'coins' || !v) throw new Error('A requested item in this save is invalid.');
        items[k] = num(v, 'request amount', 1000);
      }
      s.nextOrder = Math.max(s.nextOrder, Number(o.id.slice(2)) + 1);
      return { id: o.id, person: num(o.person, 'neighbor', PEOPLE.length - 1), items, coins: num(o.coins, 'request reward', 100000), xp: num(o.xp, 'request experience', 10000), slot: index };
    });
    s.settings = { sound: !!raw.settings?.sound, speed: [1, 2].includes(raw.settings?.speed) ? raw.settings.speed : 1, paused: !!raw.settings?.paused };
    s.activity = Array.isArray(raw.activity) ? raw.activity.slice(0, 16).filter(a => a && typeof a.text === 'string' && a.text.length <= 200 && Number.isFinite(a.at) && a.at >= 0).map(a => ({ text: a.text, kind: ['leaf', 'build', 'star', 'heart'].includes(a.kind) ? a.kind : 'leaf', at: a.at })) : [];
    s.savedAt = typeof raw.savedAt === 'number' && Number.isFinite(raw.savedAt) && raw.savedAt >= 0 ? Math.min(now, raw.savedAt) : now;
    return s;
  }
  const api = { VERSION, SIZE, DAY_SECONDS, MAX_OFFLINE, LEVELS, RESOURCES, CROPS, BUILDINGS, PEOPLE, QUESTS, GAMES, ACHIEVEMENTS, create, terrain, level, count, hall, population, capacity, happiness, tradeBonus, event, weather, production, product, stock, canAfford, at, empty, build, upgradeCost, upgrade, collect, collectAll, plant, move, refund, remove, orderReward, fulfill, skipOrder, questProgress, claimQuest, sell, gameReward, finishGame, claimAchievement, dispatch, advance, restore };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Willowbrook = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
