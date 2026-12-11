// 페이지 이동 연출 "종이 한 장" (12/10). transition.css와 한 쌍. <head>에서 바로 불러야 한다(pagereveal을 놓치지 않게).
//  1) 시안끼리 이동할 때: 헤더는 그대로, 다음 페이지가 자기 바탕색 종이 한 장으로 아래에서 올라와 덮는다
//  2) 저장소 페이지(about.html 등)를 가리키는 링크를 시안 파일로 돌려 준다(site.js가 그려 넣는 헤더·푸터도 포함)
(() => {
  window.__bt = true;   // /assets/pagefx.js의 예전 검은 막 이동을 끈다
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HERE = new URL('../', document.currentScript.src);          // …/메인시안/
  const MAP = { index: 'index', about: 'about', hospital: 'hospital', advertising: 'advertising', ai: 'ai', 'ai-vision': 'ai-vision', works: 'works', websites: 'websites', contact: 'contact' };
  const LIGHT = new Set(['works', 'websites', 'contact']);  // 첫 화면이 밝은(크림) 페이지. 나머지는 검정
  const DRAFTS = new Set([...Object.values(MAP), '']);
  const file = u => decodeURIComponent(u.pathname).replace(/\/+$/, '').split('/').pop().replace(/\.html$/, '');
  const light = LIGHT.has(file(location));
  const KEY = 'bt-arrive';
  let forceFb = false; try { forceFb = localStorage.getItem('bt-mode') === 'fallback'; } catch (e) {}   // 확인용: 덮개 방식 강제
  const VT = !forceFb && 'onpagereveal' in window && !!document.startViewTransition;

  // ── 링크 돌리기 ─────────────────────────────────────────────
  const fix = a => {
    const raw = a.getAttribute('href'); if (!raw || raw[0] === '#' || a.classList.contains('skip')) return;
    let u; try { u = new URL(a.href, location.href); } catch (e) { return; }
    if (u.origin !== location.origin || !/\.html$/.test(u.pathname)) return;
    const f = file(u); if (!(f in MAP)) return;
    a.setAttribute('href', new URL(MAP[f] + '.html', HERE).pathname + u.search + u.hash);
  };
  const fixAll = () => document.querySelectorAll('a[href]').forEach(fix);
  document.addEventListener('DOMContentLoaded', fixAll); addEventListener('load', fixAll);
  // 나중에 그려진 링크도 누르는 순간 돌린다(저장소 pagefx.js가 먼저 잡기 전에: window 캡처 단계)
  for (const t of ['pointerdown', 'click', 'auxclick']) addEventListener(t, e => { const a = e.target.closest && e.target.closest('a[href]'); if (a) fix(a); }, true);

  // ── 1) 문서 사이 View Transition ────────────────────────────
  const clean = () => html.classList.remove('bt-in', 'bt-light', 'bt-keep');
  addEventListener('pagereveal', e => {
    clean();
    if (!e.viewTransition) return;
    if (reduce || forceFb) { e.viewTransition.ready.catch(() => {}); e.viewTransition.finished.catch(() => {}); e.viewTransition.skipTransition(); return; }
    html.classList.add('bt-in'); if (light) html.classList.add('bt-light');
    // 검정 페이지에서 크림 페이지로 갈 때는 지금 페이지를 흐리지 않는다(검정이 크림 쪽으로 바래면 탁한 회색이 된다)
    try { if (light && !LIGHT.has(file(new URL(navigation.activation.from.url)))) html.classList.add('bt-keep'); } catch (err) {}
    e.viewTransition.ready.catch(() => {});
    e.viewTransition.finished.then(clean, clean);
    setTimeout(clean, 2500);
  });

  // ── 2) 덮개 방식(View Transition이 없을 때) ──────────────────
  let arrive = null; try { arrive = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {}
  const lift = () => { html.classList.add('bt-lift'); setTimeout(() => html.classList.remove('bt-cover', 'bt-lift', 'light'), 420); };
  if (arrive && !reduce && !VT) {
    html.classList.add('bt-cover'); if (light) html.classList.add('light');
    let done = false; const go = () => { if (done) return; done = true; requestAnimationFrame(() => requestAnimationFrame(lift)); };
    document.addEventListener('DOMContentLoaded', () => setTimeout(go, 40)); setTimeout(go, 1200);
  }
  let leaving = false, fb = null;
  const reset = () => { if (fb) fb.remove(); fb = null; leaving = false; };
  const leave = href => {
    leaving = true;
    fb = document.createElement('div'); fb.className = 'bt-fb' + (LIGHT.has(file(new URL(href, location.href))) ? ' light' : ''); fb.setAttribute('aria-hidden', 'true');
    document.body.append(fb);
    setTimeout(() => { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} location.href = href; }, 600);
    setTimeout(reset, 5000);                                           // 이동이 안 되면 덮개를 치운다
  };
  addEventListener('click', e => {
    if (VT || reduce || leaving || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    let u; try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (u.origin !== location.origin || !DRAFTS.has(file(u))) return;
    if (u.pathname === location.pathname && u.search === location.search) return;   // 같은 페이지 안(#…)
    e.preventDefault(); leave(u.href);
  });
  // 뒤로 가기로 캐시된 페이지가 돌아오면 남은 것을 치운다
  addEventListener('pageshow', e => { if (e.persisted) { reset(); html.classList.remove('bt-cover', 'bt-lift', 'light'); } });
  addEventListener('pagehide', clean);
})();
