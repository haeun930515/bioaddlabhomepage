// 메인 첫 화면: Telha Clarke Logo Reveal (12/10). intro-tc.css와 한 쌍. index.html의 덮개(.tc·.tc-wm·.hp) 바로 뒤에서 불러 첫 그림 전에 워드마크를 짠다.
//  시간표(첫 방문, ms): 0 정보 줄 · 120~1700 워드마크 띠(두 단계 리본) · 350~2550 숫자 0→1,500(3D·글꼴이 늦으면 상승 직전에서 기다림, 최대 5초) ·
//   2600 워드마크 위로 · 2820 판 · 3350 H1 · 3450 헤더 · 4250 끝. 두 번째 방문(html.arr)은 판만 0.9초.
//  window.TC: start(cb) 시간표 시작(끝나면 cb(now)) · skip() 바로 끝 상태 · apply(y, p, H, port) 스크롤 확대(index의 frame()이 매 프레임) · rects() 자리 재기(resize 때만)
(() => {
  const html = document.documentElement;
  if (!html.classList.contains('tc-on')) return;
  const $ = id => document.getElementById(id);
  const wm = $('tcWm'), hp = $('hp'), media = hp && hp.querySelector('.hp-media'), video = hp && hp.querySelector('video'), num = $('tcN'), head = $('head'), hs = hp && hp.querySelector('.hp-s'), scrim = $('tcScrim');
  let hcEl = null;
  const src = $('logo-full');
  if (!wm || !hp || !src) { html.classList.remove('tc-on', 'tc-hero'); return; }
  const clamp01 = x => Math.min(1, Math.max(0, x)), lerp = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const FIRST = !html.classList.contains('arr');
  const PORT = matchMedia('(max-width:900px) and (orientation:portrait)');

  // ── 워드마크: #logo-full 글리프를 x 순서로 글자 10개로 묶고, 글자마다 가로 띠 3개(띠끼리 1 겹침).
  //  Telha 실측(12/10 녹화): 띠 칸은 제자리에 고정되고, 칸 안에서 글자가 세로로 이어 붙은 두 벌(간격 = 글자 높이 1.18배)이 아래에서 위로 지나간다.
  //  위 벌이 칸을 통째로 지나 위로 빠지고, 뒤따른 아래 벌이 제자리에 선다. 띠마다 길이만 달라(0.9~1.18초) 서는 동안 칸끼리 어긋나 보인다. 움직임은 intro-tc.css의 @keyframes tcRib(두 단계).
  //  글자는 왼쪽부터 45ms씩. 띠 칸(.bd)은 clip-path만, 움직이는 건 안쪽 .br의 transform 하나(합성 단계에서 돈다: 3D 모듈을 읽느라 본문 스레드가 바빠도 끊기지 않게)
  const kids = [...src.children];
  const G = [[0, 1], [5], [2, 3], [4], [6], [7], [8], [9], [10], [11]];   // 마크 · b · i · o · a · d · d · l · a · b
  const VB = [117, 220], BAND = [[120, 196], [195, 263], [262, 334]];
  const GH = 214, PER = GH * 1.18;                                   // 글자 높이(120~334) · 두 벌 사이 간격
  const PP = (PER / VB[1] * 100).toFixed(2), O = ((VB[1] - (120 - VB[0]) + PER) / VB[1] * 100 + .4).toFixed(2);   // 위 벌이 칸 아래에 막 숨어 있는 시작 자리
  // 띠는 같이 출발해 함께 올라오다가 끝에서 갈린다. 어느 띠가 늦게 서는지는 글자마다 다르다(Telha: T는 위 띠, E는 아래 띠가 늦어 잠깐 F로 보임). 고정 표, 무작위 아님
  const DU = [[900, 1150, 1000], [1100, 920, 1180], [1000, 1180, 900], [1180, 950, 1060]];
  wm.style.setProperty('--pp', `-${PP}%`); wm.style.setProperty('--y1', `${PP}%`);
  let s = '';
  G.forEach((g, gi) => { const inner = g.map(i => kids[i].outerHTML).join(''), sv = `<svg viewBox="130 117 1460 220" focusable="false">${inner}</svg>`;
    BAND.forEach((b, k) => { const t = ((b[0] - VB[0]) / VB[1] * 100).toFixed(2), bt = ((VB[0] + VB[1] - b[1]) / VB[1] * 100).toFixed(2);
      s += `<i class="bd" style="clip-path:inset(${t}% 0 ${bt}% 0)"><b class="br" style="--d:${120 + 45 * gi}ms;--du:${DU[gi % 4][k]}ms;--y0:${O}%">${sv}${sv}</b></i>`; }); });
  wm.innerHTML = s;

  // ── 영상 창: 브랜드 앞 5편을 차례로(끝나면 다음). 포스터를 먼저 띄우고, 재생이 막히면(카카오톡 인앱 등) 포스터를 2.4초마다 넘긴다
  const VIDS = ['olivey', 'tyrenol', 'celltrion', 'hana', 'cerazem'];
  let vi = 0, posterT = 0, playing = false;
  const setVid = i => { vi = i % VIDS.length; video.dataset.b = VIDS[vi]; video.poster = `/assets/video/poster/${VIDS[vi]}.webp`; video.src = `/assets/video/${VIDS[vi]}.mp4`; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (video) {
    video.muted = true; video.playsInline = true; setVid(0);
    video.addEventListener('ended', () => { setVid(vi + 1); video.play().catch(() => {}); });
  }
  const play = () => {
    if (!video || playing || reduce) return; playing = true;
    const p = video.play();
    if (p && p.catch) p.catch(() => { if (posterT) return; posterT = setInterval(() => { vi = (vi + 1) % VIDS.length; video.poster = `/assets/video/poster/${VIDS[vi]}.webp`; video.dataset.b = VIDS[vi]; }, 2400); });
  };
  // 화면 밖(3D로 넘어간 뒤)에서는 멈춘다. 3D 쪽이 같은 영상 요소를 화면 텍스처로 쓰므로 그쪽이 볼 때만 돈다
  const TC = window.TC = { video, want: true };
  TC.setPlay = on => { if (!video || reduce) return; if (on) { if (video.paused && playing) video.play().catch(() => {}); } else if (!video.paused) video.pause(); };

  // ── 자리(창 크기가 바뀔 때만 잰다)
  const R = {};
  const headRowH = () => { const r = head && head.querySelector('.head-row'); return (r && r.offsetHeight) || 76; };
  const rects = TC.rects = () => {
    const W = innerWidth, H = innerHeight, port = PORT.matches, AS = 1460 / 220;
    const side = port ? 16 : 20, px = port ? 12 : 20;
    const ww = Math.min(W - side * 2, H * .23 * AS), wh = ww / AS;
    R.W = W; R.H = H; R.port = port; R.ww = ww; R.wh = wh; R.x0 = (W - ww) / 2; R.yc = (H - wh) / 2; R.y1 = side;
    R.pt = side + wh + (port ? 12 : 24); R.px = px;
    // 헤더: 판 윗줄 가운데에 줄의 가운데가 오게
    R.hdh = headRowH(); R.ht0 = Math.round(R.pt + 30 - R.hdh / 2);
    // H1 칸 폭(넓은 화면): 영상 창 오른쪽 빈자리 안
    let mw = port ? W * .62 : Math.min(W * .39, 560);
    let my = R.pt + (port ? H * .14 : H * .24);
    const hc = hcEl = document.querySelector('#Lhero .hero-c');
    if (port && hc) { const avail = H - my - 24 - hc.offsetHeight - 28; mw = Math.max(W * .34, Math.min(mw, avail * 720 / 1020)); }
    R.mw = mw; R.mh = mw * 1020 / 720; R.mx = (W - mw) / 2; R.my = my;
    const tcw = port ? 0 : Math.max(240, Math.min(17 * 30, W / 2 - mw / 2 - 64));
    if (!port) html.style.setProperty('--tcw', tcw.toFixed(0) + 'px'); else html.style.removeProperty('--tcw');
    hp.style.setProperty('--pt', R.pt.toFixed(1) + 'px'); hp.style.setProperty('--px', px + 'px'); hp.style.setProperty('--px0', port ? '14%' : '25%');
    hp.style.setProperty('--mx', R.mx.toFixed(1) + 'px'); hp.style.setProperty('--my', R.my.toFixed(1) + 'px'); hp.style.setProperty('--mw', mw.toFixed(1) + 'px'); hp.style.setProperty('--mh', R.mh.toFixed(1) + 'px');
    wm.style.setProperty('--wmw', ww.toFixed(1) + 'px'); wm.style.setProperty('--wmh', wh.toFixed(1) + 'px');
    // 색이 바뀌는 지점: 영상 창 윗변이 헤더 줄 위로 올라오는 때(헤더) · 영상 창이 H1을 덮는 때(H1). 워드마크는 차이 섞기라 바꿀 것이 없다
    R.hHl = clamp01(1 - (R.hdh / 2) / Math.max(1, R.my - R.ht0));
    if (hc && !port) { const cx = W - 40 - tcw / 2, right0 = R.mx + mw; R.hTh = clamp01((cx - right0) / Math.max(1, W - right0)); }
    else R.hTh = clamp01(1 - ((H - 24 - (hc ? hc.offsetHeight / 2 : 60)) - (R.my + R.mh)) / Math.max(1, H - (R.my + R.mh)));
    if (port && R.my + R.mh < H - 24 - (hc ? hc.offsetHeight : 120)) R.hTh = Math.max(R.hTh, .5);
    lastKey = '';
    place();
  };
  // 시간표 동안의 워드마크·헤더 자리(transform·top). 스크롤 구간에서는 apply가 덮어쓴다
  const wmAt = (x, y, k) => { wm.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${k.toFixed(5)})`; };
  let lifted = !FIRST, live = false, lastKey = '';
  const place = () => {
    if (live) { apply(TC._y || 0, TC._p || 0, 0, 0, true); return; }
    wmAt(R.x0, lifted ? R.y1 : R.yc, 1);
    if (head) head.style.top = R.ht0 + 'px';
  };

  // ── 스크롤 확대: 0 → 24vh(세로 화면 30svh). h = clamp01(y / 그 길이)
  const tog = (c, v) => { if (html.classList.contains(c) !== v) html.classList.toggle(c, v); };
  const apply = TC.apply = (y, p, H, port, force) => {
    TC._y = y; TC._p = p;
    if (!html.classList.contains('tc-done')) return;
    if (!live) { live = true; html.classList.add('tc-live'); }
    const st = html.classList.contains('static');
    const Hs = H || R.H, D = (R.port ? .3 : .24) * Hs, h = clamp01(y / D);
    const o = st ? 1 : 1 - ss(.03, .05, p);
    const key = h.toFixed(4) + '|' + o.toFixed(3) + '|' + p.toFixed(4);
    if (key === lastKey && !force) return; lastKey = key;
    const past = h >= 1;
    tog('tc-hero', !past); tog('tc-past', past);
    tog('tc-hl', h >= R.hHl); tog('tc-th', h >= R.hTh);
    tog('tc-bare', p < .2 && !st);
    tog('tc-gone', o <= .001);
    // 판 여백 → 0, 영상 창 → 화면 전체(움직임 줄이기 판은 그대로 서 있고 페이지와 함께 올라간다)
    if (!st) {
      const k = 1 - h;
      hp.style.clipPath = `inset(${(R.pt * k).toFixed(1)}px ${(R.px * k).toFixed(1)}px 0 ${(R.px * k).toFixed(1)}px)`;
      const ms = media.style; ms.left = (R.mx * k).toFixed(1) + 'px'; ms.top = (R.my * k).toFixed(1) + 'px'; ms.width = lerp(R.mw, R.W, h).toFixed(1) + 'px'; ms.height = lerp(R.mh, R.H, h).toFixed(1) + 'px';
      hp.style.opacity = o >= .999 ? '' : o.toFixed(3);
    }
    if (hs) hs.style.setProperty('--so', (1 - ss(0, .3, h)).toFixed(3));
    // 세로 화면: 영상이 화면을 채우면 H1이 광고 영상의 아래쪽 글자 위에 겹쳐 읽히지 않는다 → 영상이 커지는 동안 H1을 걷는다(HTML에는 그대로)
    if (hcEl && R.port && !st) { const v = 1 - ss(.45, .85, h), t = v >= .999 ? '' : v.toFixed(3); if (hcEl.__o !== t) { hcEl.__o = t; hcEl.style.opacity = t; } }
    else if (hcEl && hcEl.__o) { hcEl.__o = ''; hcEl.style.opacity = ''; }
    if (scrim) { const v = st ? 0 : ss(R.hHl - .12, 1, h) * (1 - ss(.055, .115, p)); const t = v < .001 ? '' : v.toFixed(3); if (scrim.__o !== t) { scrim.__o = t; scrim.style.opacity = t; } }
    // 워드마크(Telha 실측): 줄지 않고 판 윗변에 밀려 그대로 위로 빠지며 옅어진다. 판 윗변과 같은 만큼 올라가므로 영상 위에 겹치지 않는다
    //  (전에는 헤더 로고 자리로 줄였는데, 차이 섞기 글자가 분홍 광고 위를 지나며 초록빛으로 뒤집혀 보였다). 헤더 로고는 끝 무렵 따로 나타난다
    if (!past) { wmAt(R.x0, R.y1 - R.pt * h, 1); const v = 1 - ss(0, .7, h), t = v >= .999 ? '' : v.toFixed(3); if (wm.__o !== t) { wm.__o = t; wm.style.opacity = t; } }
    if (head) { const v = past ? '' : ss(.55, 1, h).toFixed(3); if (head.__lo !== v) { head.__lo = v; head.style.setProperty('--tclo', v); } }
    if (head) head.style.top = past ? '' : (R.ht0 * (1 - h)).toFixed(1) + 'px';
  };

  // ── 시간표
  const STEPS = FIRST
    ? [[0, 'tc-a'], [2600, 'tc-lift'], [2820, 'tc-panel'], [3350, 'tc-text'], [3450, 'tc-head'], [4250, 'end']]   // 상승 뒤 판 +220ms·H1 +750·헤더 +850(Telha 실측)
    : [[0, 'tc-a'], [0, 'tc-lift'], [0, 'tc-panel'], [300, 'tc-text'], [500, 'tc-head'], [900, 'end']];
  const CURVE = [[0, 0], [.11, .2], [.2, .52], [.33, .82], [.49, .94], [.61, .97], [.74, .99], [1, 1]];
  const curve = t => { if (t <= 0) return 0; if (t >= 1) return 1; for (let i = 1; i < CURVE.length; i++) if (t <= CURVE[i][0]) { const a = CURVE[i - 1], b = CURVE[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return 1; };
  // 3D 준비는 워드마크 상승 직전(2600)에서 기다린다(최대 5초). 3D 준비를 띠 조립 뒤(1.5초~)로 미뤘으므로 1,482에서 기다리면 거의 늘 0.5초쯤 서서
  //  Telha보다 정지가 길어졌다(12/10 녹화). 숫자는 1,500까지 다 센 뒤 Telha처럼 100%에서 멈춰 있다가 올라간다
  const HOLD = 2599;
  let fontsOk = false; (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fontsOk = true; });
  const N4 = () => window.N4 || {};
  const ready = () => fontsOk && N4().ready && (N4().gl || html.classList.contains('static'));
  let cb = null, done = false, si = 0, vt = 0, last = 0, born = 0, shown = -1, raf = 0;
  const setNum = n => { if (n !== shown && num) { shown = n; num.textContent = n.toLocaleString('en-US'); } };
  const step = now => {
    if (done) return;
    if (!born) { born = now; last = now; }
    const dt = now - last; last = now;   // 실제 시간을 따른다(3D 모듈을 받느라 긴 프레임이 있어도 시간표가 밀리지 않게). 멈추는 건 아래 상승 직전 기다림뿐
    let nv = vt + dt;
    if (FIRST && nv > HOLD && vt <= HOLD + 1 && !ready() && now - born < 5000) nv = Math.min(nv, HOLD);
    vt = nv;
    if (FIRST) setNum(Math.round(1500 * curve((vt - 350) / 2200)));
    while (si < STEPS.length && vt >= STEPS[si][0]) {
      const c = STEPS[si++][1];
      if (c === 'end') return end(now, false);
      html.classList.add(c);
      if (c === 'tc-lift') { lifted = true; wmAt(R.x0, R.y1, 1); }
      if (c === 'tc-panel') play();
    }
    raf = requestAnimationFrame(step);
  };
  const end = (now, skip) => {
    if (done) return; done = true; cancelAnimationFrame(raf);
    if (skip) html.classList.add('tc-skip');
    html.classList.add('tc-a', 'tc-lift', 'tc-panel', 'tc-text', 'tc-head', 'tc-done');
    lifted = true; setNum(1500); play();
    if (skip) { wmAt(R.x0, R.y1, 1); requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('tc-skip'))); }
    apply(TC._y || scrollY, TC._p || 0, 0, 0, true);
    if (cb) { const c = cb; cb = null; c(now, skip); }
  };
  // 시간표는 이 파일이 읽히자마자(첫 그림 직후) 시작한다(맨 아래). 본문 스크립트는 TC.start로 끝 알림(finish)만 건다
  // 띠 조립 동안(첫 방문 1.5초까지, 마지막 띠가 2px 안으로 들어온 때)은 3D 셰이더 미리 짜기(warm)를 미룬다: GPU가 셰이더를 짜는 0.3~0.4초 동안 합성 프레임까지 멈춰 띠가 끊겼다(12/10 녹화).
  //  띠가 선 뒤 상승(2.6초)까지는 숫자만 움직이므로 이 사이에 짜면 띠·판은 멈추지 않는다(숫자 끝자리만 잠깐 건너뜀)
  TC.busy = () => !done && FIRST && vt < 1500;
  TC.start = f => { if (done) return f(performance.now(), true); cb = f; };
  TC.skip = () => end(performance.now(), true);
  // 스크립트가 어디선가 멈춰도 10초 뒤엔 반드시 끝 상태(지침서 예외 5)
  setTimeout(() => { if (!done) end(performance.now(), true); }, 10000);

  rects();
  addEventListener('resize', () => { rects(); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(rects);
  addEventListener('load', rects);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', rects, { once: true });
  if (PORT.addEventListener) PORT.addEventListener('change', rects);
  if (html.classList.contains('tc-done') || reduce) end(performance.now(), true);
  else requestAnimationFrame(() => requestAnimationFrame(now => { if (scrollY > 40) return end(now, true); raf = requestAnimationFrame(step); }));   // 첫 그림이 나간 다음 프레임부터(처음 자리에서 움직임이 보이게)
})();
