// Дата весілля: змініть тут
const WEDDING = new Date('2027-06-19T13:00:00+03:00');

/* ---------- envelope ---------- */
const intro = document.getElementById('intro');
const seal = document.getElementById('seal');

function openEnvelope() {
  if (intro.classList.contains('is-open')) return;
  intro.classList.add('is-open');
  setTimeout(() => {
    intro.classList.add('is-done');
    document.body.classList.remove('is-locked');
    observeReveals();
  }, 3000);
  setTimeout(() => intro.remove(), 4200);
}
seal.addEventListener('click', openEnvelope);
document.getElementById('envelope').addEventListener('click', openEnvelope);

/* ---------- reveal on scroll ---------- */
function observeReveals() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (el.closest('.hero') ? i * 0.12 : 0) + 's';
    io.observe(el);
  });
}

/* ---------- calendar ---------- */
(function buildCalendar() {
  const el = document.getElementById('calendar');
  const y = WEDDING.getFullYear(), m = WEDDING.getMonth(), target = WEDDING.getDate();
  const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.2 0 3.6 1.3 4.3 2.5.7-1.2 2.1-2.5 4.3-2.5 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>';
  const dows = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
  let html = dows.map((d) => `<div class="dow">${d}</div>`).join('');
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  for (let i = 0; i < offset; i++) html += '<div></div>';
  for (let d = 1; d <= days; d++) {
    html += d === target ? `<div class="day is-target">${heart}${d}</div>` : `<div class="day">${d}</div>`;
  }
  el.innerHTML = html;
})();

/* ---------- countdown ---------- */
(function countdown() {
  const units = {};
  document.querySelectorAll('#countdown [data-unit]').forEach((b) => (units[b.dataset.unit] = b));
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  function tick() {
    let s = Math.max(0, Math.floor((WEDDING - Date.now()) / 1000));
    units.days.textContent = pad(Math.floor(s / 86400), 2); s %= 86400;
    units.hours.textContent = pad(Math.floor(s / 3600)); s %= 3600;
    units.minutes.textContent = pad(Math.floor(s / 60));
    units.seconds.textContent = pad(s % 60);
  }
  tick(); setInterval(tick, 1000);
})();

/* ---------- RSVP ----------
   Демо: відповідь зберігається лише в браузері.
   Для реальних відповідей вкажіть ENDPOINT (Formspree, Google Apps Script тощо). */
const ENDPOINT = '';
const form = document.getElementById('rsvp-form');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (ENDPOINT) {
    try { await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) }); } catch (_) {}
  }
  localStorage.setItem('rsvp-letter', JSON.stringify(data));
  form.hidden = true;
  form.nextElementSibling.hidden = false;
});
