import * as THREE from 'three';
const view = new URLSearchParams(location.search).get('view') || '1';
const W = 1600, H = 900;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0a0a);
scene.fog = new THREE.Fog(0x120e08, 9, 22);

const GREEN = 0x10241c, CREAM = 0xf2ecdd, GOLD = 0xc9a961, DGOLD = 0x8a7a45;
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .72, metalness: 0, ...o });
function box(w, h, d, m, x, y, z, ry = 0, shadow = true) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry;
  o.castShadow = shadow; o.receiveShadow = true; scene.add(o); return o;
}
function cyl(rt, rb, h, m, x, y, z, seg = 24) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z);
  o.castShadow = true; o.receiveShadow = true; scene.add(o); return o;
}
function sph(r, m, x, y, z) { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), m); o.position.set(x, y, z); o.castShadow = true; scene.add(o); return o; }
function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function plane(w, h, map, x, y, z, ry = 0, emissive = 0) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: .6, emissive: emissive ? 0xffffff : 0x000000, emissiveMap: emissive ? map : null, emissiveIntensity: emissive });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; scene.add(o); return o;
}
const img = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = './altta-marca.png'; });
function mark(g, cx, cy, w, color) {
  const h = w * img.height / img.width; const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const k = c.getContext('2d'); k.drawImage(img, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = color; k.fillRect(0, 0, c.width, c.height);
  g.drawImage(c, cx - w / 2, cy - h / 2, w, h);
}
function tinted(color) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const k = c.getContext('2d');
  k.drawImage(img, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = color; k.fillRect(0, 0, c.width, c.height); return c;
}
function spaced(g, text, x, y, size, color, sp = 0.3, font = 'DejaVu Serif') {
  g.fillStyle = color; g.textBaseline = 'middle';
  const measure = (s) => { g.font = `${s}px "${font}"`; const ws = [...text].map(c => g.measureText(c).width + s * sp); return [ws, ws.reduce((a, b) => a + b, 0) - s * sp]; };
  let [widths, total] = measure(size); const maxW = g.canvas.width * 0.84;
  if (total > maxW) { size = size * maxW / total; [widths, total] = measure(size); }
  const chars = [...text]; let cx = x - total / 2;
  chars.forEach((c, i) => { g.textAlign = 'left'; g.fillText(c, cx, y); cx += widths[i]; });
}
function brandPanel(w, h, opts = {}) {
  return tex(w, h, (g) => {
    g.fillStyle = '#10241c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c9a961'; g.lineWidth = 4; g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = 'rgba(201,169,97,.5)'; g.lineWidth = 1.5; g.strokeRect(24, 24, w - 48, h - 48);
    const lw = Math.min(w, h) * (opts.logo || .38);
    mark(g, w / 2, h * (opts.ly || .38), lw, '#c9a961');
    if (opts.title) spaced(g, opts.title, w / 2, h * (opts.ty || .66), (opts.ts || h * .075), '#f2ecdd', .32);
    if (opts.sub) spaced(g, opts.sub, w / 2, h * (opts.sy || .76), (opts.ss || h * .035), '#c9a961', .3, 'DejaVu Sans');
  });
}

// ---------- sala ----------
const HW = 4.5, HL = 5.5, HH = 3.2;
// piso de madeira
const floorTex = tex(1024, 1024, (g, w, h) => {
  const cols = 14; const pw = w / cols;
  for (let i = 0; i < cols; i++) {
    const base = 100 + Math.random() * 20; g.fillStyle = `rgb(${base + 10},${base - 14},${base - 40})`; g.fillRect(i * pw, 0, pw - 2, h);
    for (let j = 0; j < 40; j++) { g.fillStyle = `rgba(60,35,15,${Math.random() * .08})`; g.fillRect(i * pw + Math.random() * pw, Math.random() * h, 1.5, 30 + Math.random() * 90); }
    let y = Math.random() * 200; while (y < h) { g.fillStyle = 'rgba(40,22,8,.35)'; g.fillRect(i * pw, y, pw - 2, 2); y += 220 + Math.random() * 260; }
  }
});
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(2.2, 3.2);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HL * 2), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .42, metalness: .08 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const wallM = M(0xa9a59d, { roughness: .95 });
box(0.1, HH, HL * 2, wallM, -HW, HH / 2, 0);            // esquerda
box(0.1, HH, HL * 2, wallM, HW, HH / 2, 0);             // direita
box(HW * 2, HH, 0.1, wallM, 0, HH / 2, -HL);             // fundo
box(HW * 2, HH, 0.1, wallM, 0, HH / 2, HL);              // frente
const ceil = box(HW * 2, 0.1, HL * 2, new THREE.MeshBasicMaterial({ color: 0x0d0d0d }), 0, HH, 0); ceil.name = 'ceil';
box(0.12, 0.14, HL * 2, M(0x1a1a1a), -HW + .06, .07, 0); box(0.12, 0.14, HL * 2, M(0x1a1a1a), HW - .06, .07, 0);
// LEDs diagonais (quente)
const led = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffc77a, emissiveIntensity: 3.2 }); const ledObjs = [];
[[-1.2, 0, -1.0, 4.0], [0.9, 0, -0.6, 3.3], [2.4, 0, -1.1, 3.6], [3.5, 0, .2, 2.6], [-2.8, 0, 1.4, 3.0]].forEach(([x, , z, L]) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, L), led); m.position.set(x, HH - .06, z); m.rotation.y = (x < 0 ? .35 : -.28); scene.add(m); ledObjs.push(m);
});
const ledBack = new THREE.Mesh(new THREE.BoxGeometry(HW * 2 - .4, .04, .04), led); ledBack.position.set(0, HH - .08, -HL + .08); scene.add(ledBack); ledObjs.push(ledBack);

// ---------- tapete ----------
const carpetTex = tex(512, 1024, (g, w, h) => {
  g.fillStyle = '#10241c'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#c9a961'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
  g.strokeStyle = 'rgba(201,169,97,.55)'; g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68);
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .03})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
});
const carpet = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 10.2), new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 1 }));
carpet.rotation.x = -Math.PI / 2; carpet.position.set(1.75, .012, -.1); carpet.receiveShadow = true; scene.add(carpet);

// ---------- portal do auditório (fundo) ----------
const wood = M(0xb07a3c, { roughness: .55 });
box(1.55, 2.4, .08, wood, .98, 1.2, -HL + .06); box(1.55, 2.4, .08, wood, 2.52, 1.2, -HL + .06);
box(.05, 2.4, .1, M(0x6b4a22), 1.75, 1.2, -HL + .07);
[[.4, 1.2], [3.1, 1.2]].forEach(([x]) => box(.1, 2.5, .12, M(0x6b4a22), x - .02, 1.25, -HL + .07));
const portalLed = new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc15c, emissiveIntensity: 3 });
box(3.3, .05, .06, portalLed, 1.75, 2.5, -HL + .13, 0, false); box(.05, 2.5, .06, portalLed, .15, 1.25, -HL + .13, 0, false); box(.05, 2.5, .06, portalLed, 3.35, 1.25, -HL + .13, 0, false);
plane(3.3, .5, tex(1320, 200, (g, w, h) => {
  g.fillStyle = '#10241c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a961'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
  mark(g, 160, h / 2, 130, '#c9a961'); spaced(g, 'ALTTA SUMMIT', w / 2 + 70, h * .42, 68, '#f2ecdd', .32); spaced(g, 'AUDITÓRIO', w / 2 + 70, h * .76, 26, '#c9a961', .4, 'DejaVu Sans');
}), 1.75, 2.85, -HL + .07, 0, .5);
box(.04, .18, .04, M(GOLD, { metalness: .8, roughness: .3 }), 1.65, 1.1, -HL + .15); box(.04, .18, .04, M(GOLD, { metalness: .8, roughness: .3 }), 1.85, 1.1, -HL + .15);

// ---------- espelho dourado (parede esquerda) ----------
const goldM = M(GOLD, { metalness: .85, roughness: .32 });
const mz = -3.55, mw = 2.5, mh = 2.8, mx = -HW + .06;
const glassTex = tex(512, 640, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#bdb7a6'); gr.addColorStop(.55, '#8f8979'); gr.addColorStop(1, '#4e493e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(w * .1, 0); g.lineTo(w * .35, 0); g.lineTo(w * .1, h); g.lineTo(-w * .15, h); g.fill();
  g.fillStyle = 'rgba(16,36,28,.25)'; g.fillRect(w * .62, h * .46, w * .1, h * .5); g.fillStyle = 'rgba(16,36,28,.3)'; g.fillRect(w * .2, h * .6, w * .22, h * .36);
});
const glass = new THREE.Mesh(new THREE.PlaneGeometry(mw - .22, mh - .22), new THREE.MeshStandardMaterial({ map: glassTex, roughness: .08, metalness: .2, emissive: 0x222018, emissiveMap: glassTex, emissiveIntensity: .5 }));
glass.position.set(mx + .01, mh / 2 + .1, mz); glass.rotation.y = Math.PI / 2; scene.add(glass);
box(.1, .12, mw, goldM, mx, .1 + .06, mz); box(.1, .12, mw, goldM, mx, mh + .04, mz); box(.1, mh, .12, goldM, mx, mh / 2 + .1, mz - mw / 2 + .06); box(.1, mh, .12, goldM, mx, mh / 2 + .1, mz + mw / 2 - .06);
box(.08, .2, 1.0, goldM, mx, mh + .22, mz); box(.08, .14, .55, goldM, mx, mh + .38, mz); sph(.11, goldM, mx, mh + .52, mz);
const mirLed = new THREE.Mesh(new THREE.BoxGeometry(.04, .03, mw - .3), led); mirLed.position.set(mx + .08, mh + .02, mz); scene.add(mirLed);
// placa pequena do evento ao lado do espelho (cavalete)
box(.04, .9, .04, M(0x222222), -HW + 1.05, .45, -2.55); box(.5, .7, .03, M(GREEN), -HW + 1.05, 1.05, -2.57);
plane(.46, .66, brandPanel(300, 430, { logo: .42, ly: .3, title: 'FOTO DE CHEGADA', ts: 24, ty: .6, sub: '22.03.2027', sy: .72, ss: 20 }), -HW + 1.05, 1.05, -2.55 + .02, 0, 0);

// ---------- balcão de credenciamento ----------
const white = M(0xf4f1ea, { roughness: .45 });
box(2.6, 1.05, .6, white, -1.7, .525, -2.2); box(.6, 1.05, 1.3, white, -2.7, .525, -1.55);
box(2.7, .05, .7, M(CREAM), -1.7, 1.07, -2.2); box(.7, .05, 1.4, M(CREAM), -2.7, 1.07, -1.55);
plane(2.4, .9, tex(1200, 450, (g, w, h) => {
  g.fillStyle = '#10241c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a961'; g.lineWidth = 5; g.strokeRect(12, 12, w - 24, h - 24);
  mark(g, 190, h / 2, 190, '#c9a961'); spaced(g, 'CREDENCIAMENTO', w / 2 + 110, h * .42, 60, '#f2ecdd', .26); spaced(g, 'ALTTA SUMMIT · 22.03.2027', w / 2 + 90, h * .72, 28, '#c9a961', .32, 'DejaVu Sans');
}), -1.7, .56, -2.2 + .31, 0, .15);
// itens sobre o balcão
box(.34, .02, .24, M(0x1c1c1c), -2.2, 1.11, -2.25); box(.34, .22, .02, M(0x1c1c1c), -2.2, 1.22, -2.37).rotation.x = -.25;
box(.34, .02, .24, M(0x1c1c1c), -1.3, 1.11, -2.25); box(.34, .22, .02, M(0x1c1c1c), -1.3, 1.22, -2.37).rotation.x = -.25;
for (let i = 0; i < 6; i++) box(.28, .05, .2, M(GREEN), -1.75, 1.12 + i * .052, -2.05);    // pilha de kits
[GOLD, 0xbfc2c7, 0xa8744a, GREEN].forEach((c, i) => cyl(.05, .05, .04, M(c, { metalness: .4, roughness: .4 }), -0.95 + i * .13, 1.11, -2.05));

// ---------- parceiros (parede esquerda, frente) ----------
const cloth = M(CREAM, { roughness: .9 });
[[3.8, 'RENOVA', 2.0, true], [2.25, 'ADVOCACIA', 1.4], [.95, 'CONTABILIDADE', 1.4], [-.4, 'SEGUROS', 1.4]].forEach(([z, name, wd, big]) => {
  box(.6, .86, wd, cloth, -HW + 1.0, .43, z); box(.62, .03, wd + .02, M(GOLD, { metalness: .6, roughness: .4 }), -HW + 1.0, .88, z);
  const bh = big ? 2.3 : 2.0, bw = big ? 1.1 : .9;
  plane(bw, bh, brandPanel(380, 830, { logo: .5, ly: .16, title: name, ts: name.length > 9 ? 36 : 52, ty: .34, sub: 'PARCEIRO', sy: .41, ss: 22 }), -HW + .52, bh / 2 + .05, z - (big ? .0 : 0), Math.PI / 2, 0);
  box(.04, .05, bw + .06, M(0x222222), -HW + .5, .03, z);
  cyl(.05, .05, .24, M(0xdfe9e8, { transparent: true, opacity: .6, roughness: .1 }), -HW + 1.0, 1.0, z + wd / 2 - .25); box(.22, .02, .16, M(GREEN), -HW + 1.0, .905, z - wd / 2 + .3);
});

// ---------- parede da marca (direita) ----------
const goalTex = tex(1100, 1000, (g, w, h) => {
  g.fillStyle = '#08130f'; g.fillRect(0, 0, w, h);
  const gr = g.createRadialGradient(w / 2, h * .6, 10, w / 2, h * .6, w * .62); gr.addColorStop(0, 'rgba(201,169,97,.30)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 320; i++) { g.fillStyle = `rgba(201,169,97,${Math.random() * .18})`; g.beginPath(); g.arc(Math.random() * w, h * (.5 + Math.random() * .5), 1 + Math.random() * 4, 0, 7); g.fill(); }
  spaced(g, 'BEM-VINDO(A) AO CUME', w / 2, h * .085, 50, '#f2ecdd', .3);
  const mw = w * .74, mh = mw * img.height / img.width, cx = w / 2, cy = h * .5;
  g.save(); g.shadowColor = 'rgba(255,205,120,1)'; g.shadowBlur = 34; const gold = tinted('#ffd98a'); const s1 = 1.05;
  g.drawImage(gold, cx - mw * s1 / 2, cy - mh * s1 / 2, mw * s1, mh * s1); g.restore();
  g.drawImage(tinted('#0a1a14'), cx - mw / 2, cy - mh / 2, mw, mh);
  // cartões em forma de pico colados dentro da marca
  const ac = tinted('#000'); const ad = ac.getContext('2d').getImageData(0, 0, ac.width, ac.height).data;
  let placed = 0, tries = 0;
  while (placed < 54 && tries < 4000) {
    tries++; const u = Math.random(), v = Math.random(); const ix = Math.floor(u * ac.width), iy = Math.floor(v * ac.height);
    if (ad[(iy * ac.width + ix) * 4 + 3] < 200) continue;
    const x = cx - mw / 2 + u * mw, y = cy - mh / 2 + v * mh, s = 15 + Math.random() * 11, rot = (Math.random() - .5) * 1.0;
    g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = Math.random() < .25 ? '#e9d7a4' : '#f2ecdd'; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 1.05, s * .75); g.lineTo(-s * 1.05, s * .75); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(16,36,28,.55)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-s * .45, s * .35); g.lineTo(s * .45, s * .35); g.moveTo(-s * .3, s * .05); g.lineTo(s * .3, s * .05); g.stroke(); g.restore(); placed++;
  }
  g.fillStyle = '#c9a961'; g.textAlign = 'center'; spaced(g, 'ESCREVA SEU PRÓXIMO CUME', w / 2, h * .86, 28, '#c9a961', .3, 'DejaVu Sans');
  g.font = 'italic 64px "DejaVu Serif"'; g.fillStyle = '#f2ecdd'; g.textAlign = 'center'; g.fillText('Em 2027 eu...', w / 2, h * .93);
});
plane(2.7, 2.45, goalTex, HW - .09, 1.55, -1.3, -Math.PI / 2, .5);
// barras de LED no piso, como nos cenários do benchmark
const floorLed = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffd9a0, emissiveIntensity: 3 });
box(.05, .03, 2.5, floorLed, HW - .14, .04, -1.3, 0, false); box(3.4, .03, .05, floorLed, 1.75, .04, -HL + .16, 0, false);
const wl = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, 2.7), led); wl.position.set(HW - .12, 2.85, -1.3); wl.visible = false; scene.add(wl);
// tela de boas-vindas (totem)
box(.08, 1.7, 1.0, M(0x111111), -.2, .9, 4.2, Math.PI / 2 * 0 + Math.PI / 2 * 0); 
plane(.92, 1.55, tex(460, 780, (g, w, h) => {
  g.fillStyle = '#10241c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a961'; g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20);
  mark(g, w / 2, h * .22, 150, '#c9a961'); spaced(g, 'BEM-VINDA(O)', w / 2, h * .46, 42, '#f2ecdd', .3); spaced(g, 'DRA. NOME SOBRENOME', w / 2, h * .58, 26, '#c9a961', .22, 'DejaVu Sans');
  spaced(g, 'ALTTA SUMMIT', w / 2, h * .78, 24, '#f2ecdd', .3); spaced(g, '22.03.2027', w / 2, h * .85, 20, '#c9a961', .3, 'DejaVu Sans');
}), -.2, 1, 4.2 + .05, 0, .9);

// ---------- bar do welcome drink (direita, fundo) ----------
box(.7, 1.1, 2.4, white, HW - 1.0, .55, -3.9); box(.78, .05, 2.5, M(CREAM), HW - 1.0, 1.12, -3.9);
plane(2.2, .9, brandPanel(900, 360, { logo: .22, ly: .5, title: '', sub: '' }), HW - 1.0 - .36, .55, -3.9, -Math.PI / 2, .1);
box(.3, 1.5, 2.6, M(0x151515), HW - .3, .85, -3.9); box(.04, .03, 2.4, new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffc15c, emissiveIntensity: 3 }), HW - .45, 1.2, -3.9, 0, false);
box(.32, .04, 2.4, M(GOLD, { metalness: .6, roughness: .35 }), HW - .45, 1.0, -3.9); box(.3, .04, 2.4, M(GOLD, { metalness: .6, roughness: .35 }), HW - .45, 1.45, -3.9);
for (let i = 0; i < 9; i++) { const c = [0x5b7f5c, 0xc9a961, 0x9a5b3a, 0xdde3dc][i % 4]; cyl(.04, .05, .28, M(c, { roughness: .2, metalness: .1 }), HW - .45, 1.16, -4.95 + i * .27 + 0); cyl(.04, .05, .28, M(c, { roughness: .2 }), HW - .45, 1.6, -4.95 + i * .27); }
for (let i = 0; i < 8; i++) cyl(.035, .03, .13, M(0xdfe9e8, { roughness: .1, transparent: true, opacity: .6 }), HW - 1.05, 1.2, -4.8 + i * .26);

// ---------- cabines de fechamento (direita, frente) ----------
const leather = M(0x1f1f1f, { roughness: .45 });
function armchair(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const b = new THREE.Mesh(new THREE.BoxGeometry(.8, .38, .78), leather); b.position.y = .26; b.castShadow = true; g.add(b);
  const back = new THREE.Mesh(new THREE.BoxGeometry(.8, .55, .18), leather); back.position.set(0, .6, -.3); back.castShadow = true; g.add(back);
  [-.36, .36].forEach(s => { const a = new THREE.Mesh(new THREE.BoxGeometry(.14, .3, .7), leather); a.position.set(s, .5, .02); a.castShadow = true; g.add(a); });
  scene.add(g);
}
function cabine(z, withTable = true) {
  armchair(3.0, z - .75, Math.PI * .5 * 0); armchair(3.0, z + .75, Math.PI);
  cyl(.28, .28, .5, M(0x6b4a22, { roughness: .4 }), 3.0, .25, z); cyl(.3, .3, .03, M(GOLD, { metalness: .7, roughness: .3 }), 3.0, .51, z);
  // biombo de 3 painéis
  [[-.9, .35], [0, -.35], [.9, .35]].forEach(([dz, ang], i) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(.04, 1.9, .86), M(GREEN)); p.position.set(4.15, .95, z + dz); p.rotation.y = ang * .0 + (i === 1 ? .22 : -.22); p.castShadow = true; scene.add(p);
    plane(.8, 1.7, brandPanel(320, 720, { logo: .5, ly: .5 }), 4.12, .95, z + dz, -Math.PI / 2 + (i === 1 ? .22 : -.22), 0);
  });
  sph(.1, M(CREAM), 3.0, .62, z);
}
cabine(3.6); cabine(1.7);
// vasos de flores
function flowers(x, z, s = 1) {
  cyl(.16 * s, .12 * s, .7 * s, M(0xf2ecdd, { roughness: .3 }), x, .35 * s, z);
  const cols = [0xf6f1e4, 0xe9e2cf, 0x2f5a3e, 0x3e7a52, 0xf2ecdd]; 
  for (let i = 0; i < 26; i++) { const a = Math.random() * Math.PI * 2, r = Math.random() * .38 * s; sph((.07 + Math.random() * .06) * s, M(cols[i % cols.length], { roughness: .8 }), x + Math.cos(a) * r, (.9 + Math.random() * .6) * s, z + Math.sin(a) * r); }
}
flowers(.45, -4.75, 1.1); flowers(3.05, -4.75, 1.1); flowers(-.55, -1.15, .3); flowers(-3.0, 4.7, .9); flowers(-2.0, 4.95, .7);
// poltronas do lounge Ouro (esquerda, fundo)
function throne(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const velvet = M(0x14382a, { roughness: .9 }), goldF = M(GOLD, { metalness: .85, roughness: .28 });
  const add = (geo, m, px, py, pz) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = true; g.add(o); return o; };
  [[-.36, -.32], [.36, -.32], [-.36, .32], [.36, .32]].forEach(([px, pz]) => add(new THREE.BoxGeometry(.1, .3, .1), goldF, px, .15, pz));
  add(new THREE.BoxGeometry(.9, .1, .82), goldF, 0, .33, 0); add(new THREE.BoxGeometry(.8, .22, .72), velvet, 0, .47, .02);
  [-.46, .46].forEach(px => { add(new THREE.BoxGeometry(.12, .1, .78), goldF, px, .62, 0); add(new THREE.BoxGeometry(.1, .3, .7), velvet, px * .94, .5, .02); });
  add(new THREE.BoxGeometry(1.0, 1.55, .12), goldF, 0, 1.08, -.36); add(new THREE.BoxGeometry(.8, 1.3, .12), velvet, 0, 1.0, -.31);
  add(new THREE.CylinderGeometry(.52, .52, .12, 28, 1, false, 0, Math.PI), goldF, 0, 1.85, -.36).rotation.x = Math.PI / 2;
  const arch = add(new THREE.CylinderGeometry(.42, .42, .1, 28, 1, false, 0, Math.PI), velvet, 0, 1.65, -.31); arch.rotation.x = Math.PI / 2;
  add(new THREE.SphereGeometry(.09, 16, 12), goldF, 0, 2.02, -.36);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) add(new THREE.SphereGeometry(.018, 8, 6), M(0xf2ecdd, { metalness: .2, roughness: .2 }), -.22 + c * .22, .78 + r * .24, -.24);
  scene.add(g);
}
throne(-3.55, -3.55, Math.PI / 2);
function plant(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.24 * s, .19 * s, .55 * s, 24), M(0x141414, { roughness: .3, metalness: .2 })); pot.position.y = .275 * s; pot.castShadow = true; g.add(pot);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.245 * s, .012 * s, 8, 28), M(GOLD, { metalness: .8, roughness: .3 })); ring.rotation.x = Math.PI / 2; ring.position.y = .5 * s; g.add(ring);
  const lm = M(0x2c6a3a, { roughness: .4 });
  for (let i = 0; i < 15; i++) {
    const L = (1.0 + Math.random() * .9) * s, az = (i / 12) * Math.PI * 2 + Math.random() * .4, tilt = .25 + Math.random() * .5;
    const piv = new THREE.Group(); piv.position.y = .5 * s; piv.rotation.y = az; piv.rotation.z = tilt; 
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), lm); leaf.scale.set(.035 * s, L / 2, .12 * s); leaf.position.y = L / 2; leaf.castShadow = true; piv.add(leaf); g.add(piv);
  }
  scene.add(g);
}
plant(-3.7, -2.0, 1.15); plant(-3.7, -5.05, 1.15); plant(3.95, .55, 1.1); plant(3.95, -2.5, 1.1); plant(-2.6, 5.0, 1.0);
// ---------- pessoas ----------
function person(x, z, color, ry = 0, skin = 0xd9a47c, h = 1.0, hair = 0x2a1a10) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(h);
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(.12, .1, .82, 14), M(0x1a1a1d)); legs.position.y = .41; legs.castShadow = true; g.add(legs);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.2, .34, 6, 14), M(color, { roughness: .8 })); torso.position.y = 1.2; torso.scale.set(1, 1, .72); torso.castShadow = true; g.add(torso);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .09, 10), M(skin)); neck.position.y = 1.56; g.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.11, 18, 14), M(skin)); head.position.y = 1.68; head.castShadow = true; g.add(head);
  const hr = new THREE.Mesh(new THREE.SphereGeometry(.118, 18, 14, 0, Math.PI * 2, 0, Math.PI * .55), M(hair)); hr.position.y = 1.69; hr.rotation.x = -.25; g.add(hr);
  scene.add(g);
}
person(-1.7, -2.75, 0x10241c, 0, 0xe0b08c, 1.0, 0x3a2615); person(-.9, -2.8, 0x10241c, 0, 0xc98c64, 1.05, 0x111111);
person(-3.2, .6, 0x2b2b30, -Math.PI / 2, 0xe0b08c, 1.0, 0x222222); person(-2.7, .2, 0xe7dfcf, -Math.PI / 2, 0xd49a72, .95, 0x4a2c16);
person(-3.4, 3.2, 0x2f2f33, Math.PI / 2, 0xd9a47c, 1.0, 0x1b1b1b); person(-2.9, 3.4, 0xe7dfcf, -Math.PI / 2, 0xc98c64, .98, 0x2a1a10);
person(3.0, -4.4, 0x1b1b1f, Math.PI / 2, 0xe0b08c, 1.0, 0x111111); person(3.15, -3.6, 0x6a8f7a, Math.PI / 2, 0xd9a47c, .95, 0x3a2615);
person(HW - 1.55, -3.9, 0x10241c, -Math.PI / 2, 0xd49a72, 1.0, 0x111111);
person(-3.4, -1.3, 0x1b1b1f, -Math.PI / 2, 0xe0b08c, 1.0, 0x2a1a10);
person(3.3, 1.9, 0xe7dfcf, Math.PI, 0xc98c64, 1.0, 0x111111);

// ---------- luzes ----------
scene.add(new THREE.AmbientLight(0xfff0dc, .38));
scene.add(new THREE.HemisphereLight(0xfff2de, 0x4a3a28, .45));
const pts = [[0, 2.9, 3], [2, 2.9, 3.3], [0, 2.9, 0], [2.4, 2.9, -.4], [-1.5, 2.9, -2.3], [3.0, 2.9, -3.2], [-3, 2.9, 2], [3.2, 2.9, 2]];
pts.forEach(([x, y, z], i) => { const l = new THREE.PointLight(0xffd7a0, 13, 9, 2); l.position.set(x, y, z);  scene.add(l); });
function spot(x, y, z, tx, ty, tz, i = 40, ang = .55) { const s = new THREE.SpotLight(0xffe2b0, i, 10, ang, .6, 1.6); s.position.set(x, y, z); s.target.position.set(tx, ty, tz); scene.add(s, s.target); }
spot(1.5, 3.0, -2.5, 3.9, 1.5, -.9, 40, .5); spot(-1.2, 3.0, -1.3, -1.7, .9, -2.2, 38, .5); spot(-1.6, 3.0, -2.2, -4.3, 1.5, -3.55, 45, .55); spot(1.75, 3.0, -2.8, 1.75, 1.6, -5.4, 30, .6);
spot(-1.5, 3.0, 3, -4.2, 1.2, 2.2, 38, .6); spot(-1.6, 3.0, -3.55, -3.55, .9, -3.55, 60, .45);

// sombras suaves no chão
const blobTex = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
function blob(x, z, sx, sz) { const o = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(x, .02, z); scene.add(o); }
[[-1.7, -2.75], [-.9, -2.8], [-3.2, .6], [-2.7, .2], [-3.4, 3.2], [-2.9, 3.4], [3.0, -4.4], [3.15, -3.6], [HW - 1.55, -3.9], [-3.4, -1.3], [3.3, 1.9]].forEach(([x, z]) => blob(x, z, .9, .9));
blob(-1.7, -2.0, 3.6, 1.9); blob(3.0, 3.6, 2.0, 2.2); blob(3.0, 1.7, 2.0, 2.2); blob(-3.55, -3.55, 1.4, 1.4); blob(HW - 1.0, -3.9, 1.3, 3.0);
[3.8, 2.25, .95, -.4].forEach((z, i) => blob(-HW + 1.0, z, 1.1, i === 0 ? 2.4 : 1.8));
// ---------- câmera ----------
const cams = {
  '1': { p: [1.9, 1.62, 5.0], t: [1.3, 1.35, -5.0], fov: 66 },
  '2': { p: [2.6, 1.65, 2.2], t: [-3.4, 1.15, -2.9], fov: 62 },
  '3': { p: [-.5, 1.6, -4.3], t: [4.0, 1.3, 1.3], fov: 62 },
  '4': { p: [-.4, 1.65, 4.4], t: [-4.4, 1.2, .6], fov: 62 },
  '5': { p: [-.4, 1.5, -5.0], t: [-4.3, 1.25, -3.1], fov: 60 },
  'top': { p: [0, 15.5, .05], t: [0, 0, 0], fov: 42 },
};
const c = cams[view]; const cam = new THREE.PerspectiveCamera(c.fov, W / H, .05, 60); cam.position.set(...c.p); cam.lookAt(...c.t);
if (view === 'top') { ceil.visible = false; ledObjs.forEach(o => o.visible = false); scene.fog = null; }
renderer.render(scene, cam); window.__done = true;
