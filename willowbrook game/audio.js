(function (root) {
  'use strict';
  let ctx, master, musicBus, effectsBus, reverb, scheduler, nextBeat = 0, beatIndex = 0, noise;
  let prefs = { music: true, effects: false, volume: .32 };
  try { const stored = JSON.parse(localStorage.getItem('willowbrook.audio') || 'null'); if (stored) prefs = { music: !!stored.music, effects: !!stored.effects, volume: Math.max(0, Math.min(1, Number(stored.volume) || .32)) }; } catch { /* Use the soft default soundscape. */ }
  const midi = note => 440 * 2 ** ((note - 69) / 12);
  const chords = [[48, 55, 60, 64, 67], [45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [43, 50, 55, 59, 62]];
  const melody = [72, null, 76, 74, 72, null, 67, 69, 72, null, 76, 79, 76, null, 72, 69, 65, null, 69, 72, 74, null, 72, 69, 67, null, 71, 74, 72, null, 67, null];
  function remember() { try { localStorage.setItem('willowbrook.audio', JSON.stringify(prefs)); } catch { /* Music still works without saving preferences. */ } }
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return true; }
    try {
      const Ctx = root.AudioContext || root.webkitAudioContext; if (!Ctx) return false;
      ctx = new Ctx(); master = ctx.createGain(); master.gain.value = prefs.volume; master.connect(ctx.destination);
      musicBus = ctx.createGain(); musicBus.gain.value = prefs.music ? 1 : 0; musicBus.connect(master);
      effectsBus = ctx.createGain(); effectsBus.connect(master);
      reverb = ctx.createConvolver(); const length = Math.floor(ctx.sampleRate * 2.4), impulse = ctx.createBuffer(2, length, ctx.sampleRate);
      let seed = 1893;
      for (let ch = 0; ch < 2; ch++) { const values = impulse.getChannelData(ch); for (let i = 0; i < length; i++) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; values[i] = (seed / 4294967296 * 2 - 1) * (1 - i / length) ** 2.6 * .16; } }
      reverb.buffer = impulse; reverb.connect(musicBus);
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * .3;
      noise = ctx.createBufferSource(); noise.buffer = buffer; noise.loop = true;
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 750;
      const quiet = ctx.createGain(); quiet.gain.value = .015;
      noise.connect(filter); filter.connect(quiet); quiet.connect(musicBus); noise.start();
      nextBeat = ctx.currentTime + .08;
      scheduler = setInterval(schedule, 160); schedule();
      return true;
    } catch { return false; }
  }
  function note(noteNumber, at, duration, volume, bus, warm = false) {
    const osc = ctx.createOscillator(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
    osc.type = warm ? 'triangle' : 'sine'; osc.frequency.value = midi(noteNumber);
    filter.type = 'lowpass'; filter.frequency.value = warm ? 950 : 1900;
    gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(volume, at + (warm ? .7 : .018)); gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
    osc.connect(filter); filter.connect(gain); gain.connect(bus);
    if (bus === musicBus) gain.connect(reverb);
    osc.start(at); osc.stop(at + duration + .03);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); filter.disconnect(); };
  }
  function schedule() {
    if (!ctx || !prefs.music || ctx.state !== 'running') return;
    const beatLength = 60 / 68;
    if (nextBeat < ctx.currentTime - .5) nextBeat = ctx.currentTime + .05;
    while (nextBeat < ctx.currentTime + .55) {
      const step = beatIndex % 32, chord = chords[Math.floor(step / 8)], local = step % 8;
      if (local === 0) {
        note(chord[0], nextBeat, beatLength * 4, .055, musicBus);
        for (const n of chord.slice(1, 4)) note(n, nextBeat, beatLength * 7.5, .019, musicBus, true);
      }
      const arp = chord[1 + local % 4] + 12;
      note(arp, nextBeat, 1.5, .041, musicBus);
      if (melody[step]) note(melody[step], nextBeat + .1, 2.1, .046, musicBus);
      if (beatIndex % 32 === 12) bird(nextBeat + .3);
      beatIndex++; nextBeat += beatLength;
    }
  }
  function bird(at) {
    const oscillator = ctx.createOscillator(), gain = ctx.createGain();
    oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(2100, at); oscillator.frequency.exponentialRampToValueAtTime(2850, at + .1); oscillator.frequency.exponentialRampToValueAtTime(1700, at + .25);
    gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(.012, at + .04); gain.gain.exponentialRampToValueAtTime(.0001, at + .28);
    oscillator.connect(gain); gain.connect(musicBus); oscillator.start(at); oscillator.stop(at + .3); oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }
  function toggleMusic() {
    prefs.music = !prefs.music; remember();
    if (prefs.music) { init(); if (ctx) nextBeat = ctx.currentTime + .07; }
    if (musicBus) musicBus.gain.setTargetAtTime(prefs.music ? 1 : 0, ctx.currentTime, .35);
    return prefs.music;
  }
  function toggleEffects() { prefs.effects = !prefs.effects; remember(); if (prefs.effects) init(); return prefs.effects; }
  function volume(value) { prefs.volume = Math.max(0, Math.min(1, value)); remember(); if (master) master.gain.setTargetAtTime(prefs.volume, ctx.currentTime, .1); }
  function effect(kind = 'collect') {
    if (!prefs.effects || !init()) return;
    const tones = kind === 'win' ? [72, 76, 79, 84] : kind === 'build' ? [67, 72] : kind === 'miss' ? [60, 57] : [76, 79];
    tones.forEach((n, i) => note(n, ctx.currentTime + i * .08, .45, .13, effectsBus));
  }
  function activate() { if (prefs.music || prefs.effects) init(); }
  document.addEventListener('pointerdown', activate, { once: true });
  document.addEventListener('keydown', activate, { once: true });
  root.CozySound = { toggleMusic, toggleEffects, volume, effect, activate, get music() { return prefs.music; }, get effects() { return prefs.effects; }, get level() { return prefs.volume; }, get playing() { return !!ctx && ctx.state === 'running' && prefs.music; } };
})(window);
