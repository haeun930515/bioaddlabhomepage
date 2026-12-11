// 공통: 로고 정의, 스크롤 연출 (헤더·메뉴 동작은 /_shared/header.js)
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = reduce || document.documentElement.classList.contains('capture');
  const LOGO = `<g id="logo-full">
    <path d="M218.14,130.54h-78.17v192.65h86.69v-192.65h-8.52ZM218.14,179.57c-2.25,82.74-60.45,128.23-68.71,134.35l-.95.69v-175.54h69.65v40.5Z"/>
    <path d="M183.31,191.57c7.31,0,13.24-5.92,13.24-13.22s-5.93-13.24-13.24-13.24-13.24,5.92-13.24,13.24,5.94,13.22,13.24,13.22Z"/>
    <rect x="433.85" y="207.6" width="34.09" height="115.59"/>
    <path d="M472.01,178.35c0,11.65-9.42,21.08-21.08,21.08s-21.09-9.43-21.09-21.08,9.44-21.1,21.09-21.1,21.08,9.45,21.08,21.1Z"/>
    <path d="M561.32,169.07c-42.56,0-77.06,34.5-77.06,77.05s34.51,77.07,77.06,77.07,77.05-34.51,77.05-77.07-34.51-77.05-77.05-77.05ZM561.32,289.12c-23.75,0-43-19.25-43-42.99s19.25-42.99,43-42.99,42.99,19.25,42.99,42.99-19.25,42.99-42.99,42.99Z"/>
    <path d="M340.96,169.07c-15.91,0-30.7,4.83-42.98,13.1v-51.63h-34.09v192.65h34.09v-13.1c12.28,8.27,27.06,13.1,42.98,13.1,42.54,0,77.05-34.51,77.05-77.07s-34.51-77.05-77.05-77.05ZM340.96,289.12c-23.67,0-42.85-19.13-42.98-42.76v-.46c.13-23.640,19.3-42.76,42.98-42.76s42.98,19.25,42.98,42.99-19.25,42.99-42.98,42.99Z"/>
    <path d="M768.31,169.07v13.1c-12.27-8.27-27.06-13.1-42.97-13.1-42.55,0-77.06,34.51-77.06,77.06s34.51,77.06,77.06,77.06c15.91,0,30.7-4.83,42.97-13.09v13.09h34.1v-154.12h-34.1ZM725.34,289.12c-23.74,0-42.99-19.25-42.99-42.99s19.25-42.98,42.99-42.98,42.85,19.11,42.97,42.75v.46c-.12,23.63-19.3,42.76-42.97,42.76Z"/>
    <path d="M936.31,130.54v51.63c-12.28-8.27-27.06-13.1-42.97-13.1-42.54,0-77.05,34.5-77.05,77.05s34.51,77.07,77.05,77.07c15.91,0,30.7-4.83,42.97-13.1v13.1h34.09v-192.65h-34.09ZM893.34,289.12c-23.74,0-42.99-19.25-42.99-42.99s19.25-42.99,42.99-42.99,42.85,19.12,42.97,42.76v.46c-.12,23.63-19.3,42.76-42.97,42.76Z"/>
    <path d="M1102.33,130.54v51.63c-12.28-8.27-27.06-13.1-42.97-13.1-42.54,0-77.05,34.5-77.05,77.05s34.51,77.07,77.05,77.07c15.91,0,30.7-4.83,42.97-13.1v13.1h34.09v-192.65h-34.09ZM1059.35,289.12c-23.74,0-42.99-19.25-42.99-42.99s19.25-42.99,42.99-42.99,42.85,19.12,42.97,42.76v.46c-.13,23.63-19.3,42.76-42.97,42.76Z"/>
    <rect x="1206.51" y="130.54" width="34.09" height="192.65"/>
    <path d="M1373.49,169.07v13.1c-12.27-8.27-27.06-13.1-42.97-13.1-42.54,0-77.06,34.51-77.06,77.06s34.51,77.06,77.06,77.06c15.91,0,30.7-4.83,42.97-13.09v13.09h34.09v-154.12h-34.09ZM1330.52,289.12c-23.74,0-42.99-19.25-42.99-42.99s19.25-42.98,42.99-42.98,42.85,19.11,42.97,42.75v.46c-.12,23.63-19.3,42.76-42.97,42.76Z"/>
    <path d="M1502.82,169.07c-15.91,0-30.7,4.83-42.97,13.1v-51.63h-34.09v192.65h34.09v-13.1c12.27,8.27,27.06,13.1,42.97,13.1,42.54,0,77.06-34.51,77.06-77.07s-34.51-77.05-77.06-77.05ZM1502.82,289.12c-23.67,0-42.85-19.13-42.97-42.76v-.46c.13-23.64,19.3-42.76,42.97-42.76s42.99,19.25,42.99,42.99-19.25,42.99-42.99,42.99Z"/>
  </g>`;
  // 헤더와 푸터는 각 페이지 HTML에 들어 있다. 여기서는 본문이 쓰는 로고 정의(#logo-full)만, 페이지에 없을 때 넣는다
  if (!document.getElementById('logo-full')) document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${LOGO}</defs></svg>`);

  // 큰 영문 제목: <br>로 나뉜 줄을 감싸서 한 줄씩 올라오게 한다
  document.querySelectorAll('[data-lines]').forEach(h => {
    h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i).map(t => `<span class="ln"><span>${t.trim()}</span></span>`).join('');
  });
  document.querySelectorAll('.ln').forEach(l => l.style.setProperty('--i', [...l.parentNode.children].indexOf(l)));

  // 본문 블록은 모두 같은 '살짝 떠오르기'. 나란히 있는 것끼리는 조금씩 늦게
  const RV = '.part > *, .parts a, .rp, .steps6 > li, .faq details, .ix, .business-lead > *, .media h2, .media-desc, .media-nums > div, .rows > li, .biz-row, .backer, .ai-grid > div, .contact-grid > *, .lm-copy, .lm-map, .about-grid > div, .stat, .split-copy > :not(h2), .vision-copy > :not(h2):not(.big)';
  document.querySelectorAll(RV).forEach(el => {
    el.classList.add('rv');
    const sib = [...el.parentNode.children].filter(c => c.matches(RV));
    el.style.setProperty('--d', Math.min(sib.indexOf(el), 5) * 0.08 + 's');
  });

  // 첫 화면 아래에 있는 것만 나타나기 효과를 건다 (큰 제목 줄도 같은 방식)
  const rv = [...document.querySelectorAll('.rv, [data-lines]')];
  rv.forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  rv.forEach(el => el.classList.contains('in') || io.observe(el));

  // 문장: 스크롤한 만큼 글자가 진해진다 (ipartners)
  const statements = [...document.querySelectorAll('.statement')].map(st => {
    const text = st.textContent.trim().replace(/\s+/g, ' ');
    st.textContent = '';
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = text; st.append(sr);
    const chars = [];
    const words = text.split(' ');
    words.forEach((word, i) => {
      const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
      for (const ch of word) { const c = document.createElement('span'); c.className = 'c'; c.textContent = ch; w.append(c); chars.push(c); }
      st.append(w);
      if (i < words.length - 1) st.append(' ');
    });
    return { st, chars };
  });

  // 작업 목록 데이터 (메인 3D 보드, 광고사업 히어로, 포트폴리오)
  const WORKS = [
    { title: '올리브영', en: 'OLIVE YOUNG', kind: 'MEDICAL BOARD · RETAIL', desc: '한정판 굿즈 캠페인, 피부과 대기실', img: '/assets/img/work-oliveyoung.webp', vid: '/assets/video/olivey.mp4' },
    { title: '세라젬', en: 'CERAGEM', kind: 'MEDICAL BOARD · HEALTHCARE DEVICE', desc: '3월 프로모션, 원내 대기 공간 집행', img: '/assets/img/work-ceragem.webp', vid: '/assets/video/cerazem.mp4' },
    { title: '로게인폼', en: 'ROGAINE', kind: 'MEDICAL BOARD · PHARMA', desc: '탈모 치료제, 피부과·모발 클리닉 타깃', img: '/assets/img/work-rogaine.webp', vid: '/assets/video/rogaine.mp4' },
    { title: '타이레놀', en: 'TYLENOL', kind: 'MEDICAL BOARD · PHARMA', desc: '생리통 파우더 신제품, 여성 타깃 진료과', img: '/assets/img/work-tyrenol.webp', vid: '/assets/video/tyrenol.mp4' },
    { title: '라인프렌즈', en: 'LINE FRIENDS', kind: 'MEDICAL BOARD · CHARACTER', desc: '브라운 데이 팝업 프로모션', img: '/assets/img/work-linefriends.webp', vid: '/assets/video/linefriends.mp4' },
    { title: '에버콜라겐', en: 'EVER COLLAGEN', kind: 'MEDICAL BOARD · BEAUTY FOOD', desc: '이너뷰티 제품, 피부과 대기 공간 집행', img: '/assets/img/work-evercollagen.webp', vid: '/assets/video/evercollagen.mp4' },
    { title: '셀트리온 스킨큐어', en: 'CELLTRION', kind: 'MEDICAL BOARD · DERMA COSMETIC', desc: '더마 화장품, 피부과 대기실 집행', img: '/assets/img/work-celltrion.webp', vid: '/assets/video/celltrion.mp4' },
    { title: '블랙포레', en: 'BLACK FORET', kind: 'MEDICAL BOARD · HAIR CARE', desc: '탈모 샴푸, 모발·피부 클리닉 타깃', img: '/assets/img/work-blackforet.webp', vid: '/assets/video/blackforet.mp4' }
  ];
  window.__WORKS = WORKS;

  // 메인: 고정된 3D 보드, 스크롤로 작업이 넘어감
  const pin = document.getElementById('worksPin');
  let setWork = () => {};
  if (pin) {
    const n = +getComputedStyle(pin).getPropertyValue('--n') || 6;
    const names = [...document.querySelectorAll('#workNames li')];
    const wIdx = document.getElementById('wIdx'), wTitle = document.getElementById('wTitle'), wKind = document.getElementById('wKind'), wDesc = document.getElementById('wDesc');
    const fb = document.getElementById('boardFallback');
    let cur = 0; window.__workIdx = 0;
    setWork = i => {
      if (i === cur) return; cur = i; window.__workIdx = i;
      names.forEach((li, k) => li.classList.toggle('on', k === i));
      wIdx.textContent = String(i + 1).padStart(2, '0');
      wTitle.textContent = WORKS[i].title; wKind.textContent = WORKS[i].kind; wDesc.textContent = WORKS[i].desc;
      if (fb) fb.src = WORKS[i].img;
      dispatchEvent(new CustomEvent('work:change', { detail: i }));
    };
    names.forEach((li, k) => li.querySelector('button').addEventListener('click', () => {
      const top = pin.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + (pin.offsetHeight - innerHeight) * (k + .5) / n, behavior: reduce ? 'auto' : 'smooth' });
    }));
    pin.__n = n;
  }

  // 포트폴리오: 화면을 고정하고 스크롤한 만큼 다음 작업으로 넘어간다 (메인 OUR PORTFOLIO와 같은 방식)
  const pinStep = (pin, n, on) => {
    let cur = -1;
    const f = () => {
      const r = pin.getBoundingClientRect(), span = Math.max(1, pin.offsetHeight - innerHeight);
      const i = Math.min(n - 1, Math.max(0, Math.floor(-r.top / span * n)));
      if (i !== cur) { cur = i; on(i); }
    };
    addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); f();
    return k => scrollTo({ top: pin.getBoundingClientRect().top + scrollY + (pin.offsetHeight - innerHeight) * (k + .5) / n, behavior: reduce ? 'auto' : 'smooth' });
  };

  // 광고: 브랜드가 넘어갈 때마다 이름 목록이 올라가고 보드 화면의 영상이 바뀐다. 영상이 여러 편인 브랜드는 차례로
  const adPin = document.getElementById('adPin');
  if (adPin) {
    const list = document.getElementById('adNames'), btns = [...list.querySelectorAll('button')], vid = document.getElementById('adVid');
    const idx = document.getElementById('adIdx'), name = document.getElementById('adName'), clip = document.getElementById('adClip');
    let clips = [], ci = 0, seen = false;
    const load = () => {
      vid.poster = `/assets/video/poster/${clips[ci]}.webp`; vid.src = `/assets/video/${clips[ci]}.mp4`;
      clip.textContent = clips.length > 1 ? `영상 ${ci + 1} / ${clips.length}` : '영상 1편';
      if (seen && !still) vid.play().catch(() => {});
    };
    vid.addEventListener('ended', () => { ci = (ci + 1) % clips.length; load(); });
    const loadBrand = i => { clips = btns[i].dataset.v.split(' '); ci = 0; load(); };
    window.__pfLoad = loadBrand;
    const go = pinStep(adPin, btns.length, i => {
      const li = btns[i].parentNode;
      btns.forEach((b, k) => b.parentNode.classList.toggle('on', k === i));
      list.style.transform = `translateY(${-(li.offsetTop + li.offsetHeight / 2)}px)`;
      idx.textContent = String(i + 1).padStart(2, '0'); name.textContent = btns[i].textContent;
      // 3D 보드가 있으면 보드가 반 바퀴 돌아 뒷면을 보일 때 scenes.js가 영상을 바꾼다. 없으면 바로 바꾼다
      if (window.__pfGL) dispatchEvent(new CustomEvent('pf:change', { detail: i }));
      else loadBrand(i);
    });
    btns.forEach((b, k) => b.addEventListener('click', () => go(k)));
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !still) vid.play().catch(() => {}); else vid.pause(); }).observe(adPin);
  }

  // 홈페이지: 넘어갈 때마다 진료과가 바뀌고, PC·모바일 전체 화면이 틀 안에서 천천히 내려간다
  const webPin = document.getElementById('webPin');
  if (webPin) {
    const slides = [...webPin.querySelectorAll('.web-slide')], pc = webPin.querySelector('.pc'), mo = webPin.querySelector('.mo');
    const run = img => {
      img.classList.remove('run');
      const go = () => {
        const dy = img.offsetHeight - img.parentNode.offsetHeight;
        if (dy <= 0) return;
        img.style.setProperty('--dy', -dy + 'px'); img.style.setProperty('--t', Math.max(8, dy / 70) + 's');
        void img.offsetWidth; img.classList.add('run');
      };
      img.complete && img.naturalHeight ? go() : img.addEventListener('load', go, { once: true });
    };
    const show = it => {
      it.parentNode.querySelectorAll('.web-item').forEach(x => x.classList.toggle('on', x === it));
      pc.src = `/assets/web/${it.dataset.d}.webp`; mo.src = `/assets/web/${it.dataset.m}.webp`;
      if (!still) { run(pc); run(mo); }
    };
    pinStep(webPin, slides.length, i => {
      slides.forEach((s, k) => s.classList.toggle('on', k === i));
      show(slides[i].querySelector('.web-item.on'));
    });
    webPin.querySelectorAll('.web-item').forEach(it => it.addEventListener('click', () => show(it)));
  }


  const clamp = v => Math.max(0, Math.min(1, v));
  let ticking = false;
  const frame = () => {
    ticking = false;
    const vh = innerHeight;
    statements.forEach(({ st, chars }) => {
      const r = st.getBoundingClientRect();
      const p = still ? 1 : clamp((vh * .82 - r.top) / (r.height + vh * .38));
      const n = Math.round(p * chars.length);
      chars.forEach((c, i) => c.classList.toggle('on', i < n));
    });
    if (pin) {
      const pr = pin.getBoundingClientRect();
      const wp = clamp(-pr.top / Math.max(1, pin.offsetHeight - vh));
      setWork(Math.min(pin.__n - 1, Math.floor(wp * pin.__n)));
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);
  frame();

  // AI 답변이 타이핑된다
  const chat = document.getElementById('chat');
  if (chat && !still) {
    const lead = document.getElementById('chatLead'), full = lead.textContent;
    const items = [...chat.querySelectorAll('.a li')];
    chat.classList.add('play'); lead.textContent = '';
    const co2 = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; co2.disconnect();
      let k = 0; const caret = document.createElement('span'); caret.className = 'caret';
      lead.append(caret);
      const type = () => {
        caret.before(full[k++]);
        if (k < full.length) setTimeout(type, 34);
        else { caret.remove(); items.forEach((li, j) => setTimeout(() => li.classList.add('show'), 350 + j * 420)); }
      };
      setTimeout(type, 500);
    }, { threshold: .5 });
    co2.observe(chat);
  }

  // 문의 폼: 유형 선택에 따라 안내가 바뀌고, 시안이라 실제 전송은 하지 않는다
  const form = document.getElementById('askForm');
  if (form) {
    const hint = document.getElementById('askHint');
    const HINT = {
      ad: '집행 희망 시기, 타깃 진료과·지역, 예산 범위를 적어주시면 맞춤 제안서를 보내드립니다.',
      hospital: '개원 예정 시기와 진료과를 알려 주시면 담당자가 연락드립니다. 필요한 도움(홈페이지·채용·마케팅 등)도 적어 주세요.',
      supply: '필요한 의약품·의료기기 품목과 예상 수량을 적어주세요.',
      partner: '회사 소개와 제안 내용을 간단히 적어주세요.'
    };
    form.querySelectorAll('input[name="type"]').forEach(r => r.addEventListener('change', () => { hint.textContent = HINT[r.value]; }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = [...form.querySelectorAll('[required]')].find(el => el.type === 'checkbox' ? !el.checked : !el.value.trim());
      const msg = document.getElementById('formMsg');
      if (bad) { msg.textContent = (bad.dataset.label || '필수 항목') + '을(를) 확인해 주세요.'; bad.focus(); return; }
      msg.textContent = '시안 화면이라 실제로 전송되지는 않습니다. 실제 사이트에서는 담당자에게 바로 전달됩니다.';
    });
  }

  // 노선 분석: 화면에 있는 동안 층과 노선이 저절로 바뀐다(노선은 무작위). 줄에 마우스를 올리면 그 층에서 멈춘다
  const lm = document.querySelector('.lm');
  if (lm) {
    const map = lm.querySelector('.lm-map'), tabs = [...lm.querySelectorAll('[data-layer]:not(figure)')];
    const now = lm.querySelector('.lm-now'), keys = [...new Set([...map.querySelectorAll('.sm-lines [data-line]')].map(p => p.dataset.line))].filter(k => k !== 'S');
    let cur = 0, timer = 0, held = false, seen = false;
    const show = i => {
      cur = i; map.dataset.layer = tabs[i].dataset.layer;
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
    };
    // 고른 노선과 역을 진하게, 역 500m 안 병원만 밝게
    const line = k => {
      map.dataset.line = k;
      now.textContent = k === 'S' ? '신분당선' : k + '호선';
      map.querySelectorAll('.sm-lines [data-line]').forEach(p => p.classList.toggle('on', p.dataset.line === k));
      map.querySelectorAll('.sm-st [data-line], .sm-ooh [data-line]').forEach(g => g.classList.toggle('on', g.dataset.line === k));
      map.querySelectorAll('.sm-hosp circle').forEach(c => c.classList.toggle('near', c.dataset.n.split(' ').includes(k)));
    };
    const other = () => { const rest = keys.filter(k => k !== map.dataset.line); return rest[Math.floor(Math.random() * rest.length)]; };
    const play = () => { clearInterval(timer); if (seen && !held) timer = setInterval(() => { lm.classList.add('picked'); line(other()); show((cur + 1) % tabs.length); }, 3800); };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      t.addEventListener('mouseenter', () => { held = true; clearInterval(timer); show(i); });
      t.addEventListener('keydown', e => {
        const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return; e.preventDefault(); held = true; clearInterval(timer); show((cur + d + tabs.length) % tabs.length); tabs[cur].focus();
      });
    });
    lm.querySelector('.lm-layers').addEventListener('mouseleave', () => { held = false; play(); });
    line(map.dataset.line);
    if (still) lm.classList.add('in');
    else new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) lm.classList.add('in');
      play();
    }, { threshold: .35 }).observe(lm);
  }

  // 회사소개: 큰 영문 줄이 화면 아래에서 올라올수록 사진 칸이 벌어지며 사진이 들어선다
  const inl = [...document.querySelectorAll('.inline-type p')];
  if (inl.length && !still) {
    const f = () => inl.forEach(l => {
      const p = Math.min(1, Math.max(0, (innerHeight * .95 - l.getBoundingClientRect().top) / (innerHeight * .45)));
      l.style.setProperty('--p', (1 - Math.pow(1 - p, 3)).toFixed(3));
    });
    addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); f();
  }

  // 비전: 화면을 고정하고 스크롤한 만큼 보드가 정면으로 돌아오고, 측정값이 선을 따라 하나씩 나타나고, 설명 글자가 진해진다
  const vpin = document.querySelector('.vision-pin');
  if (vpin) {
    const items = [...vpin.querySelectorAll('.hud-item')], hud = vpin.querySelector('.hud'), big = vpin.querySelector('[data-words]');
    const text = big.textContent.trim().replace(/\s+/g, ' ');
    big.innerHTML = text.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
    const words = [...big.querySelectorAll('.w')], narrow = matchMedia('(max-width: 820px)');
    const D = (p, i) => Math.min(1, Math.max(0, (p - (.16 + i * .1)) / .08));
    window.__visionD = D;
    const f = () => {
      const r = vpin.getBoundingClientRect(), top = r.top + scrollY - (window.BScroll ? window.BScroll.y() : scrollY);   // 다른 장면과 같은 스크롤 값(Lenis가 있으면 lenis.scroll)
      const p = still || narrow.matches ? 1 : Math.min(1, Math.max(0, -top / Math.max(1, vpin.offsetHeight - innerHeight)));
      window.__vp = p;
      items.forEach((it, i) => it.style.setProperty('--d', D(p, i).toFixed(3)));
      const lit = Math.round(Math.min(1, Math.max(0, (p - .05) / .7)) * words.length);
      words.forEach((w, k) => w.classList.toggle('on', k < lit));
    };
    addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); f();
    // 측정값에 마우스를 올리면 그 값과 선만 밝게
    items.forEach(it => {
      it.addEventListener('mouseenter', () => { hud.classList.add('focus'); it.classList.add('hot'); });
      it.addEventListener('mouseleave', () => { hud.classList.remove('focus'); it.classList.remove('hot'); });
    });
    // 체류 시간: 화면에 있는 동안 초 단위로 올라간다
    const dw = vpin.querySelector('[data-dwell]');
    let sec = 12 * 60 + 40, vis = false;
    const show = () => { dw.innerHTML = `${Math.floor(sec / 60)}<small>분</small> ${String(sec % 60).padStart(2, '0')}<small>초</small>`; };
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(vpin);
    if (!still) setInterval(() => { if (vis) { sec++; show(); } }, 1000);
  }

  // AI 리포트: 보고서 문서가 카드 안에서 저절로 넘어간다(손으로는 못 움직임). 끝에서 잠깐 쉬고 빠르게 맨 위로
  const doc = document.getElementById('rpDoc');
  if (doc && !still) {
    let vis = false, pos = 0, dir = 1, last = 0, wait = 0;
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(doc);
    const step = t => {
      const dt = Math.min(64, t - (last || t)); last = t;
      const max = doc.scrollHeight - doc.clientHeight;
      if (vis && max > 0) {
        if (wait > 0) wait -= dt;
        else {
          pos += dir * dt * (dir > 0 ? .09 : .4);
          if (pos >= max) { pos = max; dir = -1; wait = 1400; } else if (pos <= 0) { pos = 0; dir = 1; wait = 1200; }
          doc.scrollTop = pos;
        }
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  if (still) return;

  // 숫자 올라가기
  const fmt = n => n.toLocaleString('ko-KR');
  const cntObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cntObs.unobserve(e.target);
    e.target.querySelectorAll('[data-count]').forEach(b => {
      const end = +b.dataset.count, small = b.querySelector('small')?.outerHTML || '';
      const t0 = performance.now(), d = 1400;
      const step = t => {
        const p = Math.min(1, (t - t0) / d), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
        b.innerHTML = fmt(v) + small;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }), { threshold: .5 });
  document.querySelectorAll('[data-counts]').forEach(el => cntObs.observe(el));
})();
