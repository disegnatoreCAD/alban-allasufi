import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/* =========================================================
   MODELLO 3D — VILLA N.01
   Coordinate = pixel dell'immagine delle piante (piano terra a sinistra,
   primo piano a destra). Ogni piano ha uno spostamento (dx, dy) che
   allinea il primo piano al piano terra.
========================================================= */

const S = 0.025;                  // metri per pixel (porta 90 cm ≈ 36 px)
const H = 3.2, FH = 3.4, T = 0.2; // altezza muri, altezza interpiano, spessore muri
const CX = 375, CY = 422;         // centro della pianta del piano terra
const px = x => (x - CX) * S, pz = y => (y - CY) * S;

/*  STANZE: [nome, x1, y1, x2, y2, tipo?]   tipo: 'l' soggiorno, 'h' corridoio, 's' vano scale
    APERTURE: [x, y, larghezza, tipo?]
      (nessun tipo) porta   'w' finestra   'g' portafinestra in vetro   'o' apertura libera  */
const floors = [

/* ================= PIANO TERRA ================= */
{ dx: 0, dy: 0, hole: 'ceil',
  rooms: [
    ['Cucina',          155, 112, 445, 205],
    ['Sala da pranzo',  155, 205, 445, 335],
    ['Sala colloqui',   445, 112, 594, 335],
    ['',                155, 335, 385, 503, 't'],   // rientranza a C: spazio aperto, senza muri né tetto
    ['',                385, 335, 445, 503, 'l'],
    ['Soggiorno',       155, 503, 445, 733],
    ['',                445, 335, 594, 510, 's'],
    ['Bagno 1',         445, 510, 594, 605],
    ['Magazzino',       445, 605, 594, 733]],
  doors: [
    [300, 205, 290, 'o'],            // cucina aperta sulla sala da pranzo
    [280, 335, 170, 'o'],            // sala da pranzo aperta sul salotto
    [415, 335, 60, 'o'],             // sala da pranzo aperta sull'ingresso (niente muro in mezzo)
    [445, 172, 45],                  // porta sala colloqui
    [470, 335, 40],                  // porta sala colloqui verso vano scale
    [385, 427, 140, 'g'],            // grande vetrata del salotto (300/250)
    [205, 503, 35],                  // porta salotto - soggiorno
    [415, 503, 60, 'o'],             // passaggio verso il soggiorno
    [445, 422, 180, 'o'],            // vano scale aperto sull'ingresso
    [445, 567, 40],                  // porta bagno 1
    [445, 667, 40],                  // porta magazzino
    [520, 605, 40],                  // porta bagno 1 - magazzino
    [218, 112, 55, 'w'], [513, 112, 65, 'w'],
    [155, 287, 60, 'g'], [155, 590, 60, 'g'],
    [268, 733, 60, 'w'], [490, 733, 60, 'w'],
    [594, 555, 60, 'w']],
  items(h) { const { B, chair, table, sofa, counter, sink, wc, tread, plant, lift, stairs } = h;
    /* Cucina */
    counter(190, 120, 445, 148); B(255, 123, 300, 145, .04, 0x222222, .9); sink(205, 123, 235, 145);
    counter(190, 172, 350, 204);
    plant(213, 215, 1); plant(375, 215, 1);
    /* Sala da pranzo */
    table(228, 247, 380, 298);
    for (let i = 0; i < 5; i++) { chair(240 + i * 29, 235, 'n'); chair(240 + i * 29, 310, 's'); }
    chair(212, 272, 'w'); chair(396, 272, 'e');
    /* Sala colloqui */
    table(510, 135, 548, 290);
    for (let i = 0; i < 5; i++) { chair(496, 148 + i * 30, 'w'); chair(562, 148 + i * 30, 'e'); }
    chair(529, 128, 'n'); chair(529, 297, 's');
    plant(463, 155, 1); plant(574, 318, 1);
    /* Salotto (4 poltrone + 2 tavolini) */
    plant(180, 368, 1); plant(213, 368, 1);
    sofa(250, 353, 285, 393, 'w'); sofa(305, 353, 340, 393, 'e');
    sofa(250, 437, 285, 477, 'w'); sofa(305, 437, 340, 477, 'e');
    table(255, 407, 285, 425, .4, 0x444444); table(305, 407, 340, 425, .4, 0x444444);
    /* Soggiorno */
    B(245, 518, 390, 540, .45, 0x8a7a6a);
    B(207, 600, 333, 720, .03, 0xcfc8bb);
    sofa(207, 600, 333, 630, 'n'); sofa(207, 690, 333, 720, 's'); sofa(207, 630, 227, 690, 'w');
    tread(345, 630, 378, 722); tread(400, 630, 435, 722);
    /* Bagno 1 */
    counter(452, 517, 590, 532); sink(470, 518, 495, 532); sink(520, 518, 545, 532);
    wc(512, 573, 530, 592); wc(542, 573, 560, 592);
    /* Magazzino */
    B(455, 712, 590, 730, 1.2, 0xb89a6a); B(540, 640, 580, 680, .5, 0xc9a26b); B(500, 640, 530, 670, .4, 0xb08a5a);
    /* Ascensore al centro + scala a U attorno */
    lift(447, 392, 527, 448);
    stairs();
  }},

/* ================= PRIMO PIANO ================= */
{ dx: -670, dy: -43, hole: 'slab',
  rooms: [
    ['Camera doppia 3',  823, 155,  942, 378],
    ['',                 942, 290, 1058, 378, 'h'],
    ['Camera singola 2', 942, 155, 1058, 290],
    ['Camera doppia 4', 1058, 155, 1264, 290],
    ['',                1058, 290, 1115, 378, 'h'],
    ['Bagno 2',         1115, 290, 1264, 378],
    ['',                1058, 378, 1115, 553, 'h'],
    ['',                1115, 378, 1264, 553, 's'],
    ['Camera doppia 1',  823, 553,  955, 780],
    ['',                 955, 553, 1160, 618, 'h'],
    ['Bagno 3',         1160, 553, 1264, 618],
    ['Camera singola 1', 955, 618, 1068, 780],
    ['Camera doppia 2', 1068, 618, 1264, 780]],
  doors: [
    [942, 334, 40], [1000, 290, 40], [1058, 334, 88, 'o'], [1085, 290, 40], [1115, 335, 40],
    [1086, 378, 57, 'o'], [1115, 466, 180, 'o'], [1058, 466, 140, 'g'],
    [955, 590, 40], [1010, 618, 40], [1130, 618, 40], [1160, 585, 35], [1086, 553, 57, 'o'],
    [905, 155, 60, 'g'], [992, 155, 50, 'g'], [1264, 222, 55, 'g'], [1264, 333, 40, 'w'],
    [918, 780, 60, 'g'], [1010, 780, 60, 'g'], [1264, 722, 55, 'g'], [1264, 585, 35, 'w']],
  items(h) { const { B, bed, table, ward, sink, wc, plant, terrace, lift } = h;
    /* Camera doppia 3 */
    bed(835, 200, 918, 248, 'w'); bed(835, 272, 918, 320, 'w'); ward(830, 348, 938, 372);
    /* Camera singola 2 */
    bed(955, 205, 995, 285, 'n'); ward(1038, 172, 1054, 285);
    /* Camera doppia 4 */
    ward(1062, 166, 1074, 282); bed(1095, 166, 1185, 235, 'n'); table(1195, 250, 1250, 282);
    /* Bagno 2 */
    sink(1135, 296, 1165, 312); sink(1180, 296, 1210, 312);
    wc(1195, 345, 1212, 365); wc(1225, 345, 1242, 365); B(1125, 340, 1172, 374, .05, 0xdddddd);
    /* Camera doppia 1 */
    ward(828, 558, 952, 573); bed(835, 618, 918, 656, 'w'); bed(835, 690, 918, 728, 'w');
    /* Camera singola 1 */
    bed(975, 640, 1015, 725, 'n'); ward(1048, 690, 1064, 775);
    /* Camera doppia 2 */
    ward(1085, 623, 1250, 638); bed(1082, 682, 1148, 770, 'n'); bed(1155, 682, 1220, 770, 'n');
    /* Bagno 3 */
    sink(1185, 558, 1215, 573); wc(1235, 585, 1252, 605);
    /* Ascensore (nessuna scala al primo piano) */
    lift(1117, 435, 1197, 491);
    /* Terrazze */
    terrace(733, 85, 945, 150); terrace(945, 85, 1077, 150); terrace(733, 150, 820, 385);
    terrace(1272, 150, 1327, 292); terrace(733, 545, 820, 783);
    terrace(733, 783, 962, 845); terrace(962, 783, 1085, 845); terrace(1272, 615, 1335, 783);
    [[762, 105], [795, 105], [1060, 115], [760, 362], [795, 362], [1303, 270],
     [762, 565], [795, 565], [760, 822], [795, 822], [1060, 805], [1300, 635]].forEach(p => plant(p[0], p[1]));
  }}
];

/* ================= SCENA ================= */
const $ = id => document.getElementById(id);
const stage = $('v3d-stage');
const canvas = $('v3d-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf0eee8);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 300);
scene.add(new THREE.HemisphereLight(0xffffff, 0x99a0aa, 1.3));
const sun = new THREE.DirectionalLight(0xfff3e0, 1.6);
sun.position.set(12, 24, 10); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 });
scene.add(sun);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.maxPolarAngle = Math.PI / 2.02;

const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: 0xe8e5de, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.12; ground.receiveShadow = true; scene.add(ground);

const U = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
const SG = new THREE.SphereGeometry(1, 14, 10);
const mats = new Map();
const mm = c => { if (!mats.has(c)) mats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: .85 })); return mats.get(c); };
const wallMat = mm(0xfafafa);
const glassMat = new THREE.MeshStandardMaterial({ color: 0x9ec9e8, transparent: true, opacity: .35, roughness: .1 });
const mesh = (g, x, y, z, sx, sy, sz, mat, cast = true) => {
  const m = new THREE.Mesh(U, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz);
  m.castShadow = cast; m.receiveShadow = true; g.add(m); return m;
};

function label(text) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d'); g.font = 'bold 26px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 6; g.strokeStyle = '#fff'; g.strokeText(text, 128, 32); g.fillStyle = '#222'; g.fillText(text, 128, 32);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
  sp.scale.set(3.2, .8, 1); sp.renderOrder = 10; return sp;
}
const flatCol = (n, k) => k === 't' ? 0xe3dfd3 : k === 's' ? 0xc9c9c9 : k === 'h' ? 0xeeeeee : k === 'l' ? 0xf3e6c8
  : /Bagno/.test(n) ? 0xcfe9ee : /singola/.test(n) ? 0xe3f0dc : /Camera/.test(n) ? 0xf6e0e0
  : /Cucina|Sala|Soggiorno/.test(n) ? 0xf3e6c8 : 0xdddddd;
const realCol = (n, k) => k === 't' ? 0xb9b3a8 : k === 's' ? 0xcfcfcf : (k === 'h' || k === 'l') ? 0xb98d5f
  : /Bagno/.test(n) ? 0xdfe7ea : /Cucina/.test(n) ? 0xe6dccb
  : /Camera|Sala|Soggiorno/.test(n) ? 0xb98d5f : 0xd6cfc2;

/* ================= COSTRUZIONE DEI PIANI ================= */
const groups = floors.map(F => {
  const g = new THREE.Group();
  g.walls = new THREE.Group(); g.furn = new THREE.Group(); g.ceil = new THREE.Group(); g.labels = new THREE.Group(); g.slabs = [];
  g.add(g.walls, g.furn, g.ceil, g.labels);
  const PX = v => px(v + F.dx), PZ = v => pz(v + F.dy);
  const ext = T / 2 / S;   // prolunga i muri per chiudere bene gli angoli

  const piece = (horiz, L, a, b, y0, y1, mat) => {
    if (b - a <= 0 || y1 <= y0) return;
    const len = (b - a) * S, mid = (a + b) / 2;
    const [x, z, sx, sz] = horiz ? [PX(mid), PZ(L), len, T] : [PX(L), PZ(mid), T, len];
    mesh(g.walls, x, y0, z, sx, y1 - y0, sz, mat, mat !== glassMat);
  };
  const seg = (ax, ay, bx, by) => {
    const horiz = ay === by, L = horiz ? ay : ax;
    const lo = horiz ? Math.min(ax, bx) : Math.min(ay, by), hi = horiz ? Math.max(ax, bx) : Math.max(ay, by);
    const ops = F.doors.filter(o => horiz ? Math.abs(o[1] - L) < 2 && o[0] > lo && o[0] < hi : Math.abs(o[0] - L) < 2 && o[1] > lo && o[1] < hi)
      .sort((p, q) => (horiz ? p[0] - q[0] : p[1] - q[1]));
    let cur = lo - ext;
    ops.forEach(o => {
      const c = horiz ? o[0] : o[1], s = Math.max(lo, c - o[2] / 2), e = Math.min(hi, c + o[2] / 2), t = o[3];
      piece(horiz, L, cur, s, 0, H, wallMat);
      if (t !== 'o') {
        piece(horiz, L, s, e, 2.1, H, wallMat);                       // architrave
        if (t === 'w') { piece(horiz, L, s, e, 0, .9, wallMat); piece(horiz, L, s, e, .9, 2.1, glassMat); }
        if (t === 'g') piece(horiz, L, s, e, 0, 2.1, glassMat);
      }
      cur = e;
    });
    piece(horiz, L, cur, hi + ext, 0, H, wallMat);
  };

  F.rooms.forEach(([name, x1, y1, x2, y2, kind]) => {
    if (kind !== 't') { seg(x1, y1, x2, y1); seg(x1, y2, x2, y2); seg(x1, y1, x1, y2); seg(x2, y1, x2, y2); }
    const w = (x2 - x1) * S, d = (y2 - y1) * S, cx = PX((x1 + x2) / 2), cz = PZ((y1 + y2) / 2);
    if (!(kind === 's' && F.hole === 'slab')) {
      const slab = mesh(g, cx, -.1, cz, w, .1, d, new THREE.MeshStandardMaterial({ roughness: .9 }), false);
      slab.userData = { f: flatCol(name, kind), r: realCol(name, kind) }; g.slabs.push(slab);
    }
    if (kind !== 't' && !(kind === 's' && F.hole === 'ceil')) mesh(g.ceil, cx, H, cz, w, .1, d, mm(0xe4e0d8));
    if (name) { const l = label(name); l.position.set(cx, 1.6, cz); g.labels.add(l); }
  });

  /* arredi (coordinate in pixel) */
  const B = (x1, y1, x2, y2, hgt, col, y0 = 0) => mesh(g.furn, PX((x1 + x2) / 2), y0, PZ((y1 + y2) / 2), (x2 - x1) * S, hgt, (y2 - y1) * S, mm(col));
  const sd = (x1, y1, x2, y2, s, t) => ({ n: [x1, y1, x2, y1 + t], s: [x1, y2 - t, x2, y2], w: [x1, y1, x1 + t, y2], e: [x2 - t, y1, x2, y2] })[s];
  const ball = (cx, cy, y, r, col) => { const m = new THREE.Mesh(SG, mm(col)); m.position.set(PX(cx), y, PZ(cy)); m.scale.setScalar(r); m.castShadow = true; g.furn.add(m); };
  F.items({
    B,
    bed(x1, y1, x2, y2, hd, col = 0xf2f2f2) { B(x1, y1, x2, y2, .35, 0x8b6b4a); B(x1 + 1, y1 + 1, x2 - 1, y2 - 1, .55, col); B(...sd(x1 + 2, y1 + 2, x2 - 2, y2 - 2, hd, 8), .18, 0xdde6f0, .55); },
    chair(cx, cy, d) { B(cx - 7, cy - 7, cx + 7, cy + 7, .42, 0x5a4636); B(cx - 8, cy - 8, cx + 8, cy + 8, .06, 0x7a5a3a, .42);
      const k = { n: [-8, -10, 8, -7], s: [-8, 7, 8, 10], w: [-10, -8, -7, 8], e: [7, -8, 10, 8] }[d]; B(cx + k[0], cy + k[1], cx + k[2], cy + k[3], .45, 0x7a5a3a, .48); },
    table(x1, y1, x2, y2, hh = .75, col = 0x8a6a48) { B(x1, y1, x2, y2, .05, col, hh - .05);
      [[x1, y1], [x2 - 3, y1], [x1, y2 - 3], [x2 - 3, y2 - 3]].forEach(p => B(p[0], p[1], p[0] + 3, p[1] + 3, hh - .05, 0x4a3a2a)); },
    sofa(x1, y1, x2, y2, back) { B(x1, y1, x2, y2, .42, 0x6d7f8f); B(...sd(x1, y1, x2, y2, back, 6), .9, 0x5b6c7b); },
    ward(x1, y1, x2, y2) { B(x1, y1, x2, y2, 2.3, 0xcdb79a); },
    counter(x1, y1, x2, y2) { B(x1, y1, x2, y2, .88, 0xe9e9e9); B(x1, y1, x2, y2, .04, 0x555555, .88); },
    sink(x1, y1, x2, y2) { B(x1, y1, x2, y2, .85, 0xf4f4f4); B(x1 + 3, y1 + 2, x2 - 3, y2 - 2, .03, 0xb9d3e0, .86); },
    wc(x1, y1, x2, y2) { B(x1, y1, x2, y2, .4, 0xffffff); B(x1, y1, x2, y1 + 5, .85, 0xffffff); },
    tread(x1, y1, x2, y2) { B(x1, y1, x2, y2, .2, 0x2b2b2b); B(x1 + 2, y1 + 10, x2 - 2, y2 - 1, .06, 0x555555, .2); B(x1 + 4, y1, x2 - 4, y1 + 5, 1.15, 0x333333); },
    plant(cx, cy, big) { B(cx - 5, cy - 5, cx + 5, cy + 5, .3, 0xa0522d); const r = big ? .5 : .35; ball(cx, cy, .3 + r * .8, r, 0x3f8f3f);
      [[2, 1, 0xe63946], [-2, 2, 0xf4d35e], [1, -2, 0xff8fab]].forEach(o => ball(cx + o[0] * 2.5, cy + o[1] * 2.5, .3 + r * 1.5, .09, o[2])); },
    terrace(x1, y1, x2, y2) { B(x1, y1, x2, y2, .1, 0xb9b3a8, -.1); const c = 0xcfd4d8, t = 2.5;
      B(x1, y1, x2, y1 + t, 1, c); B(x1, y2 - t, x2, y2, 1, c); B(x1, y1, x1 + t, y2, 1, c); B(x2 - t, y1, x2, y2, 1, c); },
    /* Ascensore: vano con porta sul lato ovest */
    lift(x1, y1, x2, y2) { const c = 0x9aa3ab, t = 3, gp = 12;
      B(x1, y1, x2, y1 + t, H, c); B(x1, y2 - t, x2, y2, H, c); B(x2 - t, y1, x2, y2, H, c);
      B(x1, y1, x1 + t, y1 + gp, H, c); B(x1, y2 - gp, x1 + t, y2, H, c);
      B(x1, y1 + gp, x1 + t, y2 - gp, H - 2.1, c, 2.1);
      B(x1 + t, y1 + t, x2 - t, y2 - t, .04, 0x4a4f55); },
    /* Scala a U attorno all'ascensore: 18 alzate (rampa 1-8, pianerottolo, rampa 10-14, pianerottolo, rampa 16-18) */
    stairs() { const r = FH / 18, c = 0xb4b4b4;
      for (let k = 0; k < 8; k++) B(447 + k * 12.6, 458, 447 + (k + 1) * 12.6, 505, (k + 1) * r, c);
      B(548, 458, 590, 505, 9 * r, c);
      for (let j = 0; j < 5; j++) { const y2 = 458 - j * 14; B(548, y2 - 14, 590, y2, (10 + j) * r, c); }
      B(548, 343, 590, 388, 15 * r, c);
      for (let i = 0; i < 3; i++) B(548 - (i + 1) * 12.6, 343, 548 - i * 12.6, 388, (16 + i) * r, c); }
  });
  scene.add(g);
  return g;
});

/* ================= INTERFACCIA ================= */
let mode = 'plan', vis = 'both', roofOn = true;

function layout() {
  groups[0].position.y = 0;
  groups[1].position.y = FH + +$('v3d-gap').value;
}
function apply() {
  const plan = mode === 'plan';
  groups.forEach((g, i) => {
    g.visible = vis === 'both' || vis === String(i);
    g.walls.scale.y = plan ? +$('v3d-wh').value / H : 1;
    g.labels.visible = plan;
    g.ceil.visible = !plan && roofOn;
    g.slabs.forEach(s => s.material.color.setHex(plan ? s.userData.f : s.userData.r));
  });
  ground.material.color.setHex(plan ? 0xe8e5de : 0x7fa05a);
  scene.background.setHex(plan ? 0xf0eee8 : 0xbcd8ee);
  $('v3d-whL').style.display = plan ? '' : 'none';
  $('v3d-roof').style.display = plan ? 'none' : '';
  layout();
}
function view() {
  const k = camera.aspect < 1 ? 1.5 : 1;   // su schermi stretti la camera si allontana
  controls.target.set(0, mode === 'plan' ? 2 : 3, 0);
  if (mode === 'plan') camera.position.set(0, 20 * k, 16 * k); else camera.position.set(17 * k, 11 * k, 19 * k);
}

$('v3d-modes').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $('v3d-modes').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  mode = b.dataset.m;
  $('v3d-gap').value = mode === 'plan' ? 5 : 0;
  view(); apply();
});
$('v3d-floors').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $('v3d-floors').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  vis = b.dataset.v; apply();
});
$('v3d-gap').addEventListener('input', layout);
$('v3d-wh').addEventListener('input', apply);
$('v3d-roof').addEventListener('click', () => { roofOn = !roofOn; $('v3d-roof').classList.toggle('on', roofOn); apply(); });

/* il canvas segue le dimensioni del riquadro */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
resize();

renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });

view(); apply();
