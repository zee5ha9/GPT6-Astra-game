(function (root) {
  'use strict';
  const E = root.Willowbrook, A = root.WillowArt;
  function start(kind, element, onComplete) {
    const def = E.GAMES[kind];
    let score = 0, done = false, stopped = false, startAt = performance.now(), timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!stopped) fn(); }, ms); timers.add(id); return id; };
    const repeat = (fn, ms) => { const id = setInterval(() => { if (!stopped) fn(); }, ms); timers.add(id); return id; };
    const clear = () => { for (const id of timers) { clearTimeout(id); clearInterval(id); } timers.clear(); };
    const sound = kind => root.CozySound?.effect(kind);
    const footer = '<div class="arcade-status"><span id="arcade-feedback">A little focus. A little fun.</span><span id="arcade-time"></span></div>';
    const setScore = n => { score = n; const label = element.querySelector('#arcade-score'); if (label) label.textContent = String(score); };
    const feedback = (text, good = true) => { const label = element.querySelector('#arcade-feedback'); if (label) { label.textContent = text; label.classList.toggle('miss', !good); } };
    const finish = () => {
      if (done || stopped) return;
      done = true; clear(); element.querySelectorAll('button').forEach(b => b.disabled = true);
      onComplete({ kind, score: Math.min(def.maxScore, Math.max(0, Math.floor(score))), elapsed: (performance.now() - startAt) / 1000 });
    };
    function clock() {
      const remaining = Math.max(0, def.duration - (performance.now() - startAt) / 1000);
      const label = element.querySelector('#arcade-time'); if (label) label.textContent = `${Math.ceil(remaining)}s`;
      if (remaining <= 0) finish();
    }
    if (kind === 'fireflies') {
      element.innerHTML = `<div class="arcade-scorebar"><span>CATCH THE GLOWING FIREFLIES</span><strong><b id="arcade-score">0</b> points</strong></div><div class="firefly-arena" id="firefly-arena">${A.gameScene(kind)}<div class="meadow-caption">a little starlight, just for you</div></div>${footer}`;
      const arena = element.querySelector('#firefly-arena'); let spawned = 0;
      function spawn() {
        if (done || arena.querySelectorAll('button').length >= 12) return;
        spawned++; const gold = spawned % 6 === 0, button = document.createElement('button');
        button.className = `firefly-target${gold ? ' golden' : ''}`; button.setAttribute('aria-label', `Catch ${gold ? 'golden ' : ''}firefly for ${gold ? 3 : 1} points`);
        button.innerHTML = A.icon('sparkles');
        button.style.cssText = `left:${10 + Math.random() * 76}%;top:${13 + Math.random() * 67}%;--float-x:${Math.random() * 24 - 12}px;--float-y:${Math.random() * 26 - 13}px;animation-duration:${3 + Math.random() * 2}s`;
        button.addEventListener('click', () => { if (done || stopped || button.disabled) return; button.disabled = true; setScore(score + (gold ? 3 : 1)); feedback(gold ? 'A golden glow! +3' : 'A little light caught. +1'); sound(); button.classList.add('caught'); later(() => button.remove(), 180); });
        arena.append(button); later(() => button.remove(), 6500);
      }
      for (let i = 0; i < 5; i++) spawn(); repeat(spawn, 660);
    } else if (kind === 'pairs') {
      const values = ['wheat', 'carrot', 'berry', 'pumpkin', 'apple', 'honey', 'eggs', 'bread'];
      const cards = [...values, ...values];
      for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
      let revealed = [], matched = 0, moves = 0, blocked = false;
      element.innerHTML = `<div class="arcade-scorebar"><span>FIND ALL 8 GARDEN PAIRS</span><strong><b id="arcade-score">0</b> / 8 pairs</strong></div><div class="memory-grid">${cards.map((resource, i) => `<button class="memory-card" data-resource="${resource}" aria-label="Hidden garden card ${i + 1}"><span class="card-back">${A.icon('leaf')}</span><span class="card-front">${A.icon(resource)}</span></button>`).join('')}</div>${footer}`;
      element.querySelectorAll('.memory-card').forEach((button, i) => button.addEventListener('click', () => {
        if (done || stopped || blocked || button.classList.contains('revealed') || button.classList.contains('matched')) return;
        button.classList.add('revealed'); button.setAttribute('aria-label', E.RESOURCES[button.dataset.resource].name); revealed.push(button); sound();
        if (revealed.length !== 2) return;
        moves++; const [first, second] = revealed;
        if (first.dataset.resource === second.dataset.resource) {
          matched++; first.classList.add('matched'); second.classList.add('matched'); revealed = [];
          element.querySelector('#arcade-score').textContent = String(matched); feedback(`${matched} pairs found · ${moves} moves`);
          if (matched === 8) { score = 80 + Math.max(0, Math.floor(55 - (performance.now() - startAt) / 2000)) + Math.max(0, 25 - (moves - 8) * 2); later(finish, 550); }
        } else {
          blocked = true; feedback('Two little surprises. Try another pair.', false);
          later(() => { first.classList.remove('revealed'); second.classList.remove('revealed'); first.setAttribute('aria-label', 'Hidden garden card'); second.setAttribute('aria-label', 'Hidden garden card'); revealed = []; blocked = false; }, 650);
        }
        if (matched < 8) score = matched * 10;
      }));
    } else if (kind === 'fishing') {
      let round = 1, position = 50, center = 50, width = 24, phase = Math.random() * 6, casting = true;
      element.innerHTML = `<div class="arcade-scorebar"><span id="fishing-round">CAST 1 OF 5</span><strong><b id="arcade-score">0</b> points</strong></div><div class="fishing-scene">${A.gameScene(kind)}<span class="fishing-bobber"></span></div><div class="fishing-instructions">Reel in when the float enters the green zone.</div><div class="fishing-gauge"><span class="fishing-zone" id="fishing-zone"></span><span class="fishing-marker" id="fishing-marker"></span></div><button class="button primary reel-button" id="reel-button">${A.icon('fish')}Reel in</button>${footer}`;
      const reel = element.querySelector('#reel-button');
      function nextRound() {
        if (round > 5) { finish(); return; }
        center = 29 + Math.random() * 42; width = 26 - round; phase = Math.random() * 6; casting = true; reel.disabled = false;
        element.querySelector('#fishing-round').textContent = `CAST ${round} OF 5`;
        element.querySelector('#fishing-zone').style.cssText = `left:${center - width / 2}%;width:${width}%`;
      }
      reel.addEventListener('click', () => {
        if (!casting || done || stopped) return;
        casting = false; reel.disabled = true;
        const difference = Math.abs(position - center);
        if (difference <= width / 2) { const perfect = difference < width / 5; setScore(score + (perfect ? 30 : 25)); feedback(perfect ? 'A perfect little catch! +30' : 'A lovely catch! +25'); sound(); }
        else { feedback('That one got away. There is always another fish.', false); sound('miss'); }
        round++; later(nextRound, 850);
      });
      nextRound();
      repeat(() => { if (!casting) return; position = 50 + Math.sin((performance.now() - startAt) / 900 + phase) * 46; element.querySelector('#fishing-marker').style.left = `${position}%`; }, 35);
    }
    clock(); repeat(clock, 200);
    return { stop() { stopped = true; clear(); }, get done() { return done; }, get score() { return score; } };
  }
  root.CozyGames = { start };
})(window);
