// LET'S TALK 공통 판 등장 (12/11, /_shared/talk.css와 한 쌍). 화면에 들어오면 한 번 .in
(() => {
  const els = [...document.querySelectorAll('.tk, .tk-rv')];
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .16 });
  els.forEach(e => io.observe(e));
})();
