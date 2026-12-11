import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const hero = document.querySelector('.hero');
const canvas = document.getElementById('mark3d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// 프레임 간격(초)과 마우스 따라가기 계수: 주사율이 달라도 같은 빠르기(60Hz에서 프레임당 .05와 같다)
let DT = 1 / 60; { let l = 0; const f = n => { DT = l ? Math.min(.1, (n - l) / 1000) : 1 / 60; l = n; requestAnimationFrame(f); }; requestAnimationFrame(f); }
const KP = () => 1 - Math.exp(-DT * 3.1);

let renderer = null;
if (canvas) try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: location.hash.includes('figmacapture') }); }
catch (e) { renderer = null; }

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  // 로고 왼쪽 심볼만 돌출시킨다
  const SYMBOL = `<svg xmlns="http://www.w3.org/2000/svg">
    <path d="M218.14,130.54h-78.17v192.65h86.69v-192.65h-8.52ZM218.14,179.57c-2.25,82.74-60.45,128.23-68.71,134.35l-.95.69v-175.54h69.65v40.5Z"/>
    <path d="M183.31,191.57c7.31,0,13.24-5.92,13.24-13.22s-5.93-13.24-13.24-13.24-13.24,5.92-13.24,13.24,5.94,13.22,13.24,13.22Z"/></svg>`;
  const data = new SVGLoader().parse(SYMBOL);
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xdfe2e0, metalness: 1, roughness: 0.13, clearcoat: 1, clearcoatRoughness: 0.06 });
  const inner = new THREE.Group();
  data.paths.forEach((p, i) => {
    const geo = new THREE.ExtrudeGeometry(SVGLoader.createShapes(p), {
      depth: i ? 34 : 26, curveSegments: 48, bevelEnabled: true, bevelThickness: 5, bevelSize: 3.2, bevelSegments: 10
    });
    const m = new THREE.Mesh(geo, mat);
    if (i) m.position.z = 4;
    inner.add(m);
  });
  const box = new THREE.Box3().setFromObject(inner), c = box.getCenter(new THREE.Vector3());
  inner.position.set(-c.x, -c.y, -c.z);
  const mark = new THREE.Group(); mark.add(inner);
  scene.add(mark);

  // 반사에 걸릴 은은한 띠 조명
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(4, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfd4ff, 0.8); rim.position.set(-6, -2, -4); scene.add(rim);

  const fit = () => {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const target = Math.min(visH * 0.6, (visH * camera.aspect) * 0.62 * (193 / 87));
    const s = target / 193;
    mark.scale.set(s, -s, s);
  };
  fit(); addEventListener('resize', fit);

  let mx = 0, my = 0, tx = 0, ty = 0, visible = true;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);

  const clock = new THREE.Clock();
  let first = true;
  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = clock.getElapsedTime();
    { const k = KP(); mx += (tx - mx) * k; my += (ty - my) * k; }
    const sp = Math.min(1, (window.BScroll ? window.BScroll.y() : scrollY) / innerHeight);
    if (reduce) { mark.rotation.set(-0.08, 0.5, 0); }
    else {
      mark.rotation.y = Math.sin(t * .45) * .7 + mx * .7 + sp * 2.4;
      mark.rotation.x = Math.sin(t * .3) * .08 + my * .35;
      mark.position.y = Math.sin(t * .8) * .05 - sp * .6;
    }
    renderer.render(scene, camera);
    if (first) { first = false; hero.classList.add('gl-ready'); }
  };
  tick();
}

// ---------- 3D 스마트보드 (OUR PORTFOLIO, VISION 공용) ----------
const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
const capture = location.hash.includes('figmacapture');
// ---- 실물 보드 (main-n6과 같은 모양): 받침 없음 · 한 가지 색 흰 몸체(폭:높이 1:2.94) · 화면 크게(좌우 테 2.5%, 화면 아래 끝이 몸체 위 60%) · 윗테 안 작은 카메라 점
//      화면 안: 위 상태 줄 · 콘텐츠 칸(520:736, 여기에 각 장면의 그림이 뜸) · 원격 생체데이터 측정 줄 · 어두운 뉴스 줄
const RB = (() => { const BW = 1.24, BH = (BW * .078 + BW * .95 * 16 / 9) / .70, BD = .075, BBOT = -1.29, BTOP = BBOT + BH, SW = BW * .95, SH = SW * 16 / 9, TOPB = BW * .078, SCY = BTOP - TOPB - SH / 2, SCZ = BD / 2 + .004, KW = SW * .92, KH = KW * 736 / 520;
  return { BW, BH, BD, BBOT, BTOP, SW, SH, SCY, SCZ, KW, KH, CCY: SCY + SH / 2 - SH * (160 / 1920) - KH / 2, CAMY: BTOP - TOPB * .5 }; })();
const RB_UI = (() => {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const draw = () => {
    const g = c.getContext('2d'), W = 1080, KO = '"Pretendard", "IBM Plex Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.fillStyle = '#e7e7e6'; g.fillRect(0, 0, W, 1920);
    g.textBaseline = 'middle'; g.textAlign = 'left'; const y0 = 84;
    g.strokeStyle = '#6a6a6a'; g.lineWidth = 4; g.beginPath(); g.arc(70, y0, 17, 0, 7); g.moveTo(70, y0 - 9); g.lineTo(70, y0); g.lineTo(77, y0 + 5); g.stroke();
    g.fillStyle = '#5c5c5c'; g.font = `600 38px ${KO}`; g.fillText('2026.12.10(목) 오전 10:30', 100, y0 + 2);
    g.fillStyle = '#9a9a9a'; g.fillRect(604, y0 - 24, 3, 48); g.fillRect(800, y0 - 24, 3, 48);
    g.fillStyle = '#e8c400'; g.beginPath(); g.arc(648, y0, 12, 0, 7); g.fill(); g.strokeStyle = '#e8c400'; g.lineWidth = 3;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(648 + Math.cos(a) * 17, y0 + Math.sin(a) * 17); g.lineTo(648 + Math.cos(a) * 23, y0 + Math.sin(a) * 23); g.stroke(); }
    g.fillStyle = '#5c5c5c'; g.fillText('3°C', 684, y0 + 2);
    g.font = `500 32px ${KO}`; g.fillText('미세먼지', 826, y0 + 2);
    g.strokeStyle = '#1f9d48'; g.lineWidth = 3; g.beginPath(); g.arc(968, y0, 16, 0, 7); g.stroke(); g.beginPath(); g.arc(968, y0 + 1, 8, .2, Math.PI - .2); g.stroke();
    g.fillStyle = '#1f9d48'; rr(992, y0 - 15, 58, 30, 6); g.fill(); g.fillStyle = '#fff'; g.font = `600 20px ${KO}`; g.textAlign = 'center'; g.fillText('좋음', 1021, y0 + 1);
    g.fillStyle = '#f4f4f3'; rr(28, 146, W - 56, 1436, 26); g.fill();
    g.fillStyle = '#101010'; g.fillRect(43, 160, 994, 1407);
    g.shadowColor = 'rgba(0,0,0,.14)'; g.shadowBlur = 14; g.shadowOffsetY = 4; g.fillStyle = '#efefee'; rr(28, 1606, W - 56, 124, 26); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = '#4a4a4a'; rr(368, 1651, 46, 34, 7); g.fill(); g.fillRect(381, 1644, 20, 9); g.fillStyle = '#efefee'; g.beginPath(); g.arc(391, 1668, 9, 0, 7); g.fill();
    g.fillStyle = '#444'; g.font = `600 38px ${KO}`; g.textAlign = 'left'; g.fillText('원격 생체데이터 측정', 432, 1670);
    g.fillStyle = '#1c1514'; g.fillRect(0, 1760, W, 160);
    g.fillStyle = '#fff'; g.font = `600 34px ${KO}`; g.fillText('뉴스', 40, 1842); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(126, 1820, 2, 44);
    g.fillStyle = '#e9e9e9'; g.font = `500 34px ${KO}`; g.fillText('독감 예방접종 안내  ▶  진료 시간 평일 09:30 – 18:30  ▶  겨울철 피부 보습', 150, 1842);
    t.needsUpdate = true;
  };
  draw(); if (document.fonts) document.fonts.ready.then(draw);
  return t;
})();
const RB_GEO = { body: new RoundedBoxGeometry(RB.BW, RB.BH, RB.BD, 6, .014), edge: new THREE.PlaneGeometry(RB.SW + .008, RB.SH + .008), ui: new THREE.PlaneGeometry(RB.SW, RB.SH), cell: new THREE.PlaneGeometry(RB.KW, RB.KH), dot: new THREE.CircleGeometry(.012, 24) };
const RB_BODY = new THREE.MeshStandardMaterial({ color: 0xf7f7f5, metalness: 0, roughness: .5, envMapIntensity: .35 });
const RB_EDGE = new THREE.MeshBasicMaterial({ color: 0x0a0a0a }), RB_DOT = new THREE.MeshBasicMaterial({ color: 0x050505 });
// screenMat: 콘텐츠 칸에 쓸 재질(없으면 새로). 화면 틀 밝기는 콘텐츠 재질의 밝기를 따라간다(화면이 꺼지면 틀도 꺼짐)
const makeRealBoard = (screenMat, shadow) => {
  screenMat = screenMat || new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const board = new THREE.Group();
  const body = new THREE.Mesh(RB_GEO.body, RB_BODY); body.position.y = RB.BBOT + RB.BH / 2; body.castShadow = !!shadow; board.add(body);
  const edge = new THREE.Mesh(RB_GEO.edge, RB_EDGE); edge.position.set(0, RB.SCY, RB.SCZ - .002); board.add(edge);
  const uiMat = new THREE.MeshBasicMaterial({ map: RB_UI, toneMapped: false });
  const ui = new THREE.Mesh(RB_GEO.ui, uiMat); ui.position.set(0, RB.SCY, RB.SCZ); board.add(ui);
  ui.onBeforeRender = () => { const s = screenMat.color ? Math.max(screenMat.color.r, screenMat.color.g, screenMat.color.b) : (screenMat.uniforms && screenMat.uniforms.bri ? Math.min(1, screenMat.uniforms.bri.value / .88) : 1);
    uiMat.color.setScalar(s); const o = screenMat.opacity == null ? 1 : screenMat.opacity; uiMat.transparent = o < 1; uiMat.opacity = o; };
  const screen = new THREE.Mesh(RB_GEO.cell, screenMat); screen.position.set(0, RB.CCY, RB.SCZ + .002); screen.renderOrder = 2; board.add(screen);
  const dot = new THREE.Mesh(RB_GEO.dot, RB_DOT); dot.scale.set(.72, 1.25, 1); dot.position.set(0, RB.CAMY, RB.BD / 2 + .001); board.add(dot);
  return { board, screenMat, screen, camPos: new THREE.Vector3(0, RB.CAMY, RB.BD / 2 + .01) };
};
const makeBoard = () => makeRealBoard();
const makeStage = (canvasEl, wrapEl, fitH, fitW, narrow) => {
  const NARROW = matchMedia('(max-width: 820px)');   // 한 줄로 쌓이는 폭: 측정값이 보드 아래로 내려가므로 옆 자리를 비울 필요가 없다 → narrow=[높이, 폭]으로 보드를 크게
  if (!canvasEl || !wrapEl) return null;
  let r = null;
  try { r = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true, preserveDrawingBuffer: capture }); } catch (e) { return null; }
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(3, 4, 6); scene.add(key);
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  const st = { r, scene, cam, needs: true, visible: false };
  const fit = () => {
    const w = wrapEl.clientWidth, h = wrapEl.clientHeight;
    if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h;
    const f = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const [fh, fw] = narrow && NARROW.matches ? narrow : [fitH, fitW];
    cam.position.set(0, 0.05, Math.max(fh / 2 / f, fw / 2 / (f * cam.aspect)));
    cam.updateProjectionMatrix(); st.needs = true;
  };
  fit(); addEventListener('resize', fit);
  new IntersectionObserver(([e]) => { st.visible = e.isIntersecting; }).observe(wrapEl);
  return st;
};
let pmx = 0, ptx = 0;
addEventListener('pointermove', e => { ptx = e.clientX / innerWidth - .5; });
const loader = new THREE.TextureLoader();
const loadTex = (src, cb) => { const t = loader.load(src, cb); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// 보드 화면: 작업마다 영상을 틀고, 영상이 준비되기 전에는 같은 작업의 정지 이미지를 보여준다. 화면에 보일 때만 재생
const screenCtl = (st, mat, items) => {
  const tex = items.map(w => loadTex(w.img, () => { st.needs = true; }));
  const vids = items.map(w => {
    if (!w.vid || capture) return null;
    const v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', src: w.vid });
    const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace;
    return { v, t };
  });
  let cur = 0, playing = false;
  const set = i => {
    cur = i;
    vids.forEach((x, k) => { if (x && k !== i) x.v.pause(); });
    const x = vids[i];
    mat.map = x && x.v.readyState >= 2 ? x.t : tex[i];
    if (x && x.v.readyState < 2) x.v.addEventListener('loadeddata', () => { if (cur === i) { mat.map = x.t; mat.needsUpdate = true; } }, { once: true });
    if (x && playing) x.v.play().catch(() => {});
    mat.needsUpdate = true; st.needs = true;
  };
  const tick = () => {
    const x = vids[cur], want = st.visible && !reduce;
    if (want !== playing) { playing = want; if (x) want ? x.v.play().catch(() => {}) : x.v.pause(); }
  };
  set(0);
  return { set, tick, n: items.length };
};

// OUR PORTFOLIO: 작업이 바뀌면 보드가 한 바퀴 돌고, 뒤를 보일 때 화면이 바뀐다
{
  const wrap = document.getElementById('workBoard');
  const st = makeStage(document.getElementById('board3d'), wrap, 2.75, 1.6);
  if (!st) wrap?.classList.add('no-gl');
  else {
    const { board, screenMat } = makeBoard();
    board.position.y = 0.06; st.scene.add(board);
    const scr = screenCtl(st, screenMat, window.__WORKS || []);
    let shown = window.__workIdx || 0, target = shown, flip = null;
    const setScreen = i => scr.set(i);
    setScreen(shown);
    const startFlip = () => {
      if (target === shown) return;
      if (reduce) { shown = target; setScreen(shown); return; }
      flip = { t0: performance.now(), swapped: false };
    };
    addEventListener('work:change', e => { target = e.detail; if (!flip) startFlip(); });
    const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const clock = new THREE.Clock();
    const loop = () => {
      requestAnimationFrame(loop);
      scr.tick();
      if (!st.visible && !st.needs) return;
      const t = clock.getElapsedTime();
      pmx += (ptx - pmx) * KP();
      let spin = 0;
      if (flip) {
        const p = Math.min(1, (performance.now() - flip.t0) / 900);
        spin = ease(p) * Math.PI * 2;
        if (!flip.swapped && p > .5) { shown = target; setScreen(shown); flip.swapped = true; }
        if (p >= 1) { flip = null; if (target !== shown) startFlip(); }
      }
      board.rotation.y = (reduce ? -0.32 : -0.32 + Math.sin(t * .5) * .03 + pmx * .35) + spin;
      board.rotation.x = reduce ? 0 : Math.sin(t * .35) * .02;
      st.r.render(st.scene, st.cam); st.needs = false;
    };
    loop();
  }
}

// 포트폴리오: 메인과 같은 3D 보드. 브랜드가 바뀌면 한 바퀴 돌고, site.js가 바꿔 주는 영상을 화면에 입힌다
{
  const wrap = document.getElementById('pfBoard'), v = document.getElementById('adVid');
  const st = wrap && makeStage(document.getElementById('pf3d'), wrap, 2.75, 1.6);
  if (wrap && !st) wrap.classList.add('no-gl');
  else if (st) {
    const { board, screenMat } = makeBoard();
    board.position.y = 0.06; st.scene.add(board);
    const vt = new THREE.VideoTexture(v); vt.colorSpace = THREE.SRGBColorSpace;
    // 영상이 준비되기 전에는 그 영상의 첫 장면(썸네일)을 보여준다
    const posters = {}, posterOf = src => posters[src] || (posters[src] = loadTex(src, () => { st.needs = true; }));
    const showPoster = () => { if (v.poster) { screenMat.map = posterOf(v.poster); screenMat.needsUpdate = true; st.needs = true; } };
    v.addEventListener('emptied', showPoster);
    v.addEventListener('loadeddata', () => { screenMat.map = vt; screenMat.needsUpdate = true; st.needs = true; });
    v.readyState >= 2 ? (screenMat.map = vt) : showPoster();
    window.__pfGL = true;
    // 메인과 같게: 돌고 있는 동안에는 다시 시작하지 않고, 다 돈 뒤 마지막 브랜드로 한 번 더 돈다
    let shown = 0, target = 0, flip = null;
    const swap = () => { shown = target; window.__pfLoad && window.__pfLoad(shown); showPoster(); };
    const start = () => { if (target === shown) return; if (reduce) return swap(); flip = { t0: performance.now(), swapped: false }; };
    addEventListener('pf:change', e => { target = e.detail; if (!flip) start(); });
    const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const clock = new THREE.Clock();
    const loop = () => {
      requestAnimationFrame(loop);
      if (!st.visible && !st.needs) return;
      const t = clock.getElapsedTime();
      pmx += (ptx - pmx) * KP();
      let spin = 0;
      if (flip) {
        const p = Math.min(1, (performance.now() - flip.t0) / 900);
        spin = ease(p) * Math.PI * 2;
        if (!flip.swapped && p > .5) { swap(); flip.swapped = true; }
        if (p >= 1) { flip = null; start(); }
      }
      board.rotation.y = (reduce ? -0.32 : -0.32 + Math.sin(t * .5) * .03 + pmx * .35) + spin;
      board.rotation.x = reduce ? 0 : Math.sin(t * .35) * .02;
      st.r.render(st.scene, st.cam); st.needs = false;
    };
    loop();
  }
}

// VISION: 보드 카메라에서 스캔 빛이 앞으로 퍼지고, 스캔 띠가 반복해서 지나간다
// ---- 비전 보드 화면: 메인(main-n6)의 실제 측정 화면을 그대로 옮겨, 광고 대신 측정 흐름이 저절로 재생된다 (값은 예시) ----
const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x, ss = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }, eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const GS = .8, gC = document.createElement('canvas'); gC.width = 1040 * GS; gC.height = 1472 * GS;
const gg = gC.getContext('2d'); const gTex = new THREE.CanvasTexture(gC); gTex.colorSpace = THREE.SRGBColorSpace; gTex.anisotropy = 8;
const gPrev = document.createElement('canvas'); gPrev.width = gC.width; gPrev.height = gC.height; const gpg = gPrev.getContext('2d');
// 화면 한 장을 그린다. scr: 'choose' | 'measure' | 'analyze' | 'r0'(생체 신호) | 'r1'(피부 나이) | 'r2'(퍼스널 컬러), v: 그 장의 진행(0~1), a: 앞 장에서 넘어오는 정도
const drawVision = (scr, v, a) => {
  // 실제 보드의 측정 화면 구성을 그대로 따른다(연회색 바탕 · 흰 둥근 카드 · 선 아이콘 · 굵은 숫자와 회색 단위). 혈압 카드·판정 배지·안내 문구는 넣지 않음
  const g = gg, W = 1040, H = 1472, KO = '"IBM Plex Sans KR", sans-serif', NUM = '"Helvetica Neue", Helvetica, Arial, sans-serif', dk = '#4a4a4a', gr = '#8d8d8d';
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (a < 1) g.drawImage(gPrev, 0, 0);
  g.setTransform(GS, 0, 0, GS, 0, 0); g.globalAlpha = a; g.textBaseline = 'alphabetic'; g.lineCap = 'round'; g.lineJoin = 'round';
  const bg = c => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
  const T = (txt, x, y, font, col, al) => { g.font = font; g.fillStyle = col || dk; g.textAlign = al || 'left'; g.fillText(txt, x, y); return g.measureText(txt).width; };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const card = (x, y, w, h, r) => { g.save(); g.shadowColor = 'rgba(0,0,0,.2)'; g.shadowBlur = 16 * GS; g.shadowOffsetY = 6 * GS; g.fillStyle = '#fff'; rr(x, y, w, h, r); g.fill(); g.restore(); };
  const st = (lw, col) => { g.lineWidth = lw; g.strokeStyle = col || dk; };
  const cnt = (n, k) => String(Math.round(n * (1 - Math.pow(1 - clamp01(k), 3))));
  // ----- 아이콘 (선) -----
  const frame = (cx, cy, s2, lw, col) => { st(lw, col); const h = s2 / 2, L = s2 * .3; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { g.beginPath(); g.moveTo(cx + sx * (h - L), cy + sy * h); g.lineTo(cx + sx * h, cy + sy * h); g.lineTo(cx + sx * h, cy + sy * (h - L)); g.stroke(); }); };
  const bust = (cx, cy, s2, lw, col) => { st(lw, col); g.beginPath(); g.arc(cx, cy - s2 * .16, s2 * .15, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx - s2 * .27, cy + s2 * .3); g.lineTo(cx - s2 * .27, cy + s2 * .2); g.quadraticCurveTo(cx - s2 * .27, cy + s2 * .06, cx - s2 * .12, cy + s2 * .06); g.lineTo(cx + s2 * .12, cy + s2 * .06); g.quadraticCurveTo(cx + s2 * .27, cy + s2 * .06, cx + s2 * .27, cy + s2 * .2); g.lineTo(cx + s2 * .27, cy + s2 * .3); g.closePath(); g.stroke(); };
  const icFrame = (cx, cy, s2, lw, col) => { frame(cx, cy, s2, lw, col); bust(cx, cy + s2 * .04, s2 * .8, lw, col); };
  const icSkin = (cx, cy, s2, lw) => { st(lw); g.beginPath(); g.arc(cx - s2 * .06, cy - s2 * .02, s2 * .3, Math.PI * .25, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(cx - s2 * .06, cy - s2 * .1, s2 * .38, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.beginPath(); g.arc(cx + s2 * .14, cy + s2 * .16, s2 * .17, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx + s2 * .27, cy + s2 * .29); g.lineTo(cx + s2 * .42, cy + s2 * .44); g.stroke(); };
  const icPal = (cx, cy, s2, lw) => { st(lw); g.beginPath(); g.arc(cx, cy, s2 * .4, Math.PI * .1, Math.PI * 1.75); g.stroke(); [[-.2, -.14], [.04, -.24], [-.24, .1], [-.04, .24]].forEach(([x, y]) => { g.beginPath(); g.arc(cx + x * s2, cy + y * s2, s2 * .055, 0, 7); g.stroke(); });
    g.beginPath(); g.moveTo(cx + s2 * .46, cy - s2 * .46); g.lineTo(cx + s2 * .1, cy + s2 * .04); g.stroke(); g.beginPath(); g.arc(cx + s2 * .06, cy + s2 * .1, s2 * .07, 0, 7); g.stroke(); };
  const icCam = (cx, cy, s2, col) => { g.fillStyle = col || dk; rr(cx - s2 * .5, cy - s2 * .3, s2, s2 * .72, s2 * .12); g.fill(); g.fillRect(cx - s2 * .2, cy - s2 * .42, s2 * .4, s2 * .16); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy + s2 * .06, s2 * .2, 0, 7); g.fill(); g.fillStyle = col || dk; g.beginPath(); g.arc(cx, cy + s2 * .06, s2 * .11, 0, 7); g.fill(); };
  const heart = (cx, cy, s2) => { g.beginPath(); g.moveTo(cx, cy + s2 * .36); g.bezierCurveTo(cx - s2 * .62, cy - s2 * .02, cx - s2 * .42, cy - s2 * .5, cx, cy - s2 * .2); g.bezierCurveTo(cx + s2 * .42, cy - s2 * .5, cx + s2 * .62, cy - s2 * .02, cx, cy + s2 * .36); g.closePath(); };
  const icHeart = (cx, cy, s2, lw) => { st(lw); heart(cx, cy, s2); g.stroke(); g.save(); heart(cx, cy, s2); g.clip(); g.fillStyle = '#fff'; g.fillRect(cx - s2 * .5, cy - s2 * .09, s2, s2 * .18); g.restore();
    st(lw); g.beginPath(); g.moveTo(cx - s2 * .44, cy); g.lineTo(cx - s2 * .2, cy); g.lineTo(cx - s2 * .1, cy - s2 * .16); g.lineTo(cx + s2 * .02, cy + s2 * .16); g.lineTo(cx + s2 * .12, cy - s2 * .06); g.lineTo(cx + s2 * .2, cy); g.lineTo(cx + s2 * .44, cy); g.stroke(); };
  const drop = (cx, cy, s2) => { g.beginPath(); g.moveTo(cx, cy - s2 * .5); g.bezierCurveTo(cx + s2 * .1, cy - s2 * .2, cx + s2 * .36, cy, cx + s2 * .36, cy + s2 * .18); g.arc(cx, cy + s2 * .18, s2 * .36, 0, Math.PI); g.bezierCurveTo(cx - s2 * .36, cy, cx - s2 * .1, cy - s2 * .2, cx, cy - s2 * .5); g.closePath(); g.stroke(); };
  const icO2 = (cx, cy, s2, lw) => { st(lw); drop(cx - s2 * .12, cy + s2 * .08, s2 * .78); drop(cx + s2 * .16, cy - s2 * .28, s2 * .34);
    g.font = `700 ${s2 * .26}px ${NUM}`; g.fillStyle = dk; g.textAlign = 'center'; g.fillText('O', cx - s2 * .17, cy + s2 * .3); g.font = `700 ${s2 * .15}px ${NUM}`; g.fillText('2', cx - s2 * .03, cy + s2 * .34);
    st(lw * .8); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + s2 * .3, cy + s2 * .12, s2 * .17, 0, 7); g.fill(); g.stroke(); g.font = `700 ${s2 * .2}px ${NUM}`; g.fillStyle = dk; g.fillText('%', cx + s2 * .3, cy + s2 * .19); };
  const icWave = (cx, cy, s2, lw) => { st(lw); for (let k = -1; k <= 1; k++) { const y = cy + k * s2 * .2; g.beginPath(); for (let i = 0; i <= 40; i++) { const x = cx - s2 * .46 + s2 * .92 * i / 40, yy = y + Math.sin(i / 40 * Math.PI * 5) * s2 * .055; i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); } };
  const icBlot = (cx, cy, s2, lw) => { st(lw); g.beginPath(); g.moveTo(cx - s2 * .1, cy - s2 * .42); g.bezierCurveTo(cx + s2 * .2, cy - s2 * .6, cx + s2 * .3, cy - s2 * .2, cx + s2 * .12, cy - s2 * .06); g.bezierCurveTo(cx + s2 * .5, cy + s2 * .02, cx + s2 * .5, cy + s2 * .42, cx + s2 * .14, cy + s2 * .36); g.bezierCurveTo(cx - s2 * .1, cy + s2 * .3, cx - s2 * .16, cy + s2 * .5, cx - s2 * .36, cy + s2 * .34); g.bezierCurveTo(cx - s2 * .58, cy + s2 * .16, cx - s2 * .4, cy - s2 * .02, cx - s2 * .3, cy - s2 * .1); g.bezierCurveTo(cx - s2 * .42, cy - s2 * .26, cx - s2 * .32, cy - s2 * .36, cx - s2 * .1, cy - s2 * .42); g.closePath(); g.stroke(); g.beginPath(); g.arc(cx + s2 * .38, cy - s2 * .3, s2 * .09, 0, 7); g.stroke(); };
  const icFace = (cx, cy, s2, lw) => { st(lw); g.beginPath(); g.ellipse(cx, cy - s2 * .14, s2 * .2, s2 * .24, 0, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(cx - s2 * .22, cy + s2 * .12); g.bezierCurveTo(cx - s2 * .4, cy - s2 * .2, cx - s2 * .3, cy - s2 * .52, cx, cy - s2 * .5); g.bezierCurveTo(cx + s2 * .3, cy - s2 * .52, cx + s2 * .4, cy - s2 * .2, cx + s2 * .22, cy + s2 * .12); g.stroke();
    g.beginPath(); g.moveTo(cx - s2 * .19, cy - s2 * .22); g.quadraticCurveTo(cx - s2 * .02, cy - s2 * .26, cx + s2 * .06, cy - s2 * .38); g.quadraticCurveTo(cx + s2 * .1, cy - s2 * .26, cx + s2 * .19, cy - s2 * .22); g.stroke();
    g.beginPath(); g.moveTo(cx - s2 * .4, cy + s2 * .5); g.quadraticCurveTo(cx - s2 * .4, cy + s2 * .24, cx - s2 * .1, cy + s2 * .16); g.lineTo(cx, cy + s2 * .3); g.lineTo(cx + s2 * .1, cy + s2 * .16); g.quadraticCurveTo(cx + s2 * .4, cy + s2 * .24, cx + s2 * .4, cy + s2 * .5); g.closePath(); g.stroke(); };
  const title = (ic, txt) => { g.font = `500 62px ${KO}`; const tw = g.measureText(txt).width, x0 = (W - tw - 84) / 2; ic(x0 + 26, 128, 76, 5); T(txt, x0 + 84, 150, `500 62px ${KO}`, '#555'); };
  // 결과 카드: 왼쪽 선 아이콘+이름 | 세로 구분선 | 굵은 숫자 + 회색 단위 (ul: 숫자 아래 가로 밑줄)
  const rcard = (y, h, ic, label, val, unit, ul, pct2) => { const x = 70, w = W - 140; card(x, y, w, h, 30);
    ic(x + 122, y + h / 2 - 26, 128, 5); T(label, x + 122, y + h - 30, `500 33px ${KO}`, dk, 'center');
    g.fillStyle = '#6f6f6f'; g.fillRect(x + 244, y + 54, 4, h - 108);
    const base = y + h / 2 + (ul ? 26 : 40), nx = x + 300; let nw = T(val, nx, base, `700 104px ${NUM}`, dk);
    if (pct2) nw += T('%', nx + nw + 4, base, `700 50px ${NUM}`, dk) + 4;
    T(unit, nx + nw + (ul ? 30 : 44), base - (ul ? 2 : 6), `${ul ? 700 : 500} ${ul ? 40 : 46}px ${ul ? NUM : KO}`, gr);
    if (ul) { g.fillStyle = dk; g.fillRect(nx, base + 16, 470, 4); } };
  if (scr === 'choose') {            // 측정 고르기
    bg('#ececec'); title((cx, cy, s2) => icCam(cx, cy, s2 * .9), '원격 생체데이터 측정');
    [['생체 신호', icFrame], ['피부 나이', icSkin], ['퍼스널 컬러', icPal]].forEach(([k, ic], i) => { const y = 300 + i * 270; card(70, y, W - 140, 220, 30);
      if (i === 0 && v > 0) { g.save(); g.globalAlpha = a * v; g.fillStyle = '#4a4a4a'; rr(70, y, W - 140, 220, 30); g.fill(); g.restore(); }
      const on = i === 0 && v > .5; g.save(); if (on) { g.strokeStyle = '#fff'; } ic(190, y + 110, 96, 4.5, on ? '#fff' : dk); g.restore(); T(k, 300, y + 132, `600 60px ${KO}`, on ? '#fff' : dk); });
    T('측정할 항목을 골라 주세요', W / 2, 1160, `400 30px ${KO}`, gr, 'center');
  } else if (scr === 'measure') {    // 측정 시작 화면: 밑줄 제목 · 안내 두 줄 · 사람 프레임 아이콘 · 카메라 칸 · 측정중…N% · 측정 시작 버튼
    bg('#fff'); const tw = T('생체 신호 측정을 시작합니다.', 64, 126, `500 48px ${KO}`, dk); g.fillStyle = dk; g.fillRect(64, 140, tw, 2);
    T('카메라 정면에 얼굴이 나오도록 맞춰 주시고', 64, 186, `400 27px ${KO}`, '#a0a0a0'); T("하단 생체 신호 '측정 시작' 버튼을 눌러주세요", 64, 224, `400 27px ${KO}`, '#a0a0a0');
    icFrame(868, 140, 150, 6);
    g.fillStyle = '#3a3d42'; g.fillRect(48, 252, W - 96, 1010);
    const cx = W / 2, cy = 700; st(3, 'rgba(255,255,255,.4)'); g.beginPath(); g.ellipse(cx, cy - 110, 118, 150, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx - 280, cy + 330); g.bezierCurveTo(cx - 270, cy + 150, cx - 120, cy + 110, cx, cy + 110); g.bezierCurveTo(cx + 120, cy + 110, cx + 270, cy + 150, cx + 280, cy + 330); g.stroke();
    T(`측정중...${Math.round(v * 100)}%`, cx, 1196, `500 44px ${KO}`, '#fff', 'center');
    g.fillStyle = '#8b8d90'; g.fillRect(56, 1240, W - 112, 10); g.fillStyle = '#fff'; g.fillRect(56, 1240, (W - 112) * v, 10);
    card(150, 1292, W - 300, 100, 22); icFrame(436, 1342, 40, 3); T('측정 시작', 476, 1356, `600 38px ${KO}`, dk);
  } else if (scr === 'analyze') {    // 결과 분석중
    bg('#f4f4f4'); card(110, 250, W - 220, 960, 44);
    const cx = W / 2; icFrame(cx, 500, 280, 7); st(5); g.beginPath(); g.moveTo(cx - 170, 500); g.lineTo(cx + 170, 500); g.stroke();
    T('Loading...', cx, 716, `700 28px ${NUM}`, '#2f6fd6', 'center');
    st(3, '#2f6fd6'); rr(cx - 230, 738, 460, 26, 13); g.stroke(); g.fillStyle = '#2f6fd6'; const fw = Math.max(26, 452 * clamp01(v)); rr(cx - 226, 742, fw, 18, 9); g.fill();
    T('결과 분석중 입니다..', cx, 890, `700 54px ${KO}`, '#333', 'center');
    ['파일 분석이 완료되면', '결과가 화면에 표시됩니다', '잠시만 기다려주세요'].forEach((t, i) => T(t, cx, 986 + i * 46, `400 30px ${KO}`, gr, 'center'));
  } else if (scr === 'r0') {         // 생체 신호 결과: 심박수 · 산소포화도 (혈압 카드 없음)
    bg('#ececec'); title(icFrame, '생체 신호 측정 결과');
    rcard(300, 290, icHeart, '심박수', cnt(86, v), 'Bpm', true); rcard(640, 290, icO2, '산소포화도', cnt(98, v), 'SpO2', true, true);
  } else if (scr === 'r1') {         // 피부 나이 결과
    bg('#ececec'); title(icSkin, '피부 나이 측정 결과');
    rcard(290, 270, icWave, '주름', cnt(86, v), '부분'); rcard(610, 270, icBlot, '얼룩', cnt(8641, v), '부분'); rcard(930, 270, icFace, '피부 나이', cnt(32, v), '세');
  } else {                           // 퍼스널 컬러 결과
    bg('#ececec'); title(icPal, '퍼스널 컬러 측정 결과');
    g.font = `700 64px ${NUM}`; const tw = g.measureText('Cool Summer Tone').width; card(W / 2 - tw / 2 - 22, 232, tw + 44, 92, 18); T('Cool Summer Tone', W / 2, 300, `700 64px ${NUM}`, '#3c3c3c', 'center');
    const pw = T('COLOR PALETTES', W / 2, 374, `400 32px ${NUM}`, dk, 'center'); g.fillStyle = dk; g.fillRect(W / 2 - pw / 2, 384, pw, 2);
    const PAL = [['#b7a2d8', '#eda8c2', '#d9d2e2', '#a8bde6', '#7d8ec9'], ['#a9c6e8', '#f4b3c8', '#e2e5ee', '#c8b1de', '#6d8dc0'], ['#e9a2b8', '#ceb0dc', '#e9dce6', '#b8c7ec', '#8a6db0'], ['#9fc4c6', '#e4b2d4', '#dee6e3', '#b2aede', '#6884b8']];
    PAL.forEach((p, i) => { const cx = i % 2 ? 742 : 326, cy = i < 2 ? 640 : 1040, r0 = eio(clamp01((v - i * .16) / .5));
      const dot = (x, y, rad, c, t) => { g.fillStyle = c; g.beginPath(); g.arc(cx + x, cy + y, rad * r0, 0, 7); g.fill(); if (r0 > .95) T(t, cx + x, cy + y + 7, `700 19px ${NUM}`, '#222', 'center'); };
      dot(-12, -20, 128, p[0], 'Main'); dot(122, -48, 56, p[1], 'Main'); dot(-122, 28, 70, p[2], 'Neutral'); dot(18, 82, 56, p[3], 'Minor'); dot(96, 58, 35, p[4], 'Accent'); });
  }
  g.globalAlpha = 1; gTex.needsUpdate = true;
};
// 시간에 따라 저절로 돈다: 고르기 0.8초 → 측정중 1.7초 → 분석중 0.7초 → 생체 신호 2.4초 → 피부 나이 2.4초 → 퍼스널 컬러 2.8초 → 처음부터
const VSEQ = [['choose', .8], ['measure', 1.7], ['analyze', .7], ['r0', 2.4], ['r1', 2.4], ['r2', 2.8]], VTOT = VSEQ.reduce((s, x) => s + x[1], 0);
const VS = { t0: performance.now(), scr: '', key: '', xT: -1e9 };
const visTick = (now, fixed) => {
  let el = fixed ? 3.9 : ((now - VS.t0) / 1000) % VTOT, i = 0; while (el >= VSEQ[i][1]) { el -= VSEQ[i][1]; i++; }
  const scr = VSEQ[i][0], d = VSEQ[i][1];
  let v;
  if (scr === 'choose') v = Math.round(ss(.3, .62, el) * 12) / 12;
  else if (scr === 'measure') v = Math.min(1, Math.round(el / (d - .08) * 100) / 100);
  else if (scr === 'analyze') v = Math.round(el / d * 24) / 24;
  else v = Math.round(clamp01(el / (scr === 'r2' ? .9 : .6)) * 40) / 40;
  if (scr !== VS.scr) { if (VS.scr) { gpg.drawImage(gC, 0, 0); VS.xT = now; } VS.scr = scr; }
  const a = Math.round(clamp01((now - VS.xT) / 300) * 12) / 12, key = scr + '|' + v + '|' + a;
  if (key !== VS.key) { VS.key = key; drawVision(scr, v, a); return true; }
  return false;
};
drawVision('choose', 0, 1);
if (document.fonts) document.fonts.ready.then(() => { VS.key = ''; });
{
  const wrap = document.getElementById('visionStage');
  const st = makeStage(document.getElementById('vision3d'), wrap, 4.1, 3.4, [3.8, 1.9]);
  if (st) {
    const { board, screenMat, camPos } = makeBoard();
    screenMat.map = gTex; screenMat.needsUpdate = true;
    board.position.set(0, -0.1 - (RB.BBOT + RB.BTOP) / 2 - .03, 0); board.rotation.y = 0.42; st.scene.add(board);
    // 카메라 위치에서 작은 링이 퍼지고, 측정값까지 얇은 선이 이어진다
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), ringMat);
    ring.position.copy(camPos); ring.position.z += 0.01; board.add(ring);
    const svg = document.getElementById('hudLines');
    const items = [...wrap.querySelectorAll('.hud-item')];
    const lines = items.map(() => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); svg.append(l); return l; });
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', '3'); svg.append(dot);
    const wp = new THREE.Vector3();
    const clock = new THREE.Clock();
    const loop = () => {
      requestAnimationFrame(loop);
      if (st.visible && visTick(performance.now(), reduce || capture)) st.needs = true;
      if (!st.visible && !st.needs) return;
      const t = clock.getElapsedTime();
      pmx += (ptx - pmx) * KP();
      const p = reduce || capture ? .5 : (t * .6) % 1;
      const s = 0.04 + p * 0.22; ring.scale.set(s, s, 1); ringMat.opacity = .7 * (1 - p);
      const vp = window.__vp ?? 1; // 스크롤 진행도 (site.js)
      board.rotation.y = reduce ? 0.42 : 0.42 + Math.sin(t * .4) * .03 + pmx * .25;
      st.r.render(st.scene, st.cam); st.needs = false;
      board.updateMatrixWorld(); wp.copy(camPos).applyMatrix4(board.matrixWorld).project(st.cam);
      const W = wrap.clientWidth, H = wrap.clientHeight, x = (wp.x + 1) / 2 * W, y = (1 - wp.y) / 2 * H;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      dot.setAttribute('cx', x); dot.setAttribute('cy', y);
      // 보드 몸체 네 모서리를 화면에 투영해 보드의 왼쪽·오른쪽 끝을 구한다
      let bl = Infinity, br = -Infinity;
      for (const [cx, cy] of [[-RB.BW / 2, RB.BTOP], [RB.BW / 2, RB.BTOP], [-RB.BW / 2, RB.BBOT], [RB.BW / 2, RB.BBOT]]) {
        wp.set(cx, cy, .06).applyMatrix4(board.matrixWorld).project(st.cam);
        const sx = (wp.x + 1) / 2 * W; bl = Math.min(bl, sx); br = Math.max(br, sx);
      }
      const wr = wrap.getBoundingClientRect(), focus = !!wrap.querySelector('.hud.focus');
      items.forEach((it, i) => {
        const r = it.getBoundingClientRect();
        if (!r.width) { lines[i].setAttribute('points', ''); return; }
        // 측정값에서 보드 옆면까지 가로 지시선 (보드 화면과 글자를 가로지르지 않게)
        const left = r.left - wr.left < x, ty = r.top - wr.top + 9;
        const a = left ? r.right - wr.left + 14 : r.left - wr.left - 14, b = left ? bl - 10 : br + 10;
        lines[i].setAttribute('points', `${a},${ty} ${b},${ty}`);
        const d = window.__visionD ? window.__visionD(vp, i) : 1;
        lines[i].setAttribute('pathLength', '1');
        lines[i].style.strokeDasharray = '1'; lines[i].style.strokeDashoffset = 1 - d;
        lines[i].style.stroke = it.classList.contains('hot') ? 'rgba(236,237,234,.85)' : focus ? 'rgba(236,237,234,.06)' : '';
      });
    };
    loop();
  }
  // 측정값이 주기적으로 갱신된다 (화면 예시)
  const SAMPLES = [
    { hr: '72', spo: '98', skin: '32', tone: '여름 쿨톤', room: '6' },
    { hr: '78', spo: '97', skin: '41', tone: '가을 웜톤', room: '7' },
    { hr: '66', spo: '99', skin: '27', tone: '봄 웜톤', room: '5' },
    { hr: '81', spo: '96', skin: '36', tone: '겨울 쿨톤', room: '8' }
  ];
  const units = { hr: 'bpm', spo: '%', skin: '세', room: '명' };
  let k = 0;
  if (wrap && !reduce && !capture) setInterval(() => {
    k = (k + 1) % SAMPLES.length;
    document.querySelectorAll('[data-hud]').forEach((b, j) => setTimeout(() => {
      const item = b.parentElement; item.classList.add('tick');
      setTimeout(() => {
        const key = b.dataset.hud; b.textContent = SAMPLES[k][key];
        if (units[key]) { const sm = document.createElement('small'); sm.textContent = units[key]; b.append(sm); }
        item.classList.remove('tick');
      }, 300);
    }, j * 140));
  }, 2800);
}

// 광고사업 히어로: 보드가 가운데 서서 3초마다 한 바퀴 돌며 다음 광고로 넘어간다 (makervil 3D 히어로)
{
  const wrap = document.getElementById('adStage');
  const st = makeStage(document.getElementById('ad3d'), wrap, 3.4, 2.2);
  if (st) {
    const { board, screenMat } = makeBoard();
    board.position.y = 0.04; st.scene.add(board);
    const scr = screenCtl(st, screenMat, window.__WORKS || []);
    let shown = 0, flip = null;
    if (!reduce && !capture) setInterval(() => { if (st.visible && !flip) flip = { t0: performance.now(), swapped: false }; }, 6000);
    const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const clock = new THREE.Clock();
    const loop = () => {
      requestAnimationFrame(loop);
      scr.tick();
      if (!st.visible && !st.needs) return;
      const t = clock.getElapsedTime();
      pmx += (ptx - pmx) * KP();
      let spin = 0;
      if (flip) {
        const p = Math.min(1, (performance.now() - flip.t0) / 1000);
        spin = ease(p) * Math.PI * 2;
        if (!flip.swapped && p > .5) { shown = (shown + 1) % scr.n; scr.set(shown); flip.swapped = true; }
        if (p >= 1) flip = null;
      }
      board.rotation.y = (reduce ? -0.28 : -0.28 + Math.sin(t * .5) * .03 + pmx * .4) + spin;
      st.r.render(st.scene, st.cam); st.needs = false;
    };
    loop();
  }
}
