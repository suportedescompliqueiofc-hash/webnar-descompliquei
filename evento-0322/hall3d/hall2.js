import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

const view = new URLSearchParams(location.search).get('view') || '1';
const noAltta = new URLSearchParams(location.search).get('base') === '1';   // versão só com o espaço, sem decoração
const W = 1600, H = view === '1' ? 1200 : 900;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .82;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
RectAreaLightUniformsLib.init();
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0c0c0c);
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;

const GREEN = 0x10241c, CREAM = 0xf2ecdd, GOLD = 0xc9a961;
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, metalness: 0, envMapIntensity: .35, ...o });
const P = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .5, metalness: 0, envMapIntensity: .5, ...o });
function add(mesh, x, y, z, ry = 0, cast = true) { mesh.position.set(x, y, z); mesh.rotation.y = ry; mesh.castShadow = cast; mesh.receiveShadow = true; scene.add(mesh); return mesh; }
const box = (w, h, d, m, x, y, z, ry = 0, cast = true) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z, ry, cast);
const rbox = (w, h, d, r, m, x, y, z, ry = 0) => add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m), x, y, z, ry);
const cyl = (rt, rb, h, m, x, y, z, seg = 32) => add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m), x, y, z);
function tex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t;
}
const img = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = './altta-marca.png'; });
function tinted(color) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const k = c.getContext('2d'); k.drawImage(img, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = color; k.fillRect(0, 0, c.width, c.height); return c; }

// ---------- medidas (estimadas pela foto) ----------
const X0 = -3.2, X1 = 3.2, ZF = 5.4, ZA = -2.4, ZB = -3.9, XS = 0.4, HH = 3.0;

// ---------- piso: tábuas em blocos alternados, como na foto ----------
const floorTex = tex(2048, 2048, (g, w, h) => {
  const blk = 512; g.fillStyle = '#6b4a30'; g.fillRect(0, 0, w, h);
  for (let bi = 0; bi < 4; bi++) for (let bj = 0; bj < 4; bj++) {
    const vertical = (bi + bj) % 2 === 0, pw = 64;
    for (let k = 0; k < blk / pw; k++) {
      const base = 92 + Math.random() * 20; g.fillStyle = `rgb(${base + 22},${base + 4},${base - 22})`;
      if (vertical) g.fillRect(bi * blk + k * pw, bj * blk, pw - 2, blk); else g.fillRect(bi * blk, bj * blk + k * pw, blk, pw - 2);
      for (let q = 0; q < 14; q++) { g.fillStyle = `rgba(50,28,12,${Math.random() * .12})`; const a = Math.random() * blk, b = Math.random() * pw;
        if (vertical) g.fillRect(bi * blk + k * pw + b, bj * blk + a, 1.5, 20 + Math.random() * 120); else g.fillRect(bi * blk + a, bj * blk + k * pw + b, 20 + Math.random() * 120, 1.5); }
    }
  }
}, [2.0, 2.4]);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), new THREE.MeshPhysicalMaterial({ map: floorTex, roughness: .5, clearcoat: .15, clearcoatRoughness: .5, envMapIntensity: .35 }));
floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (ZF + ZB) / 2); floor.receiveShadow = true; scene.add(floor);

// ---------- paredes ----------
const wallM = M(0xc4c3c0, { roughness: .95 });
box(.1, HH, ZF - ZA, wallM, X0, HH / 2, (ZF + ZA) / 2);                 // esquerda
box(.1, HH, ZF - ZB, wallM, X1, HH / 2, (ZF + ZB) / 2);                 // direita
box(XS - X0, HH, .1, wallM, (X0 + XS) / 2, HH / 2, ZA);                 // parede A (balcão)
box(.1, HH, ZA - ZB, wallM, XS, HH / 2, (ZA + ZB) / 2);                 // degrau
box(X1 - XS, HH, .1, wallM, (X1 + XS) / 2, HH / 2, ZB);                 // parede B (portas)
box(X1 - X0, HH, .1, wallM, 0, HH / 2, ZF);                             // frente
const ceilM = new THREE.MeshBasicMaterial({ color: 0x0b0b0b });
const ceil = box(X1 - X0, .1, ZF - ZB, ceilM, 0, HH, (ZF + ZB) / 2, 0, false); ceil.name = 'ceil';
const base = M(0x3a2a1c, { roughness: .6 });
box(.03, .14, ZF - ZB, base, X1 - .06, .07, (ZF + ZB) / 2, 0, false); box(.03, .14, ZF - ZA, base, X0 + .06, .07, (ZF + ZA) / 2, 0, false);
// ar-condicionado na parede esquerda
box(.18, .2, .7, M(0xe9e9e6), X0 + .1, 2.6, 3.2, 0, false); 

// ---------- LEDs do teto (quentes) ----------
const ledM = new THREE.MeshStandardMaterial({ color: 0xfff0d2, emissive: 0xffd9a0, emissiveIntensity: 3.4 });
const ledObjs = [];
[[-.6, .4, 4.2, .35], [.9, .8, 3.4, -.3], [2.1, -.6, 3.8, -.28], [2.5, 2.4, 2.4, -.5], [-2.0, 2.6, 3.0, .4]].forEach(([x, z, L, ry]) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(.05, .03, L), ledM); m.position.set(x, HH - .06, z); m.rotation.y = ry; scene.add(m); ledObjs.push(m);
  const rl = new THREE.RectAreaLight(0xffd9a8, 9, .12, L); rl.position.set(x, HH - .08, z); rl.rotation.y = ry; rl.rotateX(-Math.PI / 2); scene.add(rl);
});
scene.add(new THREE.HemisphereLight(0xfff3e0, 0x6a5238, .36));
const key = new THREE.SpotLight(0xffe7c4, 30, 16, Math.PI / 3.2, .9, 1.4); key.position.set(0, 2.9, 5.2); key.target.position.set(0, .5, -1.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .03; scene.add(key, key.target);
const key2 = new THREE.SpotLight(0xffe7c4, 22, 14, Math.PI / 3, .9, 1.4); key2.position.set(0, 2.9, -1.8); key2.target.position.set(0, .5, 3.0); key2.castShadow = true; key2.shadow.mapSize.set(2048, 2048); key2.shadow.bias = -.0004; key2.shadow.normalBias = .03; scene.add(key2, key2.target);

// (espelho removido a pedido do Arthur)
const goldM = P(GOLD, { metalness: .9, roughness: .3, envMapIntensity: 1.1 });
const mz = 1.55;

// ---------- balcão branco em L ----------
const whiteM = P(0xf5f3ee, { roughness: .45 });
rbox(2.8, 1.05, .6, .015, whiteM, -1.2, .525, ZA + .45); rbox(.6, 1.05, 1.5, .015, whiteM, -.1, .525, ZA + 1.15);
box(2.85, .04, .66, M(0xeceae3), -1.2, 1.07, ZA + .45, 0, false); box(.66, .04, 1.56, M(0xeceae3), -.1, 1.07, ZA + 1.15, 0, false);

// ---------- portas de madeira (parede B) e janela ----------
const woodTex = tex(256, 1024, (g, w, h) => { g.fillStyle = '#b98543'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${90 + Math.random() * 40},${50 + Math.random() * 30},20,${Math.random() * .25})`; g.fillRect(Math.random() * w, 0, 1 + Math.random() * 2, h); } g.strokeStyle = 'rgba(70,40,15,.55)'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28); g.strokeRect(14, 14, w - 28, h * .46); });
const woodM = new THREE.MeshStandardMaterial({ map: woodTex, roughness: .45, envMapIntensity: .6 });
const zD = ZB + .07;
[[.95], [1.85]].forEach(([x]) => { box(.88, 2.25, .06, woodM, x, 1.125, zD); box(.02, .12, .05, M(0x111111), x + (x < 1.4 ? .36 : -.36), 1.05, zD + .06); });
const trim = M(0x7a5226, { roughness: .5 });
box(.12, 2.4, .12, trim, .44, 1.2, zD); box(.12, 2.4, .12, trim, 3.0, 1.2, zD); box(2.7, .12, .12, trim, 1.7, 2.34, zD); box(.1, 2.4, .12, trim, 2.4, 1.2, zD);
// janela de vidro entre as portas
box(.5, 1.5, .05, M(0x6b6e6d, { roughness: .4 }), 2.7, 1.35, zD); box(.38, 1.3, .03, new THREE.MeshStandardMaterial({ color: 0x2a3a37, roughness: .1, metalness: .3 }), 2.7, 1.35, zD + .03);
// porta da direita aberta, com o auditório escuro ao fundo
box(.9, 2.25, .06, woodM, 2.95, 1.125, zD - .55, -1.15); box(.9, 2.3, .02, M(0x050505), 2.85, 1.15, ZB - .3, 0, false);
box(1.2, .02, .9, M(0x0a0a0a), 2.85, .01, ZB - .55, 0, false);

// ---------- poltronas de couro preto, mesa de apoio e mesa alta ----------
const leather = P(0x161616, { roughness: .38, clearcoat: .35, clearcoatRoughness: .45, envMapIntensity: .8 });
function club(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const part = (w, h, d, px, py, pz) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, .07), leather); o.position.set(px, py, pz); o.castShadow = true; o.receiveShadow = true; g.add(o); };
  part(.92, .26, .86, 0, .27, .02); part(.92, .52, .22, 0, .6, -.34); part(.2, .42, .84, -.5, .45, .02); part(.2, .42, .84, .5, .45, .02);
  [[-.42, -.36], [.42, -.36], [-.42, .38], [.42, .38]].forEach(([px, pz]) => { const f = new THREE.Mesh(new THREE.CylinderGeometry(.025, .03, .08, 12), M(0xbfbfbf, { metalness: .9, roughness: .3 })); f.position.set(px, .04, pz); g.add(f); });
  scene.add(g);
}
club(-2.3, 3.3, Math.PI / 2 - .25); club(-2.1, 4.3, Math.PI / 2 - .1);
club(2.2, 3.4, -Math.PI / 2 + .1); club(2.05, 4.35, -Math.PI / 2 + .3);
cyl(.33, .33, .5, M(0x8a5a2b, { roughness: .4 }), 2.5, .25, 3.9, 40);
cyl(.025, .025, 1.0, M(0x111111), 2.45, .5, -2.9); cyl(.34, .34, .04, M(0x151515, { roughness: .3 }), 2.45, 1.02, -2.9, 40); cyl(.2, .2, .03, M(0x111111), 2.45, .015, -2.9);
box(.85, .7, .85, M(0x151515, { roughness: .5 }), 2.7, .35, -3.5);

if (!noAltta) {
  // ---------- tapete verde floresta ----------
  const carpetTex = tex(512, 2048, (g, w, h) => {
    g.fillStyle = '#10241c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a961'; g.lineWidth = 12; g.strokeRect(16, 16, w - 32, h - 32); g.strokeStyle = 'rgba(201,169,97,.5)'; g.lineWidth = 3; g.strokeRect(40, 40, w - 80, h - 80);
    for (let i = 0; i < 22000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .04})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  });
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(1.6, .02, ZF - ZB - .3), new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 1 }));
  carpet.position.set(1.15, .012, (ZF + ZB) / 2); carpet.receiveShadow = true; scene.add(carpet);

  // ---------- balcão vestido com a marca ----------
  const front = tex(1200, 420, (g, w, h) => {
    g.fillStyle = '#10241c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a961'; g.lineWidth = 5; g.strokeRect(12, 12, w - 24, h - 24);
    const c = tinted('#c9a961'); const lw = 140, lh = lw * img.height / img.width; g.drawImage(c, 80, h / 2 - lh / 2, lw, lh);
    g.fillStyle = '#f2ecdd'; g.textBaseline = 'middle'; g.font = '56px "DejaVu Serif"'; let x = 270; for (const ch of 'CREDENCIAMENTO') { g.fillText(ch, x, h * .42); x += g.measureText(ch).width + 14; }
    g.fillStyle = '#c9a961'; g.font = '24px "DejaVu Sans"'; x = 272; for (const ch of 'ALTTA SUMMIT · 22.03.2027') { g.fillText(ch, x, h * .72); x += g.measureText(ch).width + 8; }
  });
  const fp = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .78), new THREE.MeshStandardMaterial({ map: front, roughness: .6 })); fp.position.set(-1.55, .55, ZA + .45 + .31); fp.receiveShadow = true; scene.add(fp);
  // itens no balcão: kits e notebooks
  for (let i = 0; i < 6; i++) box(.28, .05, .2, M(GREEN, { roughness: .5 }), -2.3, 1.12 + i * .052, ZA + .35, 0, false);
  box(.34, .02, .24, M(0x1c1c1c), -1.3, 1.11, ZA + .35, 0, false); box(.34, .22, .02, M(0x1c1c1c), -1.3, 1.22, ZA + .24, 0, false).rotation.x = -.25;
  box(.34, .02, .24, M(0x1c1c1c), -.6, 1.11, ZA + .35, 0, false); box(.34, .22, .02, M(0x1c1c1c), -.6, 1.22, ZA + .24, 0, false).rotation.x = -.25;

  // ---------- plantas tropicais ----------
  const leafTex = tex(128, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#1f5a2f'); gr.addColorStop(.5, '#2f7a40'); gr.addColorStop(1, '#1f5a2f'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(190,230,170,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    g.strokeStyle = 'rgba(10,40,18,.35)'; g.lineWidth = 1.2; for (let y = 20; y < h; y += 16) { g.beginPath(); g.moveTo(w / 2, y); g.lineTo(0, y - 22); g.moveTo(w / 2, y); g.lineTo(w, y - 22); g.stroke(); }
  });
  const leafM = new THREE.MeshStandardMaterial({ map: leafTex, roughness: .42, side: THREE.DoubleSide, envMapIntensity: .6 });
  function leafGeo(L, Wd, bend) {
    const geo = new THREE.PlaneGeometry(Wd, L, 4, 14); const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) { const t = (pos.getY(i) + L / 2) / L; const x = pos.getX(i); const taper = Math.sin(Math.PI * Math.min(1, t * 1.05 + .02)) ** .6; pos.setX(i, x * (.35 + .65 * taper)); pos.setZ(i, bend * t * t + Math.abs(x) * .18 * t); }
    geo.computeVertexNormals(); return geo;
  }
  function plant(x, z, s = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(.26 * s, .2 * s, .58 * s, 32), P(0x121212, { roughness: .25, clearcoat: .5 })); pot.position.y = .29 * s; pot.castShadow = true; g.add(pot);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.265 * s, .012 * s, 8, 36), goldM); ring.rotation.x = Math.PI / 2; ring.position.y = .56 * s; g.add(ring);
    for (let i = 0; i < 16; i++) {
      const L = (1.1 + Math.random() * .9) * s, az = (i / 16) * Math.PI * 2 + Math.random() * .3, tilt = .15 + Math.random() * .45;
      const piv = new THREE.Group(); piv.position.y = .55 * s; piv.rotation.y = az; piv.rotation.x = -tilt;
      const lf = new THREE.Mesh(leafGeo(L, .32 * s, .35 * s), leafM); lf.position.y = L / 2; lf.castShadow = true; piv.add(lf); g.add(piv);
    }
    scene.add(g);
  }
  plant(-3.0, -2.0, 1.05); plant(-3.0, 2.85, .95); plant(.75, -3.45, 1.0); plant(2.85, -3.5, 1.0);

  // ---------- lojinha da Altta (parede esquerda, onde ficava o espelho) ----------
  const _n0 = scene.children.length;
  const shelfWood = M(0xd9cdb4, { roughness: .6 }), shelfDark = M(0x1c1c1c, { roughness: .5 });
  const tee = (px, py, pz, col) => box(.3, .045, .26, M(col, { roughness: .9 }), px, py, pz, 0, false);
  const book = (px, py, pz, col) => { box(.2, .025, .26, M(col, { roughness: .6 }), px, py, pz, .1, false); };
  [-1.45, -.3].forEach((zz, k) => {
    box(.03, 1.95, 1.05, shelfWood, X0 + .14, .975, zz); box(.38, 1.95, .03, shelfWood, X0 + .32, .975, zz - .51); box(.38, 1.95, .03, shelfWood, X0 + .32, .975, zz + .51);
    [.05, .55, 1.05, 1.5, 1.92].forEach(y => box(.4, .035, 1.05, shelfDark, X0 + .32, y, zz, 0, false));
    [0, 1, 2].forEach(i => { tee(X0 + .3, .08 + i * .045, zz - .25, [GREEN, CREAM, 0x1d1d1d][ (i + k) % 3 ]); tee(X0 + .3, .08 + i * .045, zz + .25, [CREAM, GREEN, 0xc9a961][(i + k) % 3]); });
    [0, 1, 2, 3].forEach(i => { book(X0 + .3, .58 + i * .027, zz - .22, GREEN); book(X0 + .3, .58 + i * .027, zz + .25, 0x2a2a2a); });
    for (let i = 0; i < 4; i++) cyl(.045, .04, .1, M(CREAM, { roughness: .35 }), X0 + .32, 1.12, zz - .38 + i * .24);
    for (let i = 0; i < 3; i++) { const cap = new THREE.Mesh(new THREE.SphereGeometry(.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(i % 2 ? GREEN : 0x1d1d1d)); cap.position.set(X0 + .32, 1.55, zz - .3 + i * .3); cap.castShadow = true; scene.add(cap); }
    for (let i = 0; i < 3; i++) box(.2, .24, .08, M([GREEN, CREAM, 0x2a2a2a][(i + k) % 3], { roughness: .9 }), X0 + .32, 1.69, zz - .28 + i * .28, 0, false);
  });
  // arara com camisetas penduradas
  box(.04, 1.5, .04, goldM, X0 + .55, .75, .62); box(.04, 1.5, .04, goldM, X0 + .55, .75, 1.52); box(.04, .04, .95, goldM, X0 + .55, 1.5, 1.07);
  [GREEN, CREAM, 0x1d1d1d].forEach((col, i) => { const zz = .78 + i * .3; box(.05, .62, .27, M(col, { roughness: .9 }), X0 + .55, 1.15, zz, 0, false); box(.052, .17, .38, M(col, { roughness: .9 }), X0 + .55, 1.4, zz, 0, false); box(.01, .06, .01, goldM, X0 + .55, 1.5, zz, 0, false); });
  cyl(.2, .22, .03, goldM, X0 + .55, .015, 1.07);
  // mesa de exposição
  rbox(.9, .8, 1.0, .01, M(CREAM, { roughness: .95 }), -2.25, .4, -.92); box(.92, .03, 1.02, goldM, -2.25, .815, -.92, 0, false);
  [0, 1, 2, 3].forEach(i => { tee(-2.25, .85 + i * .045, -1.12, [GREEN, CREAM, 0x1d1d1d, GREEN][i]); tee(-2.25, .85 + i * .045, -.72, [CREAM, 0xc9a961, GREEN, CREAM][i]); });
  // caixa com a identificação da lojinha
  const shopFront = tex(900, 330, (g, w, h) => {
    g.fillStyle = '#10241c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a961'; g.lineWidth = 5; g.strokeRect(10, 10, w - 20, h - 20);
    const c = tinted('#c9a961'); const lw = 120, lh = lw * img.height / img.width; g.drawImage(c, 55, h / 2 - lh / 2, lw, lh);
    g.fillStyle = '#f2ecdd'; g.textBaseline = 'middle'; g.font = '56px "DejaVu Serif"'; let x = 215; for (const ch of 'LOJINHA ALTTA') { g.fillText(ch, x, h * .45); x += g.measureText(ch).width + 12; }
    g.fillStyle = '#c9a961'; g.font = '24px "DejaVu Sans"'; x = 217; for (const ch of 'ALTTA SUMMIT · 22.03.2027') { g.fillText(ch, x, h * .75); x += g.measureText(ch).width + 7; }
  });
  rbox(.55, 1.0, 1.25, .015, whiteM, -1.75, .5, .55); box(.6, .04, 1.3, M(0xeceae3), -1.75, 1.02, .55, 0, false);
  const sf = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .62), new THREE.MeshStandardMaterial({ map: shopFront, roughness: .6 })); sf.position.set(-1.75 + .285, .5, .55); sf.rotation.y = Math.PI / 2; scene.add(sf);
  box(.2, .3, .02, M(0x1c1c1c), -1.75, 1.2, .3, 0, false).rotation.x = -.3; box(.12, .02, .09, M(0x2a2a2a), -1.75, 1.04, .8, 0, false);
  const lamp = new THREE.SpotLight(0xffe0b0, 26, 8, .6, .8, 1.5); lamp.position.set(-1.0, 2.8, -.2); lamp.target.position.set(X0 + .4, 1.0, -.4); scene.add(lamp, lamp.target);

  for (let i = _n0; i < scene.children.length; i++) scene.children[i].position.z += .5;

  // ---------- mesas dos parceiros (parede direita) e bar do welcome drink ----------
  const cloth = M(CREAM, { roughness: .95 });
  [[-1.9, .9], [-.9, .9], [.1, .9], [1.1, .9]].forEach(([z, w], i) => {
    rbox(.6, .86, w, .01, cloth, X1 - .75, .43, z); box(.62, .03, w + .02, goldM, X1 - .75, .88, z, 0, false);
    cyl(.05, .05, .24, new THREE.MeshStandardMaterial({ color: 0xdfe9e8, transparent: true, opacity: .55, roughness: .1 }), X1 - .75, 1.0, z - w / 2 + .25);
    box(.26, .02, .18, M(GREEN), X1 - .75, .905, z + w / 2 - .3, .3, false);
  });
  rbox(.7, 1.1, 1.2, .015, whiteM, X1 - .8, .55, 2.35); box(.78, .04, 1.28, M(CREAM), X1 - .8, 1.12, 2.35, 0, false);
  for (let i = 0; i < 5; i++) cyl(.035, .03, .14, new THREE.MeshStandardMaterial({ color: 0xdfe9e8, transparent: true, opacity: .55, roughness: .1 }), X1 - .8, 1.2, 1.95 + i * .2);
}

// ---------- câmeras ----------
const cams = {
  '1': { p: [.2, 1.38, 4.9], t: [.8, 1.05, -3.0], fov: 86 },
  '2': { p: [1.9, 1.65, -3.3], t: [-.8, 1.15, 3.4], fov: 70 },
  '3': { p: [-.1, 1.55, 2.6], t: [-3.0, 1.05, .3], fov: 72 },
  '4': { p: [-1.2, 1.6, 2.6], t: [3.0, 1.1, -.4], fov: 68 },
  'top': { p: [0, 15.5, .1], t: [0, 0, 0], fov: 42 },
};
const c = cams[view]; const cam = new THREE.PerspectiveCamera(c.fov, W / H, .05, 60); cam.position.set(...c.p); cam.lookAt(...c.t);
if (view === 'top') { ceil.visible = false; ledObjs.forEach(o => o.visible = false); }
renderer.render(scene, cam); renderer.render(scene, cam); window.__done = true;
