import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const hero = document.querySelector('.hero');
const canvas = document.getElementById('mark3d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    mx += (tx - mx) * .05; my += (ty - my) * .05;
    const sp = Math.min(1, scrollY / innerHeight);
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
// 실제 설치 보드처럼 흰 몸체 + 위쪽 세로 화면 + 상단 카메라 + 받침
const makeBoard = () => {
  const SW = 1.04, SH = SW * 736 / 520;
  // 금속성·광택을 낮춘다: 반짝이면 주변 환경의 어두운 면이 몸체 아래쪽에 검은 띠처럼 비친다
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xeceeed, metalness: 0.05, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.45 });
  const darkMat = new THREE.MeshPhysicalMaterial({ color: 0x111312, metalness: 0.5, roughness: 0.25 });
  const board = new THREE.Group();
  board.add(new THREE.Mesh(new RoundedBoxGeometry(1.24, 2.46, 0.11, 6, 0.05), bodyMat));
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(SW + 0.06, SH + 0.06, 0.02, 4, 0.02), darkMat);
  bezel.position.set(0, 0.42, 0.055); board.add(bezel);
  const screenMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), screenMat);
  screen.position.set(0, 0.42, 0.067); board.add(screen);
  const camDot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 24), darkMat);
  camDot.rotation.x = Math.PI / 2; camDot.position.set(0, 1.16, 0.058); board.add(camDot);
  const foot = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.06, 0.5, 4, 0.03), bodyMat);
  foot.position.set(0, -1.26, 0); board.add(foot);
  return { board, screenMat, camPos: new THREE.Vector3(0, 1.16, 0.07) };
};
const makeStage = (canvasEl, wrapEl, fitH, fitW) => {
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
    cam.position.set(0, 0.05, Math.max(fitH / 2 / f, fitW / 2 / (f * cam.aspect)));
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
      pmx += (ptx - pmx) * .05;
      let spin = 0;
      if (flip) {
        const p = Math.min(1, (performance.now() - flip.t0) / 900);
        spin = ease(p) * Math.PI * 2;
        if (!flip.swapped && p > .5) { shown = target; setScreen(shown); flip.swapped = true; }
        if (p >= 1) { flip = null; if (target !== shown) startFlip(); }
      }
      board.rotation.y = (reduce ? -0.32 : -0.32 + Math.sin(t * .5) * .1 + pmx * .35) + spin;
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
      pmx += (ptx - pmx) * .05;
      let spin = 0;
      if (flip) {
        const p = Math.min(1, (performance.now() - flip.t0) / 900);
        spin = ease(p) * Math.PI * 2;
        if (!flip.swapped && p > .5) { swap(); flip.swapped = true; }
        if (p >= 1) { flip = null; start(); }
      }
      board.rotation.y = (reduce ? -0.32 : -0.32 + Math.sin(t * .5) * .1 + pmx * .35) + spin;
      board.rotation.x = reduce ? 0 : Math.sin(t * .35) * .02;
      st.r.render(st.scene, st.cam); st.needs = false;
    };
    loop();
  }
}

// VISION: 보드 카메라에서 스캔 빛이 앞으로 퍼지고, 스캔 띠가 반복해서 지나간다
{
  const wrap = document.getElementById('visionStage');
  const st = makeStage(document.getElementById('vision3d'), wrap, 4.1, 3.4);
  if (st) {
    const { board, screenMat, camPos } = makeBoard();
    const scr = screenCtl(st, screenMat, [{ img: '/assets/img/work-oliveyoung.webp', vid: '/assets/video/olivey.mp4' }]);
    board.position.set(0, -0.1, 0); board.rotation.y = 0.42; st.scene.add(board);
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
      scr.tick();
      if (!st.visible && !st.needs) return;
      const t = clock.getElapsedTime();
      pmx += (ptx - pmx) * .05;
      const p = reduce || capture ? .5 : (t * .6) % 1;
      const s = 0.04 + p * 0.22; ring.scale.set(s, s, 1); ringMat.opacity = .7 * (1 - p);
      const vp = window.__vp ?? 1; // 스크롤 진행도 (site.js)
      board.rotation.y = reduce ? 0.42 : 0.42 + Math.sin(t * .4) * .06 + pmx * .25;
      st.r.render(st.scene, st.cam); st.needs = false;
      board.updateMatrixWorld(); wp.copy(camPos).applyMatrix4(board.matrixWorld).project(st.cam);
      const W = wrap.clientWidth, H = wrap.clientHeight, x = (wp.x + 1) / 2 * W, y = (1 - wp.y) / 2 * H;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      dot.setAttribute('cx', x); dot.setAttribute('cy', y);
      // 보드 몸체 네 모서리를 화면에 투영해 보드의 왼쪽·오른쪽 끝을 구한다
      let bl = Infinity, br = -Infinity;
      for (const [cx, cy] of [[-.62, 1.23], [.62, 1.23], [-.62, -1.23], [.62, -1.23]]) {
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
      pmx += (ptx - pmx) * .05;
      let spin = 0;
      if (flip) {
        const p = Math.min(1, (performance.now() - flip.t0) / 1000);
        spin = ease(p) * Math.PI * 2;
        if (!flip.swapped && p > .5) { shown = (shown + 1) % scr.n; scr.set(shown); flip.swapped = true; }
        if (p >= 1) flip = null;
      }
      board.rotation.y = (reduce ? -0.28 : -0.28 + Math.sin(t * .5) * .08 + pmx * .4) + spin;
      st.r.render(st.scene, st.cam); st.needs = false;
    };
    loop();
  }
}
