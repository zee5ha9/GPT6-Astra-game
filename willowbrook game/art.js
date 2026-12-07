(function (root) {
  'use strict';
  const E = root.Willowbrook;
  const line = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  const icons = {
    fish: '<path d="M3 12c3-8 11-8 17 0-6 8-14 8-17 0Zm17 0 4-5v10l-4-5" fill="#85aaa7"/><path d="m10 6 3-4 3 5m-6 11 4 4 2-5" fill="#adc3ae"/><circle cx="7" cy="11" r="1" fill="#476963"/><path d="M12 8q-3 4 0 8" fill="none" stroke="#c6ddd0" stroke-width="1.3"/>',
    apple: '<path d="M12 7c-10-7-16 9-8 14 4 3 7 0 8 0 9 6 16-15 4-15Z" fill="#c7856b"/><path d="M12 8V3l3-2" stroke="#8f8056" stroke-width="2"/><path d="M13 5C12-1 23 0 20 4c-2 3-5 3-7 1" fill="#90a963"/><path d="M7 9c-3 1-4 5-2 8" fill="none" stroke="#e2aa85" stroke-width="2" stroke-linecap="round"/>',
    honey: '<path d="M6 7h12l2 4v9c0 3-16 3-16 0v-9Z" fill="#d4af59"/><path d="M5 10h14v8H5Z" fill="#edcd7e"/><rect x="5" y="3" width="14" height="5" rx="2" fill="#bba576"/><path d="m12 11 3 5-3 3-3-3Z" fill="#c69b45"/>',
    music: '<path d="M9 18V5l12-3v14M9 8l12-3" '+line+'/><ellipse cx="5.5" cy="18.5" rx="3.5" ry="2.5" fill="currentColor"/><ellipse cx="17.5" cy="16.5" rx="3.5" ry="2.5" fill="currentColor"/>',
    gamepad: '<path d="M7 6h10c6 0 10 16 4 16l-5-6H8l-5 6c-6 0-2-16 4-16Z" '+line+'/><path d="M7 9v6m-3-3h6" '+line+'/><circle cx="17" cy="10" r="1.3" fill="currentColor"/><circle cx="19" cy="14" r="1.3" fill="currentColor"/>',
    cards: '<rect x="2" y="5" width="13" height="17" rx="2" '+line+'/><path d="M9 3V1h13v17h-3" '+line+'/><path d="m8.5 9 3 4-3 4-3-4Z" fill="currentColor"/>',
    sparkles: '<path d="m12 1 3 7 7 3-7 3-3 8-3-8-7-3 7-3Z" fill="currentColor"/><path d="m21 17 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="currentColor"/>',
    friends: '<circle cx="9" cy="7" r="3.5" '+line+'/><path d="M2 22v-4a7 7 0 0 1 14 0v4m0-19a4 4 0 0 1 0 8m3 3c4 1 4 4 4 8" '+line+'/>',
    copy: '<rect x="8" y="7" width="13" height="15" rx="2" '+line+'/><path d="M16 7V2H3v15h5" '+line+'/>',
    leaf: '<path d="M5 18C1 8 12 2 21 3c0 10-6 17-14 15" fill="currentColor" opacity=".85"/><path d="M4 22C7 14 12 9 17 6M9 14l-1-6m5 2 6 1" fill="none" stroke="#f6f6e9" stroke-width="1.3" stroke-linecap="round"/>',
    coins: '<ellipse cx="10" cy="17" rx="7" ry="3.5" fill="#c99d44"/><path d="M3 13v4c0 4 14 4 14 0v-4" fill="#d9b558"/><ellipse cx="10" cy="13" rx="7" ry="3.5" fill="#f1d27d"/><path d="M9 8v5c0 4 13 4 13 0V8" fill="#d4ab50"/><ellipse cx="15.5" cy="8" rx="6.5" ry="3.5" fill="#edd187"/><ellipse cx="15.5" cy="8" rx="3.7" ry="1.7" fill="none" stroke="#d0ad57" stroke-width="1"/>',
    wood: '<path d="m3 10 10-6 8 4-10 7Z" fill="#c69d6d"/><path d="M3 10v8l8 4v-7Z" fill="#b28558"/><path d="m11 15 10-7v8l-10 6Z" fill="#a67a4d"/><ellipse cx="7" cy="16" rx="2.5" ry="3" transform="rotate(-25 7 16)" fill="#e0c18c"/><path d="m12 8 6 3m-6 7 6-4M5 7l8-5 6 3" stroke="#e2c593" fill="none" stroke-width="1.1"/>',
    stone: '<path d="m3 12 4-7 8-2 6 7-2 9-12 2-5-5Z" fill="#a1aca7"/><path d="m7 5 5 7 9-2-6-7Z" fill="#c3ccc4"/><path d="m12 12-5 9 12-2 2-9Z" fill="#899890"/><path d="m3 12 9 0-5 9-5-5Z" fill="#b1bbb2"/>',
    wheat: '<path d="M9 22 16 3M8 17l8-6" stroke="#bb9345" fill="none" stroke-width="1.6" stroke-linecap="round"/><g fill="#e8c767"><ellipse cx="12" cy="7" rx="2.2" ry="3.2" transform="rotate(-30 12 7)"/><ellipse cx="17" cy="7" rx="2" ry="3" transform="rotate(45 17 7)"/><ellipse cx="10" cy="12" rx="2.2" ry="3.2" transform="rotate(-40 10 12)"/><ellipse cx="15" cy="12" rx="2" ry="3" transform="rotate(45 15 12)"/><ellipse cx="8" cy="17" rx="2" ry="3" transform="rotate(-40 8 17)"/></g>',
    carrot: '<path d="m9 7 9 4C15 17 7 23 5 22c-1-1 0-11 4-15" fill="#e99350"/><path d="m10 12 4 2m-6 3 3 1" stroke="#c9763c" stroke-width="1.2"/><path d="M13 9C5 4 11 0 14 6c2-10 7-4 2 2 9-5 10 2 1 3" fill="#84a467"/>',
    berry: '<path d="M12 8V3m-1 3C4 0 2 7 10 8m3-2c6-6 11-1 2 2" fill="#78905b" stroke="#78905b" stroke-width="1"/><circle cx="8" cy="12" r="5" fill="#b57590"/><circle cx="15" cy="12" r="5" fill="#aa6485"/><circle cx="11.5" cy="18" r="4.5" fill="#c98197"/><circle cx="7" cy="11" r="1" fill="#e0a5b7"/><circle cx="14" cy="10" r="1" fill="#dfabc2"/>',
    pumpkin: '<path d="M12 7V3l3-1" stroke="#7b8e51" fill="none" stroke-width="2"/><ellipse cx="12" cy="14" rx="10" ry="8" fill="#d58c42"/><ellipse cx="12" cy="14" rx="6.5" ry="8" fill="#e4a653"/><ellipse cx="12" cy="14" rx="2.7" ry="8" fill="#eeb467"/><path d="m12 7 4-4 4 2-6 3" fill="#86a363"/>',
    eggs: '<path d="M12 3C6 3 3 13 4 17c1 5 14 5 16 0 1-4-2-14-8-14" fill="#d9c6a1"/><path d="M10 4c-4 0-7 10-5 13 3 3 8 1 8-2 0-4 1-11-3-11" fill="#f0e4c9"/>',
    bread: '<path d="M3 11c-1-9 19-10 19-1l-1 8c-3 5-17 5-19-1Z" fill="#b77e44"/><path d="M2 11C1 3 21 1 22 9c0 7-20 10-20 2" fill="#ddb878"/><path d="m9 6-2 5m8-6-2 5m6-4-2 4" stroke="#f6d9a5" stroke-width="2" stroke-linecap="round"/>',
    basket: '<path d="m3 10 3 11h13l3-11Z" fill="#bc9d6a"/><path d="M7 11C7 1 18 1 18 11" fill="none" stroke="#a88f62" stroke-width="2"/><path d="M4 13h17M5 17h15M9 11l1 10m6-10-1 10" fill="none" stroke="#e6d1a5" stroke-width="1.1"/><path d="M3 10h19" stroke="#957e55" stroke-width="2" stroke-linecap="round"/>',
    star: '<path d="M12 1.5 15 7l6 .6-2.7 5.5 2 5.7-6.1.4-4.3 4.3-3.1-5.2-6-1.6 3.9-4.8-.3-6.2 6 1.3Z" fill="currentColor"/><circle cx="11.5" cy="12.5" r="3.3" fill="#f3f5de" opacity=".85"/>',
    home: '<path d="m3 11 9-8 9 8M5 10v10h14V10m-10 10v-7h6v7" '+line+'/>',
    build: '<path d="m4 10 8-5 8 5-8 5-8-5Zm0 0v9l8 4 8-4v-9m-8 5v8M16 2l6 3m-3-6v9" '+line+'/>',
    book: '<path d="M12 5C8 2 4 3 2 4v15c3-2 7-2 10 0 3-2 7-2 10 0V4c-3-1-7-2-10 1Zm0 0v14M5 8h3m-3 4h3m8-4h3m-3 4h3" '+line+'/>',
    heart: '<path d="M12 21C-5 10 3-2 12 6c9-8 17 4 0 15Z" fill="currentColor"/>',
    people: '<circle cx="9" cy="7" r="3.1" '+line+'/><path d="M3 21v-3a6 6 0 0 1 12 0v3m0-18a3 3 0 0 1 0 6m3 4c4 1 4 4 4 8" '+line+'/>',
    sun: '<circle cx="12" cy="12" r="4.3" fill="currentColor"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" '+line+'/>',
    breeze: '<path d="M2 8h13c5 0 5-6 1-6-3 0-3 2-3 2M2 12h17c5 0 5 7 1 7-3 0-3-2-3-2M2 16h8c4 0 4 6 0 6" '+line+'/>',
    rain: '<path d="M6 14c-7-1-3-9 2-7 3-9 13-4 12 1 6 1 4 8-1 7H6m1 3-1 3m7-3-1 3m7-3-1 3" '+line+'/>',
    settings: '<path d="m10 2-1 3-3 1-3-1-2 4 2 2v3l-2 2 2 4 3-1 3 1 1 3h4l1-3 3-1 3 1 2-4-2-2v-3l2-2-2-4-3 1-3-1-1-3Z" fill="none" stroke="currentColor" stroke-width="1.4" transform="translate(1 0) scale(.91)"/><circle cx="12" cy="12" r="3.5" '+line+'/>',
    soundOn: '<path d="m3 9 4 0 5-5v16l-5-5H3Zm13-2c4 2 4 8 0 10m3-13c6 4 6 12 0 16" '+line+'/>',
    soundOff: '<path d="m3 9 4 0 5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6" '+line+'/>',
    pause: '<path d="M8 5v14M16 5v14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    play: '<path d="m7 4 13 8-13 8Z" fill="currentColor"/>',
    plus: '<path d="M12 5v14M5 12h14" '+line+'/>', minus: '<path d="M5 12h14" '+line+'/>',
    close: '<path d="m6 6 12 12M18 6 6 18" '+line+'/>',
    check: '<path d="m4 12 5 5L20 6" '+line+'/>',
    arrowRight: '<path d="M3 12h17m-6-6 6 6-6 6" '+line+'/>',
    arrowUp: '<path d="M12 21V4m-6 6 6-6 6 6" '+line+'/>',
    refresh: '<path d="M20 9a8 8 0 1 0 0 7M20 3v6h-6" '+line+'/>',
    help: '<circle cx="12" cy="12" r="9.5" '+line+'/><path d="M9 8a3 3 0 0 1 6 0c0 3-3 3-3 6m0 3h.01" '+line+'/>',
    pointer: '<path d="m6 3 1 17 5-5 6-1-12-11Zm6 12 4 6" '+line+'/>',
    fit: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6" '+line+'/>',
    move: '<path d="M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4m12-8 4 4-4 4" '+line+'/>',
    trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" '+line+'/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2" '+line+'/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v2" '+line+'/>',
    download: '<path d="M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6" '+line+'/>',
    upload: '<path d="M12 16V3M7 8l5-5 5 5M3 16v5h18v-5" '+line+'/>',
    flag: '<path d="M5 22V3c5-4 9 5 16 0v10c-6 5-11-4-16 0" '+line+'/>',
    time: '<circle cx="12" cy="12" r="9" '+line+'/><path d="M12 6v6l4 3" '+line+'/>',
    sprout: '<path d="M12 22V9M12 14C2 14 1 5 3 3c7-2 10 3 9 9m0-4c1-7 7-8 10-6 0 8-5 11-10 10" '+line+'/>',
    info: '<circle cx="12" cy="12" r="10" '+line+'/><path d="M12 11v7m0-12v.01" '+line+'/>'
  };
  function icon(name, attrs = '') { return `<svg viewBox="0 0 24 24" aria-hidden="true" ${attrs}>${icons[name] || icons.leaf}</svg>`; }
  const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  function pos(row, col) { return { x: 600 + (col - row) * 48, y: 163 + (col + row) * 24 }; }
  function iso(x, y, z = 0) { return [(x - y) * 0.8, (x + y) * 0.4 - z]; }
  function polygon(points, fill, extra = '') { return `<polygon points="${points.map(p => p.join(',')).join(' ')}" fill="${fill}" ${extra}/>`; }
  function poly3(points, fill, extra = '') { return polygon(points.map(p => iso(...p)), fill, extra); }
  function line3(a, b, stroke, width = 1.5) { const p = iso(...a), q = iso(...b); return `<path d="M${p}L${q}" stroke="${stroke}" fill="none" stroke-width="${width}" stroke-linecap="round"/>`; }
  function box(x, y, z, w, d, h, colors) {
    const l = x - w / 2, r = x + w / 2, back = y - d / 2, front = y + d / 2;
    return poly3([[l, front, z], [r, front, z], [r, front, z + h], [l, front, z + h]], colors[0]) + poly3([[r, front, z], [r, back, z], [r, back, z + h], [r, front, z + h]], colors[1]) + poly3([[l, back, z + h], [r, back, z + h], [r, front, z + h], [l, front, z + h]], colors[2]);
  }
  function yWindow(x, y, z, w = 8, h = 10, color = '#759690') { return poly3([[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y, z + h], [x - w / 2, y, z + h]], color, 'stroke="#f6eac9" stroke-width="1.6"') + line3([x, y, z], [x, y, z + h], '#ede7c9', 1) + line3([x - w / 2, y, z + h / 2], [x + w / 2, y, z + h / 2], '#ede7c9', 1); }
  function xWindow(x, y, z, w = 8, h = 10, color = '#729595') { return poly3([[x, y - w / 2, z], [x, y + w / 2, z], [x, y + w / 2, z + h], [x, y - w / 2, z + h]], color, 'stroke="#f7e6bd" stroke-width="1.6"') + line3([x, y, z], [x, y, z + h], '#ede7c9', 1); }
  function roof(w, d, h, rise, colors) {
    return poly3([[-w / 2 - 4, -d / 2 - 4, h], [w / 2 + 4, -d / 2 - 4, h], [w / 2 + 4, 0, h + rise], [-w / 2 - 4, 0, h + rise]], colors[1]) + poly3([[w / 2, -d / 2, h], [w / 2, d / 2, h], [w / 2, 0, h + rise - 2]], '#ead7aa') + poly3([[-w / 2 - 4, d / 2 + 4, h], [w / 2 + 4, d / 2 + 4, h], [w / 2 + 4, 0, h + rise], [-w / 2 - 4, 0, h + rise]], colors[0]) + line3([-w / 2 - 4, 0, h + rise], [w / 2 + 4, 0, h + rise], colors[2], 2.4);
  }
  function house(w = 46, d = 38, h = 34, roofColors = ['#c87965', '#ad685d', '#db9781'], walls = ['#f0dfb2', '#e0cea6', '#f3e5c4']) {
    let html = box(0, 0, 0, w, d, h, walls);
    html += poly3([[-7, d / 2 + .2, 0], [5, d / 2 + .2, 0], [5, d / 2 + .2, 20], [-7, d / 2 + .2, 20]], '#987e5b');
    html += yWindow(-15, d / 2 + .3, 14, 7, 10) + xWindow(w / 2 + .3, -9, 14, 8, 11) + xWindow(w / 2 + .3, 11, 14, 8, 11);
    html += roof(w, d, h, 21, roofColors);
    for (let i = -w / 2 + 5; i < w / 2; i += 10) html += line3([i, d / 2 + 3, h + .4], [i, 0, h + 21], roofColors[2], .55);
    return html;
  }
  function tree(x = 0, y = 0, size = 1, pink = false, shade = 0) {
    const dark = pink ? '#c694a0' : ['#76995e', '#6f925b', '#82a069'][shade % 3];
    const light = pink ? '#deb4b7' : '#98b574';
    return `<g transform="translate(${x} ${y}) scale(${size})"><ellipse cy="3" rx="21" ry="9" fill="#6e8b5140"/><path d="M-3 1v-40h7V1l-4 3Z" fill="#a48b5d"/><path d="m1-23 11-12m-12 9-9-8" stroke="#937b52" fill="none" stroke-width="3" stroke-linecap="round"/><path d="M-1-62c-15-9-27 7-24 20-17 11-2 28 14 22 13 13 34-1 30-15 10-12 1-29-20-27" fill="${dark}"/><ellipse cx="-10" cy="-45" rx="16" ry="19" fill="${light}"/><ellipse cx="3" cy="-56" rx="14" ry="14" fill="${pink ? '#e7c1bf' : '#a7bd7e'}"/><ellipse cx="13" cy="-37" rx="14" ry="17" fill="${pink ? '#d7a8ad' : '#8faa6b'}"/><path d="m-15-49 3-3m2 19 2-2m15-20 3 1" stroke="${pink ? '#f2d6cd' : '#b4c890'}" stroke-width="2.5" stroke-linecap="round"/>${pink ? '<circle cx="-20" cy="-35" r="2" fill="#fae1cf"/><circle cx="6" cy="-49" r="2" fill="#fae1cf"/><circle cx="15" cy="-27" r="2" fill="#f5d5cd"/>' : ''}</g>`;
  }
  function bush(x, y, color = '#8aa45e', flowers = false) { return `<g transform="translate(${x} ${y})"><ellipse cy="2" rx="11" ry="5" fill="#61794822"/><path d="M-10 0c-5-7 2-13 7-10 4-7 12-3 12 2 7 4 1 10-6 10Z" fill="${color}"/>${flowers ? '<circle cx="-4" cy="-5" r="2" fill="#f2ca9d"/><circle cx="4" cy="-7" r="2" fill="#f5e1a5"/><circle cx="5" cy="-2" r="2" fill="#d3a7a2"/>' : ''}</g>`; }
  function wheatPlant(x, y, stage, crop, seed = 1) {
    if (stage === 0) return `<path d="M${x - 2},${y}l3-5 1 5m-1-1 4-3" stroke="#7e9b4e" fill="none" stroke-width="1.5" stroke-linecap="round"/>`;
    const h = stage === 1 ? 9 : 17 + seed % 5;
    if (crop === 'wheat') return `<g transform="translate(${x} ${y})"><path d="M0 0 0-${h}m-3 ${h - 4}L-4-${h - 3}m7 ${h - 4} 2-${h - 1}" stroke="${stage === 1 ? '#9bb75e' : '#c19b3e'}" stroke-width="1.3" stroke-linecap="round"/><g fill="${stage === 1 ? '#bec879' : '#eed274'}"><ellipse cx="0" cy="-${h - 1}" rx="2.3" ry="6"/><ellipse cx="-4" cy="-${h - 4}" rx="2.1" ry="5" transform="rotate(-12 -4 -${h - 4})"/><ellipse cx="5" cy="-${h - 2}" rx="2.1" ry="5" transform="rotate(13 5 -${h - 2})"/></g><path d="M0-3l-5-5M1-6l6-5" stroke="#b6b45b" fill="none" stroke-width="1.3"/></g>`;
    if (crop === 'carrot') return `<g transform="translate(${x} ${y})">${stage > 1 ? '<ellipse cy="-1" rx="3.5" ry="3" fill="#e1944d"/>' : ''}<path d="M0-1c-7-3-8-10-4-9 4 0 4 5 4 7-1-16 7-13 3-2 10-10 13-4 1 4Z" fill="${stage > 1 ? '#80a357' : '#9bbd6b'}"/></g>`;
    if (crop === 'berry') return `<g transform="translate(${x} ${y})"><ellipse cy="-4" rx="7" ry="7" fill="#789a5b"/>${stage > 1 ? '<circle cx="-4" cy="-5" r="2.5" fill="#c87895"/><circle cx="2" cy="-8" r="2.5" fill="#b56c8b"/><circle cx="4" cy="-2" r="2.5" fill="#d295a5"/>' : ''}</g>`;
    return `<g transform="translate(${x} ${y})"><path d="M-8-1c3-10 12-10 16 0" fill="#8ba35c"/>${stage > 1 ? '<ellipse cy="-4" rx="7" ry="6" fill="#d99d48"/><ellipse cy="-4" rx="3.5" ry="6" fill="#eab45a"/><path d="M0-9v-3l3-2" stroke="#799051" fill="none" stroke-width="2"/>' : ''}</g>`;
  }
  function farm(crop = 'wheat', stage = 2) {
    let html = poly3([[-26, -26, 1], [26, -26, 1], [26, 26, 1], [-26, 26, 1]], '#c3a476', 'stroke="#d2b885" stroke-width="2.5"');
    for (let i = -21; i <= 24; i += 11) html += line3([-24, i, 1.5], [24, i, 1.5], '#a48d61', 2.2);
    for (let i = -17; i <= 18; i += 12) for (let j = -17; j <= 18; j += 12) { const [x, y] = iso(i, j, 2); html += wheatPlant(x, y, stage, crop, i * 13 + j); }
    html += `<path d="M29 12v-13" stroke="#a48654" stroke-width="2"/><path d="m24-4 12-6v9L24 5Z" fill="#d6bc88"/>`;
    return html;
  }
  function sprite(b, stage = 2) {
    let html = '<ellipse cx="2" cy="4" rx="37" ry="18" fill="#63814f1c"/>';
    if (b.type === 'farm') return farm(b.crop, stage);
    if (b.type === 'hall') {
      html += box(1, 29, 0, 23, 11, 3, ['#baad89', '#ada383', '#d9cdac']) + house(58, 46, 43, ['#698e92', '#527b80', '#89a6a2']);
      html += box(-4, -2, 57, 18, 18, 27, ['#ebddbc', '#dbcea9', '#eee2c5']);
      html += poly3([[-17, -15, 84], [9, -15, 84], [-4, -2, 103]], '#6a8d8d') + poly3([[9, -15, 84], [9, 11, 84], [-4, -2, 103]], '#567b7b') + poly3([[9, 11, 84], [-17, 11, 84], [-4, -2, 103]], '#779a95');
      html += '<circle cx="-7" cy="-69" r="5" fill="#fcf3d1" stroke="#b7aa85" stroke-width="1"/><path d="M-7-72v3l3 1" stroke="#78877a" stroke-width="1.1" fill="none"/><path d="M-2-105v-17" stroke="#879270" stroke-width="1.4"/><path d="m-2-122 15 4-15 6Z" fill="#dba579"/>';
      html += bush(-30, 5, '#8aa16a', true) + bush(31, 0, '#86a468', true);
    } else if (b.type === 'cottage') {
      html += house() + box(-13, -8, 45, 8, 8, 18, ['#c29d81', '#b48d75', '#dac4a2']);
      html += bush(-30, 4, '#95ab70', true) + `<g transform="translate(20 14)"><ellipse rx="7" ry="4" fill="#c5a278"/><path d="M-6 0l2 8h8l2-8" fill="#bb926d"/><path d="M0 0v-8m0 5-4-4m4 2 4-3" stroke="#8ba361" stroke-width="2"/><circle cy="-9" r="3" fill="#d4a394"/></g>`;
    } else if (b.type === 'sawmill') {
      html += house(44, 36, 27, ['#7c9278', '#667f68', '#9aaa88'], ['#be9f70', '#ac8c61', '#d4b987']);
      html += '<g transform="translate(28 -8) rotate(-24)"><ellipse rx="12" ry="15" fill="#8f7853" stroke="#e0c691" stroke-width="2"/><ellipse rx="8" ry="11" fill="#a58c60"/><path d="M0-13v26M-10 0h20m-18-8 16 16m-16 0L8-8" stroke="#d8bb84" stroke-width="2"/><circle r="3" fill="#e0c18c"/></g>';
      html += '<g transform="translate(-27 8)"><path d="m-8-2 17-8 10 5-17 10Z" fill="#ac8758"/><path d="m2 5 17-10v5L2 10" fill="#97784e"/><ellipse cx="-3" cy="5" rx="6" ry="4" fill="#dbbc85"/><ellipse cx="-3" cy="5" rx="3" ry="2" fill="#ba9a66"/><ellipse cx="-7" cy="-1" rx="5" ry="3.5" fill="#e1c58f"/><ellipse cx="3" cy="-4" rx="5" ry="3.5" fill="#d8b981"/></g>';
    } else if (b.type === 'quarry') {
      html += poly3([[-27, -26, 0], [28, -26, 0], [28, 25, 0], [-27, 25, 0]], '#aab295');
      for (const [x, y, w, h, color] of [[-13, -7, 21, 32, '#a8b2a6'], [8, -3, 25, 40, '#bac1af'], [22, 8, 16, 18, '#98a59c'], [-15, 17, 15, 13, '#c2c7b6']]) html += `<g transform="translate(${x} ${y})"><path d="m-${w / 2} 0-3-${h / 2} 8-${h / 2} ${w - 8} 3 5 ${h - 9}-6 9Z" fill="${color}"/><path d="m-3-${h} 1 ${h / 2} ${w / 2} ${h / 2}-7 4-${w / 2}-4" fill="#7f938144"/></g>`;
      html += line3([-28, 18, 0], [-28, 18, 44], '#b69967', 4) + line3([-28, 18, 44], [18, 18, 44], '#c5ab7c', 4) + line3([12, 18, 44], [12, 18, 21], '#7f886d', 1.4);
      html += box(19, 22, 0, 15, 13, 8, ['#a78f68', '#937e58', '#bdae84']);
    } else if (b.type === 'coop') {
      html += house(32, 29, 24, ['#c28b67', '#ad795d', '#d5a680'], ['#e6c99b', '#d8bc89', '#ead6a8']);
      html += box(5, 26, 0, 12, 12, 3, ['#b8a06e', '#a89366', '#d5bc88']);
      for (const x of [-31, -16, 0, 16, 32]) html += `<path d="M${x} 20v-14" stroke="#c4ac7a" stroke-width="2.2"/>`;
      html += '<path d="M-31 10h63m-63 6h63" stroke="#d8c595" stroke-width="1.5"/><g transform="translate(-20 5)"><ellipse cy="-3" rx="6" ry="4" fill="#f6edcf"/><circle cx="4" cy="-8" r="3" fill="#f8f0d5"/><path d="m6-8 3 1-3 1" fill="#d8a04b"/><path d="M3-11l2-2 1 3" fill="#bc7563"/><path d="M-2 1v3m4-3v3" stroke="#b39154" stroke-width="1"/><circle cx="5" cy="-8" r=".65" fill="#6a6e50"/></g>';
      html += '<ellipse cx="23" cy="-1" rx="7" ry="5" fill="#d7bc7e"/><ellipse cx="23" cy="-3" rx="5" ry="2" fill="#b29a66"/><ellipse cx="22" cy="-4" rx="1.8" ry="2.5" fill="#f0e4c6"/>';
    } else if (b.type === 'park') {
      html += poly3([[-29, -27, .5], [29, -27, .5], [29, 27, .5], [-29, 27, .5]], '#bad089', 'stroke="#d1dba6" stroke-width="3"');
      html += '<path d="m-30 10 16 8 30-14" stroke="#e8d9ab" stroke-width="7" fill="none"/>' + tree(5, -1, .7, true);
      html += box(-14, 19, 3, 22, 8, 4, ['#a68d61', '#9b8059', '#c8ae7b']) + line3([-24, 20, 7], [-24, 20, 15], '#b39a67', 2) + line3([-4, 20, 7], [-4, 20, 15], '#b39a67', 2) + line3([-24, 20, 14], [-4, 20, 14], '#c1a874', 4);
      html += bush(22, 11, '#8ea16d', true) + bush(-23, -4, '#87a263', true);
    } else if (b.type === 'market') {
      html += box(0, 0, 0, 48, 35, 14, ['#c3a679', '#ae926c', '#dfc499']);
      for (const x of [-24, 24]) for (const y of [-18, 18]) html += line3([x, y, 8], [x, y, 42], '#b09668', 2);
      for (let i = -30; i < 30; i += 10) {
        const color = (i + 30) % 20 === 0 ? '#c4856e' : '#f6e9c4';
        html += poly3([[i, -23, 42], [i + 10, -23, 42], [i + 10, 23, 42], [i, 23, 42]], color);
        html += poly3([[i, 23, 42], [i + 10, 23, 42], [i + 10, 23, 35], [i, 23, 35]], color);
      }
      html += box(-9, 12, 14, 13, 10, 5, ['#ab8c60', '#987d56', '#cbb27e']);
      html += '<g fill="#d7b960"><circle cx="-21" cy="-8" r="3"/><circle cx="-15" cy="-11" r="3"/><circle cx="-14" cy="-6" r="3"/></g><g fill="#a4b275"><circle cx="5" cy="-8" r="3"/><circle cx="9" cy="-11" r="3"/><circle cx="12" cy="-7" r="3"/></g>';
      html += bush(30, 4, '#9baa6c');
    } else if (b.type === 'pond') {
      html += '<ellipse rx="35" ry="21" fill="#dbd7a4"/><ellipse cy="-2" rx="30" ry="17" fill="#97c5ba"/><ellipse cy="-2" rx="24" ry="12" fill="#89b7ae"/><path d="m-10-7 11 2m-9 7 17 2m-3-10 12 3" fill="none" stroke="#cee2c8" stroke-width="1.6" class="water-sparkle"/>';
      html += box(17, 18, 0, 25, 11, 5, ['#b69a6a', '#a3875d', '#d8bf87']);
      html += '<path d="M-29 0v-24m4 26v-19m-9 16v-15" stroke="#809653" stroke-width="2"/><path d="M-29-23v-8m4 15v-8" stroke="#ab9464" stroke-width="3" stroke-linecap="round"/><ellipse cx="12" cy="-11" rx="4" ry="2" fill="#93a66c"/>';
    } else if (b.type === 'orchard') {
      html += tree(-17, -2, .54) + tree(17, 8, .57, false, 2);
      html += '<g fill="#d19b73"><circle cx="-23" cy="-26" r="2.7"/><circle cx="-12" cy="-23" r="2.7"/><circle cx="-15" cy="-32" r="2.7"/><circle cx="11" cy="-13" r="2.7"/><circle cx="23" cy="-20" r="2.7"/><circle cx="17" cy="-28" r="2.7"/></g>';
      html += box(-10, 21, 0, 15, 10, 8, ['#b59766', '#a58b60', '#c9b17d']) + '<circle cx="-25" cy="5" r="3" fill="#d19b73"/>';
    } else if (b.type === 'apiary') {
      html += box(-9, 8, 0, 20, 17, 25, ['#d3b572', '#bfa05f', '#e5cd91']) + box(15, -8, 0, 20, 17, 25, ['#d3b572', '#bfa05f', '#e5cd91']);
      html += line3([-19, 17, 9], [1, 17, 9], '#a78c51', 1.2) + line3([-19, 17, 18], [1, 17, 18], '#a78c51', 1.2);
      html += '<path d="m-19-15 17 9m3-26 17 9" stroke="#efe0b2" stroke-width="3" stroke-linecap="round"/>' + bush(-26, -1, '#a3ad6a', true) + bush(22, 17, '#98a567', true);
      html += '<g transform="translate(11 -37)"><g class="butterfly"><ellipse cy="-2" rx="4" ry="2.4" fill="#edeacb"/><ellipse rx="4" ry="2" fill="#c9a856"/><path d="M0-2v4" stroke="#817f54" stroke-width="1"/></g></g>';
    } else if (b.type === 'bakery') {
      html += house(48, 40, 35, ['#c7a16c', '#b49164', '#d8bc87'], ['#efdfb7', '#d9caaa', '#f7e9c8']);
      html += box(-13, -7, 40, 11, 10, 29, ['#b89077', '#a67d68', '#d3b99a']);
      html += '<g class="smoke"><circle cx="-5" cy="-80" r="5" fill="#fffbea"/><circle cx="-1" cy="-88" r="7" fill="#fffbea"/></g>';
      html += '<g transform="translate(-17 -17) rotate(27)"><rect x="-14" y="-7" width="27" height="11" rx="3" fill="#d8bd87"/><path d="M-9 0c-1-7 14-7 15-2-3 3-12 5-15 2" fill="#ae8757"/><path d="m-3-3-1 3m6-4-1 3" stroke="#e7c998" stroke-width="1"/></g>';
      html += box(25, 18, 0, 13, 11, 12, ['#b69a6b', '#a0885c', '#d4bc85']) + '<ellipse cx="7" cy="3" rx="6" ry="3" fill="#d9b578" transform="rotate(-20 7 3)"/>';
    }
    if (b.level > 1) html += `<g transform="translate(-20 22)">${Array.from({ length: b.level }, (_, i) => `<circle cx="${i * 6}" r="2.1" fill="#f4e6a6" stroke="#9caa6e" stroke-width=".6"/>`).join('')}</g>`;
    return html;
  }
  function building(b, s) {
    const p = E.production(s, b);
    const stage = b.ready ? 2 : p.time ? Math.min(2, Math.floor(b.progress / p.time * 3)) : 2;
    let html = `<g class="building-art">${sprite(b, stage)}</g>`;
    if (b.ready > 0) {
      const height = b.type === 'farm' ? -48 : b.type === 'bakery' ? -95 : -76;
      html += `<g transform="translate(25 ${height})"><g class="collect-bubble"><path d="m-4 10 4 6 4-6" fill="#fff9e1"/><circle r="13" fill="#fff9e1" stroke="#d5c79b" stroke-width=".8"/><circle r="10.5" fill="#f3e7b9"/>${icon(p.resource, 'x="-8" y="-9" width="16" height="18"')}</g></g>`;
    }
    return html;
  }
  function thumbnail(type, crop = 'wheat', level = 1) { return `<svg viewBox="-68 -124 136 162" aria-hidden="true"><g transform="translate(0 ${type === 'hall' ? 8 : -6})">${sprite({ type, crop, level }, 2)}</g></svg>`; }
  function portrait(index = 0) {
    const p = E.PEOPLE[index], skin = ['#e0b18c', '#d0a381', '#b7805e', '#dcb38e', '#e1b493'][index];
    return `<svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="24" fill="${p.color}"/><path d="M5 49c1-13 9-19 20-18 12-1 20 6 21 18" fill="${['#9fa77c', '#879d92', '#bc9390', '#8796a1', '#b3a573'][index]}"/><path d="M13 23C6 3 39 1 39 20v13H12Z" fill="${p.hair}"/><ellipse cx="25" cy="24" rx="11" ry="13" fill="${skin}"/><path d="M14 18c-1-12 21-17 23 2-10-3-10-12-15-7l-8 8Z" fill="${p.hair}"/><circle cx="21" cy="24" r="1" fill="#685447"/><circle cx="29" cy="24" r="1" fill="#685447"/><path d="M22 29q3 3 6 0" fill="none" stroke="#a9745b" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="18" cy="27" rx="2" ry="1" fill="#d88f77" opacity=".4"/>${index === 0 ? '<path d="M10 13q15-18 30 0" fill="#ead8b8"/><ellipse cx="25" cy="14" rx="19" ry="3.5" fill="#d8c59f"/>' : ''}${index === 2 ? '<circle cx="36" cy="17" r="4" fill="#e4b2b4"/><circle cx="36" cy="17" r="1.5" fill="#f6dfa7"/>' : ''}</svg>`;
  }
  function tile(row, col) {
    const p = pos(row, col), type = E.terrain(row, col), n = (row * 31 + col * 19) % 7;
    const colors = ['#b4ca88', '#b8ce8d', '#bdd191', '#b7cd88', '#bace8c', '#b4ca85', '#bfd391'];
    const fill = type === 'water' ? '#93c7c6' : type === 'bridge' ? '#94c5bc' : type === 'path' ? '#ddd0a4' : colors[n];
    let html = `<g class="tile" data-row="${row}" data-col="${col}" transform="translate(${p.x} ${p.y})" role="button" tabindex="${row === 5 && col === 5 ? 0 : -1}" aria-label="${type === 'grass' ? 'Empty land' : type}, row ${row + 1}, column ${col + 1}"><path class="tile-surface" d="M0-24 48 0 0 24-48 0Z" fill="${fill}"/>`;
    if (type === 'grass') {
      html += `<g opacity=".53" fill="none" stroke="#97b16d" stroke-width="1.1" stroke-linecap="round"><path d="M-28 1l1-4 3 3m37 6 1-4 3 4M5-13l1-3 2 3"/></g>`;
      if (n === 2 || n === 5) html += '<g opacity=".72"><circle cx="23" cy="-2" r="1.7" fill="#f3e6b6"/><circle cx="26" cy="1" r="1.2" fill="#ecddba"/><circle cx="-15" cy="9" r="1.5" fill="#eee0ab"/></g>';
    } else if (type === 'path') {
      html += '<path d="m-23 0 9 4 5-3-9-4Zm32-9 10 5 6-3-10-5Zm4 18 7 4 7-4-8-4Z" fill="#ecdfb8" opacity=".75"/><path d="m-2 0 5 2m-31 4 4 2m33-18 5 2" stroke="#c7b98c" stroke-width="1" opacity=".4"/>';
    } else if (type === 'water') {
      html += '<path d="m-29-1 12 6m10-14 17 8m-3 10 15-1" stroke="#d0e7d7" stroke-width="1.5" fill="none" stroke-linecap="round" class="water-sparkle"/>';
      html += '<path d="M2 21 45 0" stroke="#c7d4aa" stroke-width="4"/><ellipse cx="23" cy="9" rx="4" ry="2" fill="#a4b69b"/>';
      if (row === 2) html += '<g transform="translate(-13 2)"><ellipse rx="5" ry="2.4" fill="#eef2d0"/><circle cx="3" cy="-3" r="2.5" fill="#f2edd1"/><path d="m5-3 3 1-3 1" fill="#d8b066"/></g>';
    } else if (type === 'bridge') {
      html += poly3([[-31, -21, 4], [31, -21, 4], [31, 21, 4], [-31, 21, 4]], '#c3ad7a');
      for (let x = -29; x <= 30; x += 8) html += line3([x, -22, 5], [x, 22, 5], '#dcca95', 3.7);
      for (const y of [-24, 24]) { for (const x of [-28, 0, 28]) html += line3([x, y, 2], [x, y, 16], '#a78f60', 2.6); html += line3([-30, y, 15], [30, y, 15], '#c6b07a', 3); }
    } else if (type === 'tree') {
      html += tree(0, 1, .76 + n * .035, row === 0 && col === 3, n) + (n < 2 ? bush(23, 9, '#90a767', true) : '');
    }
    return html + '<g class="structure-slot"></g></g>';
  }
  function walker(path, duration, color, delay = 0) { return `<g class="villager"><animateMotion dur="${duration}s" begin="-${delay}s" path="${path}" repeatCount="indefinite"/><ellipse cy="2" rx="5" ry="2.5" fill="#67804d22"/><path d="M-2 0v-5h5v5m-4 0v3m3-3v3" fill="${color}" stroke="${color}" stroke-width="1.2" stroke-linecap="round"/><circle cy="-8" r="3" fill="#e4c296"/><ellipse cy="-11" rx="4.2" ry="1.5" fill="#d3b77c"/></g>`; }
  function villagers(population, players = []) {
    const paths = ['M456 283 L600 355 L744 427 L600 355 Z', 'M744 283 L600 355 L456 427 L600 355 Z', 'M600 355 L792 451 L600 355 L840 235 Z', 'M408 259 L600 355 L360 475 L600 355 Z'];
    const colors = ['#b88e78', '#82999b', '#b8ad75', '#a698a4', '#83a27a', '#c79770'];
    let html = Array.from({ length: Math.min(12, Math.max(6, Math.ceil(population / 2))) }, (_, i) => walker(paths[i % paths.length], 37 + i * 5, colors[i % colors.length], i * 8)).join('');
    html += '<g><animateMotion dur="55s" path="M455 384 L600 457 L695 409 L600 457 Z" repeatCount="indefinite"/><ellipse cy="1" rx="6" ry="3" fill="#6f814a22"/><ellipse cy="-2" rx="5" ry="3" fill="#caa676"/><circle cx="4" cy="-5" r="2.5" fill="#a48463"/><path d="m-4-3-3-4M-3 0v3m6-3v3" stroke="#a88866" stroke-width="1.5" stroke-linecap="round"/></g>';
    for (const [i, player] of players.entries()) {
      if (!player.online) continue;
      const p = player.position ? pos(player.position.row, player.position.col) : { x: 580 + i * 17, y: 344 + i * 8 };
      html += `<g transform="translate(${p.x} ${p.y})"><ellipse cy="2" rx="7" ry="3.5" fill="#fff5c8"/><path d="M-4 0v-8h8v8m-6 0v4m4-4v4" fill="${colors[i % colors.length]}" stroke="${colors[i % colors.length]}" stroke-width="1.5"/><circle cy="-13" r="4.2" fill="#dfb891"/><path d="M-5-14q5-10 10 0" fill="#7e8068"/><rect x="-23" y="-34" width="46" height="14" rx="5" fill="#fffdf1" opacity=".94"/><text y="-24" font-size="7" text-anchor="middle" fill="#6b815b" font-family="Segoe UI, sans-serif">${esc(player.name.slice(0, 11))}</text></g>`;
    }
    return html;
  }
  function gameScene(kind) {
    if (kind === 'fireflies') return '<svg viewBox="0 0 300 180" aria-hidden="true"><defs><linearGradient id="ff-sky" x2="0" y2="1"><stop stop-color="#536b62"/><stop offset="1" stop-color="#8d9e77"/></linearGradient></defs><rect width="300" height="180" rx="20" fill="url(#ff-sky)"/><circle cx="235" cy="36" r="17" fill="#e6ddb1"/><path d="M0 137Q70 105 142 140T300 119v61H0" fill="#71906a"/><path d="M0 163Q99 119 195 160T300 145v35H0" fill="#5b795e"/><g fill="#e7d99c"><circle cx="42" cy="77" r="3"/><circle cx="82" cy="112" r="4"/><circle cx="128" cy="65" r="3"/><circle cx="178" cy="97" r="4"/><circle cx="228" cy="120" r="3"/><circle cx="258" cy="83" r="3"/></g><g fill="#eedc8a" opacity=".12"><circle cx="82" cy="112" r="18"/><circle cx="178" cy="97" r="18"/><circle cx="42" cy="77" r="13"/></g><path d="M37 180v-38m3 25 9-15m-5 5-10-12m169 35v-33m-1 17-11-9" stroke="#a5b282" stroke-width="3" fill="none"/></svg>';
    if (kind === 'pairs') return `<svg viewBox="0 0 300 180" aria-hidden="true"><rect width="300" height="180" rx="20" fill="#e9e6d4"/><g transform="translate(40 19) rotate(-7 50 70)"><rect width="76" height="124" rx="11" fill="#93ad7a"/><rect x="7" y="7" width="62" height="110" rx="7" fill="none" stroke="#c4d5a9" stroke-width="1.5"/><g transform="translate(25 46)" color="#e9e7c6">${icon('leaf', 'width="30" height="38"')}</g></g><g transform="translate(110 26) rotate(5 40 60)"><rect width="76" height="124" rx="11" fill="#fffbeb"/><g transform="translate(19 39)">${icon('carrot', 'width="42" height="48"')}</g></g><g transform="translate(191 27) rotate(13 40 60)"><rect width="76" height="124" rx="11" fill="#fffbeb"/><g transform="translate(19 39)">${icon('carrot', 'width="42" height="48"')}</g></g></svg>`;
    return '<svg viewBox="0 0 300 180" aria-hidden="true"><rect width="300" height="180" rx="20" fill="#c9ded0"/><path d="M0 54q60-22 104 5t94-5 102 8v118H0" fill="#8dbcb6"/><path d="M0 96q84 18 150-3t150 8M0 144q70-18 144 1t156-8" stroke="#b3d4c6" fill="none" stroke-width="3"/><path d="M20 8h80v90H20" fill="#c7af7e"/><path d="M26 13v82m14-82v82m15-82v82m15-82v82m15-82v82" stroke="#e3cb94" stroke-width="6"/><path d="M65 68q25-83 78-22l45 80" fill="none" stroke="#7e8c65" stroke-width="4" stroke-linecap="round"/><path d="M143 46q48 46 45 80" stroke="#f1ebcb" fill="none" stroke-width="1.4"/><ellipse cx="187" cy="132" rx="17" ry="6" fill="none" stroke="#c6dcd0" stroke-width="1.5"/><path d="M181 125h12v12h-12Z" fill="#d89872"/><path d="M181 125h12v6h-12Z" fill="#fbebc4"/><path d="m264 158 3-33m-2 20 11-15m-12 10-8-11" stroke="#7b9d74" stroke-width="4" stroke-linecap="round"/></svg>';
  }
  function world() {
    let html = '<defs><radialGradient id="map-glow"><stop stop-color="#f8faed"/><stop offset="1" stop-color="#edf3e5" stop-opacity="0"/></radialGradient><linearGradient id="cliff-left" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b5a97d"/><stop offset="1" stop-color="#bbaf80"/></linearGradient><linearGradient id="cliff-right" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c6b88a"/><stop offset="1" stop-color="#d1c49a"/></linearGradient></defs>';
    html += '<ellipse cx="600" cy="410" rx="520" ry="340" fill="url(#map-glow)"/><g class="cloud"><path d="M125 232c-24-4-16-29 6-24-4-22 32-29 38-7 23-11 41 10 27 23 20 4 16 17-4 17h-71Z" fill="#fffdf0"/><path d="M942 199c-16-7-2-27 12-22 5-28 39-19 37 2 21-5 39 20 19 27h-70Z" fill="#fffdf2"/></g>';
    html += '<ellipse cx="605" cy="448" rx="360" ry="169" fill="#91a776" opacity=".10"/><ellipse cx="605" cy="450" rx="350" ry="155" fill="#90a574" opacity=".07"/>';
    html += '<path d="M168 355 600 571 600 598 168 382Z" fill="url(#cliff-left)"/><path d="M600 571 1032 355 1032 382 600 598Z" fill="url(#cliff-right)"/>';
    html += '<path d="m205 384 18 9m54 20 14 7m107 43 17 8m78 31 11 5m159 51 13-6m68-41 16-8m79-31 10-5m57-24 13-6m62-38 16-8" stroke="#aa9d72" stroke-width="2" opacity=".4" stroke-linecap="round"/>';
    const tiles = []; for (let r = 0; r < E.SIZE; r++) for (let c = 0; c < E.SIZE; c++) tiles.push({ r, c });
    tiles.sort((a, b) => (a.r + a.c) - (b.r + b.c) || a.r - b.r);
    html += '<g id="map-tiles">' + tiles.map(t => tile(t.r, t.c)).join('') + '</g>';
    html += '<g id="villager-layer" pointer-events="none">' + villagers(4) + '</g>';
    html += '<g transform="translate(735 212)"><g class="butterfly"><path d="M0 0c-12-14-14 4-2 4C10 18 15 1 0 0" fill="#d1b282"/><path d="M-1 1 2 4" stroke="#998967" stroke-width="1"/></g></g>';
    html += '<g transform="translate(252 336)"><path d="M0 4v-22" stroke="#a78f65" stroke-width="2"/><path d="m-11-20 20 5 5 6-25-6Z" fill="#d9c79b"/><path d="m-6-17 9 3" stroke="#ab9a78" stroke-width="1"/></g>';
    return html;
  }
  root.WillowArt = { icon, esc, pos, thumbnail, portrait, building, sprite, world, villagers, gameScene };
})(globalThis);
