// 스크롤 공통 (12/10). Lenis 설정은 여기 한 곳에서만 정한다.
//  - Lenis는 스크롤로 움직이는 3D·고정 장면이 있는 페이지에서만 쓴다(그 페이지가 이 파일 앞에 lenis.min.js를 넣는다). 없으면 브라우저 기본 스크롤.
//  - 휠만 보간한다(lerp .1, wheelMultiplier 1). 터치는 기본 스크롤(syncTouch 없음), 강제 스냅 없음.
//  - '움직임 줄이기' 설정이거나 주소에 ?lenis=0 이면 끈다.
//  - 갱신(lenis.raf)은 각 페이지의 프레임 루프 하나에서 부른다(Lenis → 글자층 → 3D).
//  - BScroll.y(): 모든 장면이 읽는 스크롤 값(Lenis가 있으면 lenis.scroll, 없으면 scrollY)
//  - BScroll.snap: 처음 뜰 때·뒤로 가기로 돌아왔을 때 잠깐 true. 장면은 이 동안 감쇠 없이 제자리에 바로 선다(0에서 미끄러져 오지 않게)
//  - BScroll.k(dt, λ): 프레임 속도와 무관한 감쇠 계수 1 - e^(-dt·λ). snap 동안은 1
//  - 페이지 안 #링크는 헤더 높이만큼 띄워 이동한다. 주소에 #이 붙어 들어오면 바로 그 자리에서 시작한다.
(() => {
  if (window.BScroll) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const off = /[?&]lenis=0/.test(location.search);
  const lenis = (!reduce && !off && window.Lenis) ? new Lenis({ lerp: .1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false, autoRaf: false }) : null;
  window.__lenis = lenis;

  const B = window.BScroll = {
    lenis, snap: true,
    y: () => lenis ? lenis.scroll : scrollY,
    k: (dt, lam) => B.snap ? 1 : 1 - Math.exp(-dt * lam),
    to(y, opt = {}) {
      if (lenis) lenis.scrollTo(y, opt);
      else scrollTo({ top: y, behavior: opt.immediate || reduce ? 'auto' : 'smooth' });
    }
  };

  // 처음 자리 잡기: load 뒤 잠깐까지(브라우저가 스크롤 위치를 되돌려 놓는 때), 또는 사용자가 움직이기 시작할 때까지
  let snapT = 0;
  const arm = ms => { B.snap = true; clearTimeout(snapT); snapT = setTimeout(() => { B.snap = false; }, ms); };
  const disarm = () => { clearTimeout(snapT); B.snap = false; };
  if (document.readyState === 'complete') arm(300); else addEventListener('load', () => arm(300), { once: true });
  addEventListener('pageshow', e => { if (e.persisted) arm(300); });
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(ev => addEventListener(ev, () => { if (B.snap) disarm(); }, { passive: true, capture: true }));

  // 페이지 안 #링크
  const headH = () => { const h = document.getElementById('head'); const r = h && h.querySelector('.head-row'); return r ? r.offsetHeight : h ? h.offsetHeight : 0; };
  const find = hash => { if (!hash || hash === '#') return null; try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return null; } };
  const topOf = el => Math.max(0, el.getBoundingClientRect().top + scrollY - (el.id === 'top' || el.id === 'main' ? 0 : headH()));
  B.toEl = (el, opt) => B.to(topOf(el), opt);
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    const el = find(a.getAttribute('href')); if (!el) return;
    e.preventDefault();
    B.toEl(el);
    if (location.hash !== a.getAttribute('href')) history.pushState(null, '', a.getAttribute('href'));
    // 본문 바로가기처럼 키보드로 온 경우 초점도 옮긴다
    if (!el.matches('a,button,input,select,textarea,[tabindex]')) { el.setAttribute('tabindex', '-1'); el.style.outline = 'none'; }
    el.focus({ preventScroll: true });
  });
  // 주소에 #이 붙어 들어온 경우: 바로 그 자리에서 시작(미끄러져 가지 않음). 높이가 스크립트로 정해지는 페이지가 있어 load 뒤에 한 번 더 맞춘다
  const hashGo = () => { const el = find(location.hash); if (el && !/figmacapture/.test(location.hash)) B.toEl(el, { immediate: true }); };
  if (location.hash) { document.readyState === 'loading' ? addEventListener('DOMContentLoaded', hashGo, { once: true }) : hashGo(); addEventListener('load', hashGo, { once: true }); }
  addEventListener('hashchange', () => { const el = find(location.hash); if (el) B.toEl(el, { immediate: true }); });
})();
