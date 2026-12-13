// Дата весілля: змініть тут
const WEDDING = new Date('2027-06-19T13:00:00+03:00');

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const body = document.body;

/* ======================= INTRO: leader + opening titles ======================= */
const leader = $('#leader');
const leaderNum = $('#leaderNum');
let opening;

function buildOpening() {
  const tl = gsap.timeline({ paused: true, onComplete: unlock });
  tl.to('.op-1', { opacity: 1, duration: .9 })
    .to('.op-1', { opacity: 0, duration: .7 }, '+=1.3')
    .to('.op-2', { opacity: 1, duration: .9 })
    .to('.op-2', { opacity: 0, duration: .7 }, '+=1.6')
    .to('.opening__bg', { opacity: 1, duration: 1.6 }, '-=.2')
    .fromTo('.opening__bg img', { scale: 1.25 }, { scale: 1.05, duration: 5, ease: 'power2.out' }, '<')
    .to('.title-word span', { y: 0, duration: 1.1, stagger: .07, ease: 'power4.out' }, '-=4.2')
    .to('.opening__sub', { opacity: 1, duration: 1 }, '-=2.6')
    .to('.opening__scroll', { opacity: 1, duration: 1 }, '-=1.8');
  return tl;
}

function unlock() {
  body.classList.remove('is-locked', 'is-intro');
  body.classList.add('is-playing');
  ScrollTrigger.refresh();
}

function startShow() {
  leader.classList.add('is-counting');
  let n = 5;
  const iv = setInterval(() => {
    n -= 1;
    if (n > 0) { leaderNum.textContent = n; return; }
    clearInterval(iv);
    gsap.to(leader, { opacity: 0, duration: .5, onComplete: () => leader.remove() });
    body.classList.add('is-intro');
    opening.play();
  }, 800);
}

$('#start').addEventListener('click', startShow);
$('#skip').addEventListener('click', () => opening.progress(1));

/* ======================= SCROLL SCENES ======================= */
function setupScroll() {
  // opening drifts away
  gsap.to('.opening__title', {
    yPercent: -40, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '.opening', start: 'top top', end: 'bottom top', scrub: true },
  });

  // pinned scenes with subtitles
  const scenes = $$('.scene');
  const subs = $$('.sub');
  const names = ['ЗУСТРІЧ', 'ДОТИК', 'РАЗОМ'];
  let current = 0;
  ScrollTrigger.create({
    trigger: '.scenes__frame', pin: true, start: 'top top', end: '+=300%', scrub: true,
    onUpdate(self) {
      $('#scenesBar').style.width = self.progress * 100 + '%';
      const i = Math.min(scenes.length - 1, Math.floor(self.progress * scenes.length));
      if (i === current) return;
      current = i;
      scenes.forEach((s, k) => s.classList.toggle('is-active', k === i));
      subs.forEach((s, k) => s.classList.toggle('is-active', k === i));
      $('#sceneNo').textContent = 'СЦЕНА 0' + (i + 1);
      $('#sceneName').textContent = names[i];
    },
  });
  scenes.forEach((s) => {
    gsap.fromTo(s.querySelector('img'), { scale: 1.15 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.scenes', start: 'top top', end: () => '+=' + innerHeight * 3, scrub: true },
    });
  });

  // horizontal film strip
  const film = $('#film');
  gsap.to(film, {
    x: () => -(film.scrollWidth - innerWidth + 60),
    ease: 'none',
    scrollTrigger: {
      trigger: '.strip', pin: true, start: 'top top', scrub: .6, invalidateOnRefresh: true,
      end: () => '+=' + (film.scrollWidth - innerWidth + 60),
    },
  });
  gsap.fromTo(film, { rotate: -4 }, {
    rotate: 2, ease: 'none',
    scrollTrigger: { trigger: '.strip', start: 'top bottom', end: () => '+=' + (film.scrollWidth + innerHeight), scrub: true },
  });

  // reveals
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%', once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: .12, ease: 'power3.out' }),
  });

  // poster stars scale in
  gsap.from('.poster__stars strong', {
    scale: 1.4, letterSpacing: '.3em', opacity: 0, duration: 1.6, ease: 'power3.out', stagger: .2,
    scrollTrigger: { trigger: '.poster__stars', start: 'top 80%' },
  });

  // end credits roll
  const roll = $('#roll');
  gsap.to(roll, {
    y: () => -(roll.offsetHeight + innerHeight * .55),
    ease: 'none',
    scrollTrigger: { trigger: '.credits', pin: true, start: 'top top', end: '+=260%', scrub: true, invalidateOnRefresh: true },
  });

  // timecode tied to scroll
  const tc = $('#timecode');
  const pad = (n) => String(n).padStart(2, '0');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate(self) {
      const frames = Math.floor(self.scroll() * 1.4);
      const f = frames % 24, s = Math.floor(frames / 24);
      tc.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`;
    },
  });
}

/* ======================= FLIP COUNTDOWN ======================= */
function makeFlip(el) {
  el.innerHTML = '<div class="half top"><span></span></div><div class="half bottom"><span></span></div>' +
    '<div class="flap flap-top"><span></span></div><div class="flap flap-bottom"><span></span></div>';
  const [top, bottom, fTop, fBottom] = $$('span', el);
  let value = null;
  fBottom.parentElement.addEventListener('animationend', () => {
    bottom.textContent = value; fTop.textContent = value;
    el.classList.remove('is-flipping');
  });
  return (v) => {
    if (v === value) return;
    const old = value ?? v;
    value = v;
    top.textContent = v; fBottom.textContent = v;
    bottom.textContent = old; fTop.textContent = old;
    if (old === v) { bottom.textContent = v; return; }
    el.classList.remove('is-flipping'); void el.offsetWidth; el.classList.add('is-flipping');
  };
}
(function countdown() {
  const set = {};
  $$('#flips [data-unit]').forEach((el) => (set[el.dataset.unit] = makeFlip(el)));
  const pad = (n) => String(n).padStart(2, '0');
  function tick() {
    let s = Math.max(0, Math.floor((WEDDING - Date.now()) / 1000));
    set.days(pad(Math.floor(s / 86400))); s %= 86400;
    set.hours(pad(Math.floor(s / 3600))); s %= 3600;
    set.minutes(pad(Math.floor(s / 60)));
    set.seconds(pad(s % 60));
  }
  tick(); setInterval(tick, 1000);
})();

/* ======================= TICKET RSVP =======================
   Демо: відповідь зберігається лише в браузері.
   Для реальних відповідей вкажіть ENDPOINT (Formspree, Google Apps Script тощо). */
const ENDPOINT = '';
const ticket = $('#ticket');
ticket.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(ticket));
  if (ENDPOINT) {
    try { await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) }); } catch (_) {}
  }
  localStorage.setItem('rsvp-cinema', JSON.stringify(data));
  $$('input, select, button', ticket).forEach((el) => (el.disabled = true));
  const wide = innerWidth >= 760;
  gsap.timeline()
    .to('.ticket__stub', { rotate: wide ? 10 : 4, x: wide ? 30 : 0, y: wide ? 40 : 90, opacity: 0, duration: .9, ease: 'power2.in', transformOrigin: wide ? 'top left' : 'top center' })
    .to('.stamp', { opacity: .9, scale: 1, duration: .45, ease: 'back.out(2)' }, '-=.2')
    .add(() => { $('.ticket__thanks').hidden = false; })
    .from('.ticket__thanks', { opacity: 0, y: 10, duration: .6 });
});

/* ======================= INIT ======================= */
opening = buildOpening();
setupScroll();
