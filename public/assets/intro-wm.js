// 메인 첫 화면(기본, 12/11): 워드마크 띠 조립 → 헤더 로고 자리로 → 크롬 3D 로고 히어로. intro-wm.css와 한 쌍. index.html의 덮개(.wmi·.wm-w) 바로 뒤에서 불러 첫 그림 전에 워드마크를 짠다.
//  띠 조립의 값(띠 3개·두 벌·길이 표·곡선)은 Telha Clarke 녹화 실측을 옮긴 /assets/intro-tc.js와 같다. 그 뒤가 다르다: 밝은 판 대신 크롬 히어로로 바로 간다.
//  시간표(첫 방문, ms): 0 띠 조립(글자마다 30ms씩, 띠 0.9~1.18초) · 900 3D 준비 시작(busy 끝) · 1200 상승(3D·글꼴이 늦으면 여기서 기다림, 최대 4초) ·
//   +320 덮개 걷힘 + 히어로 등장(본문 finish) · +800 헤더 로고로 바뀜(끝). 합 2초 남짓.
//  window.WM: start(cb) 히어로를 낼 때 cb(now, skip) · skip() 바로 끝 상태 · busy() 띠가 크게 움직이는 동안 true(3D 준비를 미룬다)
(() => {
  const html = document.documentElement;
  if (!html.classList.contains('wm-on')) return;
  const $ = id => document.getElementById(id);
  const wm = $('wmW'), src = $('logo-full'), head = $('head');
  if (!wm || !src) { html.classList.remove('wm-on'); return; }

  // ── 워드마크: #logo-full 글리프를 글자 10개로 묶고, 글자마다 가로 띠 3개. 띠 칸(.bd)은 clip-path만, 움직이는 건 안쪽 .br의 transform 하나(합성 단계에서 돈다)
  const kids = [...src.children];
  const G = [[0, 1], [5], [2, 3], [4], [6], [7], [8], [9], [10], [11]];   // 마크 · b · i · o · a · d · d · l · a · b
  const VB = [117, 220], BAND = [[120, 196], [195, 263], [262, 334]], AS = 1460 / 220;
  const PER = 214 * 1.18;                                            // 두 벌 사이 간격(글자 높이의 1.18배)
  const PP = (PER / VB[1] * 100).toFixed(2), O = ((VB[1] - (120 - VB[0]) + PER) / VB[1] * 100 + .4).toFixed(2);
  const DU = [[900, 1150, 1000], [1100, 920, 1180], [1000, 1180, 900], [1180, 950, 1060]];   // 어느 띠가 늦게 서는지는 글자마다 다르다(고정 표)
  const D0 = 40, DG = 30;
  wm.style.setProperty('--pp', `-${PP}%`); wm.style.setProperty('--y1', `${PP}%`);
  let s = '';
  G.forEach((g, gi) => { const inner = g.map(i => kids[i].outerHTML).join(''), sv = `<svg viewBox="130 117 1460 220" focusable="false">${inner}</svg>`;
    BAND.forEach((b, k) => { const t = ((b[0] - VB[0]) / VB[1] * 100).toFixed(2), bt = ((VB[0] + VB[1] - b[1]) / VB[1] * 100).toFixed(2);
      s += `<i class="bd" style="clip-path:inset(${t}% 0 ${bt}% 0)"><b class="br" style="--d:${D0 + DG * gi}ms;--du:${DU[gi % 4][k]}ms;--y0:${O}%">${sv}${sv}</b></i>`; }); });
  wm.innerHTML = s;

  // ── 자리: 가운데(가로 여백 20/16px, 높이는 화면의 23%까지) → 헤더 로고(viewBox 130 120 1460 214)와 글자가 정확히 겹치는 자리
  const R = {};
  const at = (x, y, k) => { wm.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${k.toFixed(5)})`; };
  const rects = () => {
    const W = innerWidth, H = innerHeight, side = W <= 900 && H > W ? 16 : 20;
    const ww = Math.min(W - side * 2, H * .23 * AS), wh = ww / AS;
    R.ww = ww; R.x0 = (W - ww) / 2; R.y0 = (H - wh) / 2;
    wm.style.setProperty('--wmw', ww.toFixed(1) + 'px'); wm.style.setProperty('--wmh', wh.toFixed(1) + 'px');
    const lg = head && head.querySelector('.logo svg'), b = lg && lg.getBoundingClientRect();
    if (b && b.width > 4) { const u = Math.min(b.width / 1460, b.height / 214);
      const dp = devicePixelRatio || 1;
      R.k1 = u * 1460 / ww; R.x1 = Math.round((b.left + (b.width - u * 1460) / 2) * dp) / dp;   // 헤더 로고는 화소에 맞춰 그려진다(가운데 정렬이라 .5px에 걸릴 때)
      R.y1 = b.top + (b.height - u * 214) / 2 - 3 * u; }
    else { R.k1 = 146 / ww; R.x1 = (W - 146) / 2; R.y1 = 27; }
    if (lifted) at(R.x1, R.y1, R.k1); else at(R.x0, R.y0, 1);
  };

  // ── 시간표
  const T_BUSY = 900, T_LIFT = 1200, LIFT = 800, T_REV = 320, WAIT = 4000;
  wm.style.setProperty('--lift', LIFT + 'ms');
  let fontsOk = false; (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fontsOk = true; });
  const N4 = () => window.N4 || {};
  const ready = () => fontsOk && N4().ready;
  let cb = null, cbDone = false, done = false, lifted = false, raf = 0, born = 0, liftAt = 0, rev = false;
  const fire = (now, skip) => { if (cbDone || !cb) return; cbDone = true; cb(now, skip); };
  const step = now => {
    if (done) return;
    if (!born) born = now;
    const vt = now - born;
    if (!lifted && vt >= T_LIFT && (ready() || vt >= WAIT)) { lifted = true; liftAt = now; rects(); html.classList.add('wm-lift'); }
    if (lifted && !rev && now - liftAt >= T_REV) { rev = true; html.classList.add('wm-rev'); fire(now, false); }
    if (lifted && now - liftAt >= LIFT + 34) return end(now, false);
    raf = requestAnimationFrame(step);
  };
  const end = (now, skip) => {
    if (done) return; done = true; cancelAnimationFrame(raf);
    if (skip) html.classList.add('wm-skip');
    html.classList.add('wm-a', 'wm-lift', 'wm-rev', 'wm-head');
    setTimeout(() => { html.classList.add('wm-done'); html.classList.remove('wm-skip'); }, skip ? 60 : 500);
    fire(now, skip);
  };
  const WM = window.WM = {};
  WM.busy = () => !done && (!born || performance.now() - born < T_BUSY);
  WM.start = f => { cb = f; if (done) fire(performance.now(), true); else if (rev) fire(performance.now(), false); };
  WM.skip = () => end(performance.now(), true);
  setTimeout(() => { if (!done) end(performance.now(), true); }, 10000);   // 어디선가 멈춰도 10초 뒤엔 반드시 끝 상태(지침서 예외 5)

  rects();
  addEventListener('resize', () => { if (!done) rects(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { if (!lifted) rects(); }, { once: true });
  if (html.classList.contains('wm-done')) end(performance.now(), true);
  else requestAnimationFrame(() => requestAnimationFrame(now => { if (scrollY > 40) return end(now, true); html.classList.add('wm-a'); raf = requestAnimationFrame(step); }));   // 첫 그림이 나간 다음 프레임부터
})();
