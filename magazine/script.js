// Дата весілля: змініть тут
const WEDDING = new Date('2027-06-19T13:00:00+03:00');

/* ---------- loader ---------- */
(function loader() {
  const el = document.getElementById('loader');
  const count = document.getElementById('count');
  const start = performance.now();
  const dur = 1600;
  function step(t) {
    const p = Math.min(1, (t - start) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    count.textContent = String(Math.round(eased * 100)).padStart(2, '0');
    if (p < 1) return requestAnimationFrame(step);
    setTimeout(() => {
      el.classList.add('is-done');
      document.body.classList.remove('is-loading');
      document.body.classList.add('is-ready');
      setTimeout(() => el.remove(), 1200);
    }, 200);
  }
  requestAnimationFrame(step);
})();

/* ---------- reveal ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* ---------- horizontal film + parallax ---------- */
const film = document.getElementById('film');
const track = document.getElementById('filmTrack');
const bar = document.getElementById('filmBar');
const spreadImg = document.querySelector('.spread__img');

function sizeFilm() {
  const extra = track.scrollWidth - window.innerWidth;
  film.style.height = (window.innerHeight + Math.max(0, extra)) + 'px';
}
function onScroll() {
  const r = film.getBoundingClientRect();
  const max = film.offsetHeight - window.innerHeight;
  const p = Math.min(1, Math.max(0, -r.top / (max || 1)));
  track.style.transform = `translate3d(${-p * (track.scrollWidth - window.innerWidth)}px,0,0)`;
  bar.style.width = p * 100 + '%';

  const s = spreadImg.parentElement.getBoundingClientRect();
  if (s.bottom > 0 && s.top < window.innerHeight) {
    const sp = (window.innerHeight - s.top) / (window.innerHeight + s.height);
    spreadImg.style.transform = `translate3d(0,${(sp - 0.5) * -12}%,0)`;
  }
}
let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) { requestAnimationFrame(() => { onScroll(); ticking = false; }); ticking = true; }
}, { passive: true });
window.addEventListener('resize', () => { sizeFilm(); onScroll(); });
window.addEventListener('load', () => { sizeFilm(); onScroll(); });
track.querySelectorAll('img').forEach((img) => img.addEventListener('load', sizeFilm));
sizeFilm();

/* ---------- countdown ---------- */
(function countdown() {
  const u = {};
  document.querySelectorAll('#countdown [data-unit]').forEach((b) => (u[b.dataset.unit] = b));
  const pad = (n) => String(n).padStart(2, '0');
  function tick() {
    let s = Math.max(0, Math.floor((WEDDING - Date.now()) / 1000));
    u.days.textContent = pad(Math.floor(s / 86400)); s %= 86400;
    u.hours.textContent = pad(Math.floor(s / 3600)); s %= 3600;
    u.minutes.textContent = pad(Math.floor(s / 60));
    u.seconds.textContent = pad(s % 60);
  }
  tick(); setInterval(tick, 1000);
})();

/* ---------- RSVP (демо; для реальних відповідей вкажіть ENDPOINT) ---------- */
const ENDPOINT = '';
const form = document.getElementById('rsvp-form');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (ENDPOINT) {
    try { await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) }); } catch (_) {}
  }
  localStorage.setItem('rsvp-magazine', JSON.stringify(data));
  form.hidden = true;
  form.nextElementSibling.hidden = false;
});
