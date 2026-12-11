// 공통 헤더 · 전체 메뉴 · 커서 라벨 (12/10). header.css와 한 쌍.
//  헤더·전체 메뉴 마크업은 9개 페이지 HTML에 같은 내용으로 들어 있다(스크립트가 꺼져 있어도 메뉴가 보이게). 이 파일은 그 마크업에 동작만 붙인다.
//  - 메뉴 항목과 연락처는 /assets/site-config.js 값으로 찍은 것이다. 고칠 때는 그 값을 고치고 9개 페이지를 다시 찍는다.
//  - 첫 글자색은 <header class="head on-dark">의 on-dark로 정한다(어두운 첫 화면일 때).
//  - 글자색: 헤더 밑에 있는 구간의 data-head="dark|light"를 읽는다(없으면 바탕색 밝기로 짐작).
//    고정(pin) 장면처럼 한 구간 안에서 바탕이 바뀌면 그 페이지가 구간의 data-head 값을 바꿔 준다(바탕 전환의 절반 지점).
//  - 커서 라벨: data-cursor="더보기" data-cursor-icon="plus|arrow" 를 붙인 요소 위에서 뜬다. 캔버스처럼 요소로 못 나누는 곳은 BCursor.set('더보기','plus') / BCursor.set(null)
(() => {
  if (window.BHead) return;
  const doc = document, html = doc.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const head = doc.getElementById('head'), btn = doc.getElementById('menuBtn'), mnav = doc.getElementById('mnav');
  if (!head || !btn || !mnav) return;
  const its = [...mnav.querySelectorAll('.mnav-it')];
  its.forEach((el, i) => { el.style.setProperty('--i', i); el.style.setProperty('--r', its.length - 1 - i); });   // 한 줄씩 올라오는 순서(--i), 빠질 때는 아래부터(--r)
  const bgPath = mnav.querySelector('.mnav-bg path'), sc = mnav.querySelector('.mnav-sc') || mnav;

  // ── 글자색: 헤더 밑 구간의 data-head ───────────────────────────
  const lum = c => { const m = c.match(/[\d.]+/g); if (!m || (m[3] !== undefined && +m[3] < .5)) return null; return (.2126 * m[0] + .7152 * m[1] + .0722 * m[2]) / 255; };
  // 그 점에 놓인 것 가운데 맨 위부터: data-head가 있으면 그 값, 없으면 불투명한 바탕색의 밝기
  const darkAt = (x, y) => {
    for (const el of doc.elementsFromPoint(x, y)) {
      if (head.contains(el) || mnav.contains(el) || el.closest('.clabel,.intro,.pt,.bt-fb')) continue;
      for (let n = el; n && n !== html; n = n.parentElement) {
        if (n.dataset && n.dataset.head) return n.dataset.head === 'dark';
        const l = lum(getComputedStyle(n).backgroundColor);
        if (l !== null) return l < .5;
      }
    }
    const l = lum(getComputedStyle(doc.body).backgroundColor);
    return l !== null ? l < .5 : null;
  };
  let asked = false, lastT = 0;
  const check = () => {
    asked = false; lastT = performance.now();
    if (!doc.body) return;
    const y = head.firstElementChild.offsetHeight / 2, w = html.clientWidth;
    // 가운데와 양옆 세 곳 중 두 곳 이상이 어두우면 어두운 구간
    const v = [w * .2, w * .5, w * .8].map(x => darkAt(x, y)).filter(d => d !== null);
    if (v.length) head.classList.toggle('on-dark', v.filter(Boolean).length * 2 > v.length);
  };
  const ask = () => { if (asked) return; asked = true; const wait = 50 - (performance.now() - lastT); wait > 0 ? setTimeout(() => requestAnimationFrame(check), wait) : requestAnimationFrame(check); };

  // ── 내려가면 로고 + 문의하기 + 햄버거, 올라오면 전체 메뉴 ─────────
  let dirY = 0, lastY = 0, mini = false, kbd = false;
  const setMini = v => { if (v !== mini) { mini = v; head.classList.toggle('mini', v); } };
  const onScroll = () => {
    const y = Math.max(0, scrollY);
    if ((y - dirY) * (y - lastY) < 0) dirY = lastY;      // 방향이 바뀐 자리부터 28px 넘게 움직여야 바뀐다
    setMini(y <= 140 || kbd ? false : y - dirY >= 28 ? true : y - dirY <= -28 ? false : mini);
    head.classList.toggle('solid', y > 140);            // 맨 위가 아니면 헤더 줄에 바탕(header.css .solid)
    lastY = y; ask();
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', ask);
  // 키보드로 헤더 안에 들어오면 전체 메뉴
  head.addEventListener('focusin', e => { if (!head.classList.contains('open') && e.target !== btn && e.target.matches(':focus-visible')) { kbd = true; setMini(false); } });
  head.addEventListener('focusout', e => { if (!head.contains(e.relatedTarget)) kbd = false; });

  // ── 전체 메뉴 ────────────────────────────────────────────────
  let open = false, prevOverflow = '', locked = false, lastFocus = null, leaveT = 0, inerted = [];
  // 메뉴가 열려 있는 동안 뒤 화면은 읽히지도 눌리지도 않게(inert)
  const setInert = v => {
    if (v) { inerted = [...doc.body.children].filter(el => el !== head && el !== mnav && !/^(SCRIPT|STYLE|LINK)$/.test(el.tagName) && !el.inert && !el.matches('.pt,.bt-fb,.clabel')); inerted.forEach(el => { el.inert = true; }); }
    else { inerted.forEach(el => { el.inert = false; }); inerted = []; }
  };
  // 스크롤 잠금: 닫힐 때는 판이 다 걷힌 뒤에 푼다(스크롤바가 돌아오며 로고·X가 옆으로 밀리지 않게)
  const lock = () => {
    if (locked) return; locked = true;
    html.style.setProperty('--sbw', (innerWidth - html.clientWidth) + 'px');
    prevOverflow = html.style.overflow; html.style.overflow = 'hidden';
    if (window.__lenis && window.__lenis.stop) window.__lenis.stop();
  };
  const unlock = () => {
    if (!locked) return; locked = false;
    html.style.overflow = prevOverflow; html.style.removeProperty('--sbw');
    if (window.__lenis && window.__lenis.start) window.__lenis.start();
  };

  // ── 판: 화면 크기 SVG 한 장의 path를 매 프레임 다시 그린다(예전 페이지 이동 막 /assets/pagefx.js와 같은 곡선) ──
  //  아랫변 높이 edge(0 닫힘 … 100 다 덮음), 가운데가 d만큼 더 처진 비대칭 곡선. 내려올 때는 왼쪽 가운데(목록이 있는 쪽이 먼저 덮인다), 걷힐 때는 오른쪽 가운데가 처진다.
  //  처짐은 움직임 한가운데에서 가장 깊고(화면 높이의 약 23%) 출발·도착에서는 직선이다.
  const FULL = 'M-1 -1H101V101H-1Z';
  const n2 = v => Math.round(v * 100) / 100;
  const cub = (s, a, b, c, d) => { const r = 1 - s; return r * r * r * a + 3 * r * r * s * b + 3 * r * s * s * c + s * s * s * d; };
  // 강한 ease-in-out. 페이지 이동 종이(transition.css --bt-e)와 같은 결의 cubic-bezier(.66,0,.14,1)
  const ease = t => { let lo = 0, hi = 1, m = t; for (let i = 0; i < 16; i++) { m = (lo + hi) / 2; cub(m, 0, .66, .14, 1) < t ? lo = m : hi = m; } return cub(m, 0, 0, 1, 1); };
  const depth = () => 24 * Math.min(1, Math.max(.5, innerWidth / innerHeight * .8));   // 세로로 긴 화면에서는 얕게
  let edge = 0, sag = 0, flip = false, raf = 0, sweepT = 0;
  const X = () => flip ? [101, 54, 18, -1] : [101, 82, 46, -1];
  const Y = () => { const y = edge * 1.02 - 1, d = sag; return flip ? [y, y + d * 1.25, y + d * 1.3, y - d * .1] : [y - d * .1, y + d * 1.3, y + d * 1.25, y]; };
  const draw = () => {
    if (!bgPath) return;
    const x = X(), y = Y();
    bgPath.setAttribute('d', edge >= 100 ? FULL : `M-1 -1H101V${n2(y[0])}C${x[1]} ${n2(y[1])} ${x[2]} ${n2(y[2])} -1 ${n2(y[3])}Z`);
    // 글자는 판이 덮은 자리에서만 보인다(판보다 먼저 나온 글자가 뒤 화면 위에 뜨지 않게 같은 곡선으로 자른다)
    if (edge >= 100) sc.style.clipPath = '';
    else { const w = sc.clientWidth / 100 || 1, h = sc.clientHeight / 100 || 1, f = v => Math.round(v * h * 10) / 10; sc.style.clipPath = `path('M0 0H${n2(101 * w)}V${f(y[0])}C${n2(x[1] * w)} ${f(y[1])} ${n2(x[2] * w)} ${f(y[2])} ${-w} ${f(y[3])}Z')`; }
  };
  // 판 아랫변이 가로 xp(%) 자리에서 어디까지 내려와 있는지(%)
  const edgeAt = xp => {
    if (edge >= 100) return 101;
    const x = X(), y = Y(); let lo = 0, hi = 1, m = .5;
    for (let i = 0; i < 14; i++) { m = (lo + hi) / 2; cub(m, x[0], x[1], x[2], x[3]) > xp ? lo = m : hi = m; }
    return cub(m, y[0], y[1], y[2], y[3]);
  };
  // 헤더의 로고·문의하기·버튼은 판이 그 자리를 덮고 있는 동안만 검은 글자(.cov). 판이 지나가는 그 프레임에 바뀐다
  const tint = () => {
    const w = innerWidth, h = innerHeight;
    for (const el of head.querySelectorAll('.logo,.menu-btn,.nav-contact')) {
      const r = el.getBoundingClientRect();
      el.classList.toggle('cov', r.width > 0 && edge > 0 && edgeAt((r.left + r.width / 2) / w * 100) / 100 * h > r.top + r.height / 2);
    }
  };
  const sweep = (to, ms, delay, onEnd) => {
    cancelAnimationFrame(raf); clearTimeout(sweepT);
    const from = edge, dist = Math.abs(to - from) / 100;
    const fin = () => { edge = Math.max(0, to); sag = 0; draw(); tint(); if (onEnd) onEnd(); };
    if (!bgPath || ms <= 0 || dist < .001) { fin(); return; }
    const D = depth() * Math.min(1, dist), dur = ms * Math.max(.45, Math.min(1, dist)); let t0 = 0;
    const step = now => {
      if (!t0) { t0 = now; flip = to > from; }
      const t = Math.min(1, (now - t0) / dur), e = ease(t);
      edge = from + (to - from) * e; sag = D * Math.sin(Math.PI * e); draw(); tint();
      if (t < 1) raf = requestAnimationFrame(step); else fin();
    };
    sweepT = setTimeout(() => { raf = requestAnimationFrame(step); }, delay);
  };

  const items = () => [head.querySelector('.logo'), btn, ...mnav.querySelectorAll('a')];
  // instant: 움직임 없이 바로 닫는다(뒤로 가기 복귀, 화면이 넓어졌을 때)
  const setOpen = (v, refocus = true, instant = false) => {
    if (v === open) return; open = v; clearTimeout(leaveT);
    if (v) {
      lastFocus = doc.activeElement;
      lock(); sc.scrollTop = 0; setInert(true);
      mnav.classList.remove('out'); mnav.classList.add('on');
      if (reduce) sweep(100, 0, 0); else sweep(100, 650, 0);
      const first = mnav.querySelector('a'); if (first) first.focus({ preventScroll: true });   // 첫 항목으로 포커스를 옮긴다
    } else {
      setInert(false); mnav.classList.remove('on');
      const end = () => { mnav.classList.remove('out'); unlock(); };
      if (instant) sweep(0, 0, 0, end);
      else if (reduce) { cancelAnimationFrame(raf); clearTimeout(sweepT); sweepT = setTimeout(() => sweep(0, 0, 0, end), 160); }
      else {
        mnav.classList.add('out');
        sweep(-14, 500, 170, end);   // 화면 위를 조금 지나치게: 헤더 줄을 지날 때 느려지지 않는다
      }
      if (refocus) (lastFocus && lastFocus !== doc.body && doc.contains(lastFocus) ? lastFocus : btn).focus({ preventScroll: true });
    }
    head.classList.toggle('open', v);
    btn.setAttribute('aria-expanded', v); btn.setAttribute('aria-label', v ? '메뉴 닫기' : '메뉴 열기');
  };
  mnav.removeAttribute('aria-modal');   // 닫기 버튼(헤더)이 판 밖이라 aria-modal이면 스크린리더에서 닫기가 가려진다. 뒤 화면은 inert로 막는다
  btn.addEventListener('click', () => setOpen(!open));
  // 메뉴 안 링크: 다른 페이지로 가면 메뉴를 닫지 않는다(닫히는 움직임과 페이지 이동 종이가 겹쳐 두 번 번쩍이지 않게, 열린 채로 다음 페이지가 덮는다).
  //  지금 페이지를 다시 가리키면 닫기만 하고, 전화·메일·새 창은 닫는다
  const onLink = e => {
    if (!open) return;
    const a = e.target.closest('a'); if (!a) return;
    let u = null; try { u = new URL(a.href, location.href); } catch (err) {}
    const plain = !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && (!a.target || a.target === '_self');
    if (u && plain && /^https?:$/.test(u.protocol) && u.origin === location.origin) {
      if (u.pathname === location.pathname && u.search === location.search) { if (!u.hash) e.preventDefault(); setOpen(false); return; }   // 지금 페이지: 닫고 버튼으로 포커스 복귀
      clearTimeout(leaveT); leaveT = setTimeout(() => setOpen(false, false, true), 4000);   // 이동이 안 되면 닫는다
      return;
    }
    setOpen(false, false);
  };
  mnav.addEventListener('click', onLink);
  head.querySelector('.logo').addEventListener('click', onLink);
  doc.addEventListener('keydown', e => {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false); return; }
    if (e.key !== 'Tab') return;
    const f = items(), i = f.indexOf(doc.activeElement);
    e.preventDefault(); f[(i < 0 ? (e.shiftKey ? f.length - 1 : 1) : i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  });
  addEventListener('pageshow', e => { if (e.persisted) setOpen(false, false, true); });
  // 넓은 화면의 전체 헤더 상태(맨 위, 메뉴가 다 보임)로 바뀌면 닫는다
  addEventListener('resize', () => { if (open && innerWidth > 960 && scrollY <= 140) setOpen(false, false, true); else if (open) tint(); });

  const start = () => { onScroll(); check(); };
  doc.readyState === 'loading' ? doc.addEventListener('DOMContentLoaded', start, { once: true }) : start();
  addEventListener('load', ask);
  new MutationObserver(ask).observe(html, { subtree: true, attributes: true, attributeFilter: ['data-head'] });
  setInterval(ask, 500);   // 스크롤 없이 바뀌는 화면(상세 창 등)도 따라가게
  window.BHead = { el: head, refresh: ask, darkAt, close: () => setOpen(false, false) };

  // ── 커서 라벨 ────────────────────────────────────────────────
  const noop = { set() {}, clear() {} };
  if (reduce || !matchMedia('(hover: hover) and (pointer: fine)').matches) { window.BCursor = noop; return; }
  let lab = null, tx = 0, ty = 0, lx = 0, ly = 0, shown = false, run = false, forced = null, text = '', icon = '', mx = -1, my = -1, toneT = 0, snap = false;
  const OX = 16, OY = 18;
  const build = () => { lab = doc.createElement('div'); lab.className = 'clabel'; lab.setAttribute('aria-hidden', 'true'); lab.innerHTML = '<b></b><i></i>'; doc.body.appendChild(lab); };
  const place = () => { lab.style.transform = `translate3d(${lx.toFixed(1)}px,${ly.toFixed(1)}px,0)`; };
  let lT = 0;
  const loop = now => {
    if (!shown && Math.abs(tx - lx) + Math.abs(ty - ly) < .1) { run = false; lT = 0; return; }
    const k = 1 - Math.exp(-(lT ? Math.min(.1, (now - lT) / 1000) : 1 / 60) * 17.3); lT = now;   // 프레임 속도와 무관하게(60Hz에서 프레임당 .25)
    snap = false; lx += (tx - lx) * k; ly += (ty - ly) * k; place(); requestAnimationFrame(loop);
  };
  const tone = () => { toneT = performance.now(); const d = darkAt(mx, my); lab.classList.toggle('inv', !!d); };
  const show = (t, ic) => {
    if (!lab) build();
    if (t !== text) { text = t; lab.firstChild.textContent = t; }
    if (ic !== icon) { icon = ic; lab.lastChild.className = ic || 'none'; }
    if (!shown) { shown = true; snap = true; lx = tx; ly = ty; place(); tone(); lab.classList.add('on'); }
    if (!run) { run = true; requestAnimationFrame(loop); }
  };
  const hide = () => { if (shown) { shown = false; lab.classList.remove('on'); } };
  const pick = target => {
    if (open) return hide();
    const el = target && target.closest ? target.closest('[data-cursor]') : null;
    if (el) show(el.dataset.cursor, el.dataset.cursorIcon || 'plus');
    else if (forced) show(forced[0], forced[1]);
    else hide();
  };
  let lastTarget = null;
  addEventListener('pointermove', e => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY; tx = mx + OX; ty = my + OY; lastTarget = e.target;
    pick(e.target);
    if (snap) { snap = false; lx = tx; ly = ty; place(); }   // 처음 뜰 때는 화살표 옆에서 바로(이전 자리에서 미끄러져 오지 않게)
    if (shown && performance.now() - toneT > 160) tone();
  }, { passive: true });
  doc.addEventListener('pointerleave', hide);
  addEventListener('blur', hide);
  window.BCursor = {
    // 캔버스 안에서 '지금 열리는 것 위'인지 페이지가 알려 준다. text가 없으면 끈다
    set(t, ic = 'plus') { forced = t ? [t, ic] : null; if (mx >= 0) pick(lastTarget); },
    clear() { forced = null; hide(); }
  };
})();
