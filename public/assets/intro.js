// 첫 화면 인트로(로딩) 시안: 주소에 ?intro=1·2·5·6 (1·5만 남김 + 11/19 2, 11/30 6 새로 추가, 나머지는 메인시안/_보관/인트로_1119)
(() => {
  const html = document.documentElement;
  if (!html.classList.contains('intro-on')) return;
  // 첫 방문 1회는 7번(12/1 확정). ?intro=1·2·5·6으로 다른 안을 미리 볼 수 있음
  const v = new URLSearchParams(location.search).get('intro') || html.dataset.intro;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const POSTERS = ['olivesale', 'olivey', 'gnun', 'ulthera', 'hana', 'cerazem', 'lingt', 'celltrion', 'vtcosmetic', 'linefriends', 'samjum', 'juvis', 'drgroot', 'kakaoinsur', 'milcera', 'biotherma', 'teaference', 'bodyand', 'plantzero', 'prel', 'ultracol', 'dentime', 'blackforet', 'rogaine', 'rmutong', 'cepolab', 'lbb', 'evercollagen', 'tyrenol', 'ajd', 'olive3', 'olivemay', 'olivey2', 'linefriends2', 'olivemay2'];
  const src = n => `/assets/video/poster/${n}.webp`;
  // 포스터를 미리 받아 둔다(늦게 뜨면 빈 칸이 보임). 2.5초 넘게 걸리면 그냥 시작
  const preload = list => Promise.race([Promise.all(list.map(n => { const i = new Image(); i.src = src(n); return i.decode().catch(() => {}); })), wait(2500)]);

  // 로고 글자: site.js가 넣은 #logo-full에서 'bioadd'(마크 포함)와 'lab'을 나눠 쓴다
  const glyphs = [...document.querySelectorAll('#logo-full > *')];
  const svg = (vb, nodes, cls = '') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${nodes.map(n => n.outerHTML).join('')}</svg>`;
  const LEFT = svg('130 120 1015 214', glyphs.slice(0, 9), 'w').replace('<svg', '<svg style="aspect-ratio:1015/214"'), RIGHT = svg('1200 120 390 214', glyphs.slice(9), 'w').replace('<svg', '<svg style="aspect-ratio:390/214"');
  const FULL = svg('130 120 1460 214', glyphs), MARK = glyphs.slice(0, 2);

  const box = document.createElement('div');
  box.className = `intro i${v}`; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<span class="skip-hint">CLICK TO SKIP</span>';
  document.body.append(box);
  let done = false;
  const finish = async (fade = true) => {
    if (done) return; done = true;
    { const h = document.querySelector('.site-head .logo, .head .logo'); if (h) h.style.visibility = ''; }
    html.classList.remove('intro-on');
    if (fade) { box.classList.add('out'); box.style.opacity = 0; await wait(600); }
    box.remove();
  };
  box.addEventListener('click', () => finish());
  html.style.setProperty('--intro', v);
  // 덮개(::before)는 인트로 상자가 그려진 뒤 치운다
  requestAnimationFrame(() => html.classList.add('intro-drawn'));
  const style = document.createElement('style'); style.textContent = 'html.intro-drawn::before{display:none}'; document.head.append(style);

  const run = {
    // 1. 'bioadd'와 'lab' 사이가 벌어지며 창이 생기고, 광고 포스터가 지나간 뒤 창이 화면을 채운다
    async 1() {
      box.innerHTML += `<div class="row">${LEFT}<div class="win">${POSTERS.slice(0, 10).map(n => `<img src="${src(n)}" alt="">`).join('')}<i></i><i></i><i></i><i></i></div>${RIGHT}</div>`;
      const imgs = [...box.querySelectorAll('.win img')];
      await preload(POSTERS.slice(0, 10)); await wait(300); box.classList.add('open'); imgs[0].classList.add('on');
      await wait(700);
      for (let k = 1; k < imgs.length; k++) { imgs[k - 1].classList.remove('on'); imgs[k].classList.add('on'); await wait(140); }
      const win = box.querySelector('.win'), r = win.getBoundingClientRect();
      const g = document.createElement('div'); g.className = 'grow';
      // 작은 포스터를 화면 크기로 키우면 흐려지므로, 창이 커지는 동안 포스터는 사라지고 창 너머로 실제 첫 화면이 보이게 한다
      g.innerHTML = `<img src="${src(POSTERS[9])}" alt="">`;
      Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', boxShadow: '0 0 0 200vmax #0c0d0d' });
      box.append(g); box.querySelector('.row').style.opacity = 0;
      box.style.background = 'transparent'; html.classList.remove('intro-on'); box.querySelector('.skip-hint').style.opacity = 0;
      await wait(30);
      Object.assign(g.style, { left: 0, top: 0, width: '100vw', height: '100vh' });
      g.querySelector('img').style.opacity = 0;
      await wait(950);
      finish(false);
    },
    // 2. 첫 화면과 같은 밝은 바탕에서 로고 마크가 가는 선으로 그려지고 채워진 뒤, 'bioadd lab' 글자가 한 자씩 올라온다
    //    → 완성된 로고가 그대로 헤더 로고 자리로 작아져 앉고, 그 아래로 첫 화면 글·광고가 올라온다 (막 걷힘 없이 한 화면으로 이어짐)
    async 2() {
      const head = document.querySelector('.site-head .logo, .head .logo'), logo = head && head.querySelector('svg');
      const bg = getComputedStyle(document.body).backgroundColor, ink = logo ? getComputedStyle(logo).fill : '#0c0d0d';
      box.style.background = bg; box.style.color = ink;
      const parts = glyphs.map((g, i) => { const c = g.cloneNode(true); c.removeAttribute('id');
        if (i < 2) { c.setAttribute('class', 'mk'); c.setAttribute('pathLength', '1'); } else { c.setAttribute('class', 'ch'); c.style.setProperty('--i', i - 2); }
        return c.outerHTML; }).join('');
      box.insertAdjacentHTML('beforeend', `<div class="lg"><svg viewBox="130 120 1460 214" aria-hidden="true">${parts}</svg></div>`);
      const lg = box.querySelector('.lg');
      if (head) head.style.visibility = 'hidden';
      await wait(60); html.classList.remove('loaded');          // 첫 화면 등장 연출은 로고가 앉은 뒤에 다시 튼다
      await wait(60); box.classList.add('draw');                // 마크 선 그리기 (0.8초)
      await wait(650); box.classList.add('type');               // 글자 올라오기 (마크 채우기와 겹침)
      await wait(150); box.classList.add('fill');
      await wait(1000);
      if (logo) { const r = logo.getBoundingClientRect(); Object.assign(lg.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', transform: 'none' }); }
      await wait(850);
      html.classList.remove('intro-on'); html.classList.add('loaded');
      box.classList.add('out2');
      if (head) head.style.visibility = '';
      await wait(500); finish(false);
    },
    // 5. 단어가 박자에 맞춰 바뀌고, 마지막 워드마크가 헤더 로고 자리로 들어간다
    async 5() {
      box.innerHTML += `<div class="cur"></div><div class="word"></div><div class="wm">${FULL}</div>`;
      const w = box.querySelector('.word');
      const words = [['HOSPITAL', '병원'], ['MEDIA', '미디어'], ['AD', '광고'], ['DATA', '데이터'], ['AI', 'AI']];
      await wait(250);
      for (const [en, ko] of words) { w.innerHTML = `${en}<small>${ko}</small>`; await wait(380); }
      box.classList.add('is-mark'); await wait(700);   // 'mark'는 페이지 쪽 클래스와 겹쳐서 이름을 바꿈
      // 진짜 헤더 로고는 숨겨 두고(먼저 보이면 로고가 둘), 워드마크가 검은 화면 위에서 그 자리로 날아가 앉은 뒤 검은 막이 위로 걷힌다
      const head = document.querySelector('.site-head .logo, .head .logo'), logo = head && head.querySelector('svg'), wm = box.querySelector('.wm');
      if (head) head.style.visibility = 'hidden';
      if (logo) { const r = logo.getBoundingClientRect(); Object.assign(wm.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', transform: 'none' }); }
      await wait(1050);
      // 밝은 첫 화면이면 막이 로고를 지나는 순간 워드마크 색을 헤더 로고 색으로 바꾼다
      if (head) { wm.style.transition = 'color .3s ease .62s'; wm.style.color = getComputedStyle(logo || head).fill || getComputedStyle(head).color; }
      box.classList.add('lift'); html.classList.remove('intro-on');
      await wait(950);
      if (head) head.style.visibility = '';
      finish(false);
    },
    // 6. (quynh.moe 결) 검은 화면에 로고 마크가 선으로 그려지고, 양옆에 '(20 bioadd' '26) lab'이 나온 뒤
    //    마크가 사라지며 한 줄 '(2026) bioaddlab'로 모인다 → 검은 막이 가운데서 갈라져 물감처럼 흘러내리며 위아래로 빠진다
    async 6() {
      const g = i => glyphs[i].outerHTML;
      const word = (idx, vb) => { const [, , w, h] = vb.split(' '); return `<svg class="wd" viewBox="${vb}" style="aspect-ratio:${w}/${h}">${idx.map(g).join('')}</svg>`; };
      const mk = glyphs.slice(0, 2).map(n => { const c = n.cloneNode(true); c.removeAttribute('id'); c.setAttribute('pathLength', '1'); return c.outerHTML; }).join('');
      // 흘러내리는 가장자리: 화면 폭에 맞춰 물방울 길이·폭을 매번 다르게 만든다
      const drip = flip => {
        const W = innerWidth, B = 24, r = Math.random, f = n => n.toFixed(1); let x = W, d = `M0,0H${W}V${B}`;
        while (x > 0) {
          const w = 4 + r() * 18, gap = 2 + r() * 20, L = r() < .22 ? 22 + r() * 46 : 3 + r() * 13;
          const x1 = Math.max(0, x - gap), x2 = Math.max(0, x1 - w), c = (x1 + x2) / 2;
          d += `L${f(x1)},${f(B + r() * 5)}C${f(x1)},${f(B + L * .75)} ${f(c + (x1 - x2) * .4)},${f(B + L)} ${f(c)},${f(B + L)}S${f(x2)},${f(B + L * .55)} ${f(x2)},${f(B + r() * 4)}`;
          x = x2;
        }
        return `<svg class="edge" viewBox="0 0 ${W} 160" preserveAspectRatio="none"><path d="${d}V0Z"${flip ? ' transform="matrix(1 0 0 -1 0 160)"' : ''}/></svg>`;
      };
      box.style.background = 'transparent';
      box.insertAdjacentHTML('beforeend', `<div class="half t">${drip()}</div><div class="half b">${drip(1)}</div>
        <div class="row">
          <div class="side l"><span class="yr">(20</span>${word([2, 3, 4, 5, 6, 7, 8], '263 120 874 214')}</div>
          <div class="mid"><svg class="mk" viewBox="130 120 106 214">${mk}</svg></div>
          <div class="side r"><span class="yr">26)</span>${word([9, 10, 11], '1206 120 374 214')}</div>
        </div>`);
      await wait(250); box.classList.add('draw');            // 마크 선 그리기
      await wait(850); box.classList.add('fill', 'side-in');  // 마크 채움 + 양옆 글자
      await wait(1100); box.classList.add('merge');          // 마크가 빠지고 한 줄로 모임
      await wait(1150); box.classList.add('fade');
      await wait(250); html.classList.remove('intro-on'); box.classList.add('open'); box.querySelector('.skip-hint').style.opacity = 0;
      await wait(1300); finish(false);
    },
    // 7. (crz.studio 결) 밝은 화면 아래쪽에 화면 폭만 한 워드마크가 한 글자씩 올라오며, 글자 안에 광고 포스터가 바뀌어 지나간다(퍼센트 숫자)
    //    → 100%에서 글자가 검정으로 → 검은 막이 둥근 윗변으로 올라와 덮고 글자는 흰색 → 막이 둥근 아랫변을 그리며 위로 걷혀 첫 화면이 드러난다
    async 7() {
      const NS = 'http://www.w3.org/2000/svg';
      // 글자 묶음(왼쪽부터): 마크, b, i(줄기+점), o, a, d, d, l, a, b
      const GROUPS = [[0, 1], [5], [2, 3], [4], [6], [7], [8], [9], [10], [11]];
      // 글자 속 그림: 작은 포스터(360px)를 늘리면 흐려서, 고화질 원본 광고 영상·병원 홈페이지 화면에서 워드마크 비율(6.8:1)로 잘라 둔 띠 22장(/assets/intro7)
      const pool = Array.from({ length: 22 }, (_, i) => String(i + 1).padStart(2, '0'));
      const src = n => `/assets/intro7/${n}.jpg`;
      const preload = list => Promise.race([Promise.all(list.map(n => { const i = new Image(); i.src = src(n); return i.decode().catch(() => {}); })), wait(2500)]);
      const bg = '#ecedea';   // 메인 바탕색(Next에선 body 바탕이 투명으로 읽혀 메인이 비쳐 보였음)
      box.style.background = bg; box.style.color = '#0c0d0d';
      box.insertAdjacentHTML('beforeend', `<div class="dk"></div><div class="foot"><span class="pct">0%</span><svg class="wm7" viewBox="130 120 1460 214" aria-hidden="true"><defs></defs></svg></div>`);
      const wm = box.querySelector('.wm7'), defs = wm.querySelector('defs'), pct = box.querySelector('.pct');
      // 글자 자리 재기
      const meas = document.createElementNS(NS, 'g'); wm.append(meas);
      const letters = GROUPS.map((ids, k) => {
        const g = document.createElementNS(NS, 'g'); ids.forEach(i => g.append(glyphs[i].cloneNode(true))); meas.append(g);
        const b = g.getBBox();
        const cp = document.createElementNS(NS, 'clipPath'); cp.id = 'i7c' + k; ids.forEach(i => { const c = glyphs[i].cloneNode(true); c.removeAttribute('id'); cp.append(c); }); defs.append(cp);
        const lt = document.createElementNS(NS, 'g'); lt.setAttribute('class', 'lt'); lt.setAttribute('clip-path', `url(#i7c${k})`);
        // 그림은 글자마다 따로가 아니라 워드마크 전체 크기로 하나를 깔아, 글자들이 한 장면을 나눠 보여 주게 한다(crz처럼)
        lt.innerHTML = `<rect x="${b.x - 2}" y="${b.y - 2}" width="${b.width + 4}" height="${b.height + 4}"/><image x="130" y="120" width="1460" height="214" preserveAspectRatio="xMidYMid slice" href="${src(pool[0])}"/>`;
        return lt;
      });
      meas.remove(); letters.forEach(l => wm.append(l));
      await preload(pool);
      // 0 → 100%: 글자가 차례로 올라오고, 올라온 글자 안의 포스터는 계속 바뀐다
      const T = 2800, t0 = performance.now(); let shown = 0, step = 0;
      await new Promise(res => {
        // 영상 컷처럼 모든 글자 속 그림이 같이 바뀐다
        const spin = setInterval(() => { step++; const h = src(pool[step % pool.length]); letters.forEach(l => l.querySelector('image').setAttribute('href', h)); }, 160);
        const tick = () => {
          const p = Math.min(1, (performance.now() - t0) / T), e = p * p * (3 - 2 * p);
          pct.textContent = Math.round(e * 100) + '%';
          const need = Math.min(letters.length, Math.ceil(e * letters.length + .01));
          while (shown < need) letters[shown++].classList.add('up');
          if (p < 1) requestAnimationFrame(tick); else { clearInterval(spin); res(); }
        };
        requestAnimationFrame(tick);
      });
      box.classList.add('grey');                             // 그림이 흑백으로 바래고
      await wait(350); box.classList.add('solid');            // 글자가 검정으로
      await wait(650); box.classList.add('rise');             // 검은 막이 둥근 윗변으로 빠르게 올라옴, 글자는 흰색
      await wait(1050); html.classList.remove('intro-on'); box.querySelector('.skip-hint').style.opacity = 0;
      box.style.background = 'transparent'; box.classList.add('lift');   // 막이 둥근 아랫변으로 위로 걷힘
      await wait(1050); finish(false);
    },
  };
  (run[v] || finish)();
})();
