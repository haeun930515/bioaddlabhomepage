// 페이지 이동 연출(crz.studio를 프레임 단위로 맞춤, 12/1):
//  링크를 누르면 검은 막이 아래에서 빠르게(약 0.55초) 올라와 덮는다. 윗변은 한쪽(왼쪽 가운데)이 더 높이 솟은 비대칭 곡선이고, 곡선 모양을 유지한 채 올라간다.
//  덮이면 왼쪽 아래에 갈 페이지 영문 이름이 아래에서 올라온다 → 새 페이지에서 이름이 먼저 빠지고, 막이 아랫변(오른쪽 가운데가 더 처진 곡선)을 그리며 빠르게 걷힌다.
//  막은 화면 크기 SVG 한 장의 path를 매 프레임 다시 그려 움직인다(큰 둥근 상자를 늘이고 줄이는 것보다 부드럽다).
//  <head>에서 바로 불러야 새 페이지가 막 없이 한 번 번쩍이지 않는다.
(() => {
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;   // 움직임 줄이기: 이동 연출만 끄고 헤더 색은 그대로
  const KEY = 'bal-pt';
  // 시안(about.html)과 Next(/about) 주소 모두 같은 이름으로. 이동 중에 뜨는 이름은 영문
  const NAMES = {
    '': 'bioadd lab', index: 'bioadd lab', about: 'About', advertising: 'Advertising', hospital: 'Hospital',
    ai: 'AI Search', 'ai-vision': 'Vision AI', works: 'Works', websites: 'Websites', contact: 'Contact'
  };
  const file = u => u.pathname.replace(/\/+$/, '').split('/').pop().replace(/\.html$/, '');
  // 첫 화면이 검정인 페이지로 갈 때는 막을 밝게(검은 첫 화면 위에서 막이 걷히는 게 보이도록, 12/1)
  const DARK = new Set(['advertising', 'hospital', 'ai', 'ai-vision', 'contact']);
  const D = 26;                                   // 곡선 깊이(화면 높이의 %)
  const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // 빠르게 가속했다가 감속
  // 올라오는 막: 윗변 y = base(가장자리), 왼쪽 가운데가 D만큼 솟음
  const upPath = base => `M0 100 L0 ${base} C 18 ${base - D * 1.25} 52 ${base - D * 1.3} 100 ${base + D * .12} L100 100 Z`;
  // 걷히는 막: 아랫변 y = base, 오른쪽 가운데가 D만큼 처짐
  const downPath = base => `M0 0 L100 0 L100 ${base - D * .1} C 82 ${base + D * 1.3} 46 ${base + D * 1.25} 0 ${base} Z`;
  const run = (ms, f) => new Promise(res => { const t0 = performance.now(); const step = now => { const t = Math.min(1, (now - t0) / ms); f(io(t)); t < 1 ? requestAnimationFrame(step) : res(); }; requestAnimationFrame(step); });

  let arriving = null;
  let ptTone = 'dark';
  try { arriving = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); if (arriving != null && arriving.includes('|')) [arriving, ptTone] = arriving.split('|'); if (arriving != null) { sessionStorage.setItem('bal-intro', '1'); sessionStorage.setItem('bal-intro-seen', '1'); } } catch (e) {}

  const LABEL = 'position:fixed;left:clamp(16px,2.8vw,40px);bottom:clamp(19px,3.1vw,45px);color:#ecedea;font:500 clamp(28px,2.8vw,40px)/1.15 "Archivo",system-ui,sans-serif;font-stretch:112%;letter-spacing:-.035em';
  const css = document.createElement('style');
  css.textContent = `
html.pt-in{overflow:hidden}
html.pt-in::after{content:"";position:fixed;inset:0;z-index:399;background:#0c0d0d}
html.pt-in::before{content:attr(data-pt);${LABEL};z-index:401;padding-bottom:.08em}
html.pt-in[data-pt-tone=light]::after{background:#ecedea}
html.pt-in[data-pt-tone=light]::before{color:#0c0d0d}
html.pt-in [data-enter]>span,html.pt-in .fade-enter{animation-play-state:paused}
.pt{position:fixed;inset:0;z-index:400;pointer-events:none}
.pt.hold{pointer-events:auto}
.pt svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.pt path{fill:#0c0d0d}
.pt.light path{fill:#ecedea}
.pt.light svg{filter:drop-shadow(0 -10px 28px rgba(12,13,13,.16))}
.pt.light b{color:#0c0d0d}
.pt b{${LABEL};overflow:hidden;padding-bottom:.08em}
.pt b span{display:block;transform:translateY(110%)}`;
  document.head.append(css);

  const build = (name, t) => {
    const box = document.createElement('div'); box.className = 'pt hold' + (t === 'light' ? ' light' : ''); box.setAttribute('aria-hidden', 'true');
    box.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path/></svg><b><span></span></b>`;
    box.querySelector('span').textContent = name;
    document.body.append(box);
    return { box, path: box.querySelector('path'), label: box.querySelector('span') };
  };

  // 새 페이지에 도착: 덮인 채로 시작 → 이름이 위로 빠지고 → 막이 걷힌다
  if (arriving != null && !reduce) {
    html.dataset.pt = arriving; html.dataset.ptTone = ptTone; html.classList.add('pt-in');   // 새 문서가 그려지기 전부터 막과 이름
    const go = async () => {
      const { box, path, label } = build(arriving, ptTone);
      path.setAttribute('d', downPath(100 + D * 1.4)); label.style.transform = 'none';
      html.classList.remove('pt-in');
      await new Promise(r => setTimeout(r, 260));
      label.animate([{ transform: 'none' }, { transform: 'translateY(-110%)' }], { duration: 380, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
      await new Promise(r => setTimeout(r, 180));
      setTimeout(() => box.classList.remove('hold'), 250);
      await run(720, t => path.setAttribute('d', downPath(100 + D * 1.4 - t * (100 + D * 2.8))));
      box.remove();
    };
    document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go, { once: true }) : go();
  }

  // 헤더 글자색·하위메뉴는 /_shared/header.js로 옮겼다(12/10)

  // 뒤로 가기로 캐시된 페이지가 돌아오면 덮여 있던 막을 치운다
  addEventListener('pageshow', e => { if (e.persisted) { html.classList.remove('pt-in'); document.querySelectorAll('.pt').forEach(n => n.remove()); leaving = false; } });

  let leaving = false;
  document.addEventListener('click', e => {
    if (window.__bt) return;   // 새 이동 연출(/_shared/transition.js, 종이 한 장)이 있으면 그쪽에 맡긴다
    if (reduce || leaving || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target && a.target !== '_self' || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !(file(u) in NAMES)) return;
    // 같은 페이지 안의 이동(#…)은 그대로 둔다
    if (u.pathname === location.pathname && u.search === location.search) return;
    e.preventDefault(); leaving = true;
    const name = NAMES[file(u)], t = DARK.has(file(u)) ? 'light' : 'dark';
    try { sessionStorage.setItem(KEY, name + '|' + t); } catch (err) { location.href = u.href; return; }
    const { path, label } = build(name, t);
    path.setAttribute('d', upPath(100 + D * 1.35));
    run(640, t => path.setAttribute('d', upPath(100 + D * 1.35 - t * (100 + D * 1.5)))).then(() => {
      label.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
      setTimeout(() => { location.href = u.href; }, 380);
    });
  }, true);
})();
