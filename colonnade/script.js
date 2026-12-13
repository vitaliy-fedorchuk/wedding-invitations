// Дата весілля: змініть тут
const WEDDING = new Date('2027-06-19T13:00:00+03:00');

/* ---------- curtain of columns ---------- */
const curtain = document.getElementById('curtain');
setTimeout(() => {
  curtain.classList.add('is-open');
  document.body.classList.remove('is-locked');
}, 1700);
setTimeout(() => curtain.remove(), 3400);

/* ---------- hero: arch expands on scroll ---------- */
const hero = document.getElementById('hero');
const sticky = hero.querySelector('.hero__sticky');
function heroProgress() {
  const max = hero.offsetHeight - window.innerHeight;
  const p = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / (max * 0.8)));
  sticky.style.setProperty('--p', p.toFixed(4));
}
let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) { requestAnimationFrame(() => { heroProgress(); ticking = false; }); ticking = true; }
}, { passive: true });
window.addEventListener('resize', heroProgress);
heroProgress();

/* ---------- reveal ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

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

/* ---------- add to calendar (.ics) ---------- */
(function ics() {
  const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const end = new Date(WEDDING.getTime() + 10 * 3600 * 1000);
  const body = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Anna&Mark//Wedding//UA', 'BEGIN:VEVENT',
    'UID:anna-mark-wedding-20270619', `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(WEDDING)}`, `DTEND:${fmt(end)}`,
    'SUMMARY:Весілля Анни та Марка', 'LOCATION:Церква Святої Трійці, вул. Соборна, 1, Київ',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  document.getElementById('addCal').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(body);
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
  localStorage.setItem('rsvp-colonnade', JSON.stringify(data));
  form.hidden = true;
  form.nextElementSibling.hidden = false;
});
