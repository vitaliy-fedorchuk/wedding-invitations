// Дата весілля: змініть тут
const WEDDING = new Date('2027-06-19T13:00:00+03:00');

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = (a, b) => a + Math.random() * (b - a);
const NS = 'http://www.w3.org/2000/svg';

/* ======================= SVG ILLUSTRATIONS ======================= */
// shared gradients (kept in a permanent hidden svg so every illustration can reference them)
document.body.insertAdjacentHTML('afterbegin', `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <radialGradient id="gLemon" cx="38%" cy="34%" r="72%"><stop offset="0" stop-color="#fff6b8"/><stop offset=".5" stop-color="#f3d14a"/><stop offset="1" stop-color="#c99a1e"/></radialGradient>
  <linearGradient id="gLeaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aab72"/><stop offset=".6" stop-color="#5f6f40"/><stop offset="1" stop-color="#46542f"/></linearGradient>
  <linearGradient id="gLeaf2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7f9058"/><stop offset="1" stop-color="#3f4c2a"/></linearGradient>
  <radialGradient id="gWax" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f7e2a6"/><stop offset=".45" stop-color="#d6b36d"/><stop offset=".85" stop-color="#a5803c"/><stop offset="1" stop-color="#7d5f28"/></radialGradient>
  <radialGradient id="gWaxIn" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#e5c886"/><stop offset="1" stop-color="#b38e4a"/></radialGradient>
</defs></svg>`);

// cubic bezier helpers
function bez(p, t) {
  const u = 1 - t;
  return [
    u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0],
    u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1],
  ];
}
function bezAngle(p, t) {
  const a = bez(p, Math.max(0, t - .01)), b = bez(p, Math.min(1, t + .01));
  return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
}
const leafD = (l) => `M0 0C${l * .22} ${-l * .26} ${l * .7} ${-l * .3} ${l} 0C${l * .7} ${l * .3} ${l * .22} ${l * .26} 0 0Z`;

function sprig(type, flat) {
  const line = type === 'line';
  const P = flat ? [[8, 62], [90, 74], [200, 52], [292, 20]] : [[8, 214], [70, 172], [150, 120], [292, 20]];
  const vb = flat ? '0 0 300 90' : '0 0 300 220';
  const ln = line ? ' class="ln" pathLength="1"' : '';
  const stroke = line ? 'fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"' : '';
  let out = `<path${ln} d="M${P[0]} C${P[1]} ${P[2]} ${P[3]}" ${line ? stroke : 'fill="none" stroke="#56633d" stroke-width="2.6" stroke-linecap="round"'}/>`;
  const ts = flat ? [.1, .2, .3, .42, .54, .66, .78, .9, .98] : [.1, .19, .28, .37, .47, .57, .67, .77, .86, .95];
  ts.forEach((t, i) => {
    const [x, y] = bez(P, t);
    const side = i % 2 ? 1 : -1;
    const ang = bezAngle(P, t) + side * rnd(38, 58);
    const l = (flat ? 34 : 54) * (1 - t * .45) * rnd(.85, 1.1);
    out += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})">` +
      (line ? `<path${ln} d="${leafD(l)}" ${stroke}/><path${ln} d="M2 0L${(l * .9).toFixed(1)} 0" ${stroke} opacity=".7"/>`
            : `<path d="${leafD(l)}" fill="url(#${i % 3 ? 'gLeaf' : 'gLeaf2'})"/><path d="M2 0L${(l * .88).toFixed(1)} 0" stroke="#dfe6c8" stroke-width=".7" opacity=".55"/>`) +
      `</g>`;
  });
  if (!flat) {
    [[.36, 1], [.6, .85]].forEach(([t, s]) => {
      const [x, y] = bez(P, t);
      const cx = x + 10, cy = y + 30 * s;
      out += `<path${ln} d="M${x} ${y} Q${x + 4} ${y + 12} ${cx} ${cy - 18 * s}" ${line ? stroke : 'fill="none" stroke="#56633d" stroke-width="1.6"'}/>`;
      out += `<g transform="translate(${cx} ${cy}) rotate(${rnd(8, 24).toFixed(0)}) scale(${s})">` +
        (line ? `<ellipse${ln} rx="24" ry="18" ${stroke}/><path${ln} d="M23 -3q7 3 0 6" ${stroke}/>`
              : `<ellipse rx="24" ry="18" fill="url(#gLemon)"/><path d="M23 -3q7 3 0 6" fill="#d9ab2a"/><ellipse cx="-9" cy="-7" rx="7" ry="3" fill="#fff" opacity=".4"/>`) +
        `</g>`;
    });
  }
  (flat ? [[.5, -10], [.86, -8]] : [[.5, -16], [.8, -14]]).forEach(([t, dy]) => {
    const [x, y] = bez(P, t);
    let petals = '';
    for (let k = 0; k < 5; k++) {
      petals += line
        ? `<ellipse${ln} cx="0" cy="-5.5" rx="3.2" ry="5.5" transform="rotate(${k * 72})" ${stroke}/>`
        : `<ellipse cx="0" cy="-5.5" rx="3.4" ry="5.8" transform="rotate(${k * 72})" fill="#fffaf0" stroke="#e6dcc3" stroke-width=".4"/>`;
    }
    out += `<g transform="translate(${x} ${y + dy}) scale(${flat ? .9 : 1.15})">${petals}<circle r="2.3" fill="${line ? 'currentColor' : '#e2b443'}"/></g>`;
  });
  return `<svg viewBox="${vb}" aria-hidden="true">${out}</svg>`;
}

function seal(text) {
  let d = '';
  const n = 44;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 50 + Math.sin(i * 1.7) * 1.6 + (i % 7 === 0 ? 3.5 : 0) + rnd(-.8, .8);
    d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1);
  }
  let laurel = '';
  for (let side of [-1, 1]) {
    for (let k = 0; k < 7; k++) {
      const a = (side < 0 ? 118 + k * 18 : 62 - k * 18) * Math.PI / 180;
      const x = Math.cos(a) * 30, y = Math.sin(a) * 30;
      const rot = (a * 180 / Math.PI) + (side < 0 ? 60 : -60) + 90;
      laurel += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.2" ry="5" transform="rotate(${rot.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#9a7834" opacity=".85"/>`;
    }
  }
  const fs = text.length > 3 ? 21 : 30;
  const font = /\d/.test(text) ? "'Cormorant Garamond',serif" : "'Great Vibes',cursive";
  return `<svg viewBox="-60 -60 120 120" aria-hidden="true">
    <path d="${d}Z" fill="url(#gWax)"/>
    <circle r="37" fill="url(#gWaxIn)" stroke="#8d6c2e" stroke-width="1.2" opacity=".95"/>
    <circle r="37" fill="none" stroke="#f6e3ad" stroke-width=".8" transform="translate(-.8 -.8)" opacity=".6"/>
    ${laurel}
    <text y="${fs * .33}" text-anchor="middle" font-family="${font}" font-size="${fs}" fill="#fbecc0" transform="translate(.9 1.1)">${text}</text>
    <text y="${fs * .33}" text-anchor="middle" font-family="${font}" font-size="${fs}" fill="#6b4f1e" font-weight="600">${text}</text>
  </svg>`;
}

// envelope liner: tiled watercolour-ish lemons
(function liner() {
  const tile = `<svg xmlns="${NS}" width="90" height="90" viewBox="0 0 90 90"><rect width="90" height="90" fill="#FFF9F0"/>
    <g transform="translate(22 26) rotate(-20)"><path d="M0 0C7-9 22-10 32 0 22 10 7 9 0 0Z" fill="#7f9058" opacity=".85"/></g>
    <g transform="translate(30 38) rotate(40)"><path d="M0 0C6-8 19-9 28 0 19 9 6 8 0 0Z" fill="#5f6f40" opacity=".8"/></g>
    <ellipse cx="44" cy="52" rx="11" ry="8.5" transform="rotate(20 44 52)" fill="#efcd4f"/>
    <g transform="translate(70 76) rotate(-60)"><path d="M0 0C5-6 14-7 20 0 14 7 5 6 0 0Z" fill="#8a9a78" opacity=".8"/></g>
    <circle cx="76" cy="16" r="3" fill="#fffaf0" stroke="#e2d6b8" stroke-width=".6"/><circle cx="76" cy="16" r="1" fill="#e2b443"/></svg>`;
  $('#liner').style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(tile)}")`;
})();

$$('[data-sprig]').forEach((el) => {
  el.innerHTML = sprig(el.dataset.sprig, el.classList.contains('ornament'));
  el.style.color = el.closest('.palette-sec, .story') ? 'rgba(255,248,230,.78)' : '#b08d4f';
});
$$('[data-seal]').forEach((el) => (el.innerHTML = seal(el.dataset.seal)));
$('#seal').innerHTML = seal('А&М');

/* ======================= TORN PAPER EDGES ======================= */
function tornPolygon(j = 1.1) {
  const pts = [];
  const edge = (from, to, fixed, horizontal, inward) => {
    for (let v = from; from < to ? v < to : v > to; v += (from < to ? 1 : -1) * rnd(1.2, 3.4)) {
      const off = rnd(0, j);
      pts.push(horizontal ? `${v.toFixed(2)}% ${(fixed + inward * off).toFixed(2)}%` : `${(fixed + inward * off).toFixed(2)}% ${v.toFixed(2)}%`);
    }
  };
  edge(0, 100, 0, true, 1);
  edge(0, 100, 100, false, -1);
  edge(100, 0, 100, true, -1);
  edge(100, 0, 0, false, 1);
  return `polygon(${pts.join(',')})`;
}
$$('.torn').forEach((el) => el.style.setProperty('--torn', tornPolygon(el.offsetWidth > 500 ? .7 : 1.4)));

/* ======================= INTRO ======================= */
const intro = $('#intro');
const sealBtn = $('#seal');
let opened = false;

function heroIn() {
  const tl = gsap.timeline();
  tl.from('.hero__name', { yPercent: 50, opacity: 0, duration: 1.4, stagger: .25, ease: 'power3.out' })
    .from('.hero__mono i', { scaleX: 0, duration: 1, ease: 'power2.out' }, '-=1')
    .from('.hero__mono b', { opacity: 0, scale: .8, duration: 1 }, '<')
    .to('.hero .ornament .ln', { strokeDashoffset: 0, duration: 1.6, stagger: .03, ease: 'power1.inOut' }, '-=1.2')
    .from(['.hero__sub', '.hero__date', '.hero__place'], { opacity: 0, y: 20, duration: 1, stagger: .15 }, '-=1.4')
    .from('.hero__sprig', { opacity: 0, scale: .6, duration: 1.8, ease: 'power3.out', stagger: .2 }, 0);
}

function openEnvelope() {
  if (opened) return;
  opened = true;
  sealBtn.style.animation = 'none';
  const tl = gsap.timeline({
    onComplete() {
      intro.remove();
      document.body.classList.remove('is-locked');
      ScrollTrigger.refresh();
    },
  });
  tl.to('.intro__hint', { opacity: 0, duration: .3 })
    .to(sealBtn, { scale: 1.2, duration: .18, ease: 'power2.out' }, 0)
    .to(sealBtn, { scale: 0, rotate: 50, opacity: 0, duration: .4, ease: 'back.in(2)' })
    .to('#flap', { rotateX: 180, duration: 1.1, ease: 'power2.inOut' }, '-=.15')
    .set('#flap', { zIndex: 1 }, '-=.55')
    .to('.env__card', { yPercent: -72, duration: 1.1, ease: 'power3.out' }, '-=.25')
    .set('.env__card', { zIndex: 7 })
    .to('.env__card', { yPercent: -30, scale: 3.4, opacity: 0, duration: 1.1, ease: 'power2.in' }, '+=.55')
    .to(['.env__back', '.env__pocket', '#flap', '.intro__top'], { opacity: 0, duration: .6 }, '<')
    .to(intro, { opacity: 0, duration: .8 }, '-=.45')
    .add(heroIn, '-=.6');
}
sealBtn.addEventListener('click', openEnvelope);
$('#env').addEventListener('click', openEnvelope);

/* ======================= PETALS ======================= */
(function petals() {
  const cv = $('#petals');
  const ctx = cv.getContext('2d');
  let w, h, dpr, run = true;
  const items = Array.from({ length: 22 }, () => ({}));
  const reset = (p, top) => Object.assign(p, {
    x: rnd(0, 1), y: top ? rnd(-.2, 0) : rnd(0, 1), s: rnd(5, 11), vy: rnd(.00025, .0006), vx: rnd(-.0002, .0002),
    r: rnd(0, 6.28), vr: rnd(-.02, .02), ph: rnd(0, 6.28), kind: Math.random() < .3 ? 'leaf' : 'petal',
  });
  items.forEach((p) => reset(p, false));
  function size() { dpr = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; }
  size(); addEventListener('resize', size);
  new IntersectionObserver(([e]) => { run = e.isIntersecting; if (run) requestAnimationFrame(frame); }).observe(cv);
  function frame(t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    items.forEach((p) => {
      p.y += p.vy * 16; p.x += p.vx * 16 + Math.sin(t / 1400 + p.ph) * .0004; p.r += p.vr;
      if (p.y > 1.05) reset(p, true);
      ctx.save(); ctx.translate(p.x * w, p.y * h); ctx.rotate(p.r);
      ctx.scale(1, .55 + .45 * Math.abs(Math.sin(t / 900 + p.ph)));
      ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * .6, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.kind === 'leaf' ? 'rgba(138,154,120,.55)' : 'rgba(255,250,238,.95)';
      ctx.strokeStyle = p.kind === 'leaf' ? 'rgba(90,105,70,.4)' : 'rgba(199,165,106,.55)';
      ctx.lineWidth = .8; ctx.fill(); ctx.stroke(); ctx.restore();
    });
    if (run) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* ======================= SCROLL ======================= */
// line-art drawing on scroll
$$('[data-sprig="line"]').forEach((el) => {
  if (el.dataset.draw === 'intro') return;
  gsap.to($$('.ln', el), {
    strokeDashoffset: 0, ease: 'none', stagger: .015,
    scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 45%', scrub: true },
  });
});

// collage parallax
$$('.collage figure').forEach((el) => {
  gsap.to(el, { y: +el.dataset.speed, ease: 'none', scrollTrigger: { trigger: '.collage', start: 'top bottom', end: 'bottom top', scrub: true } });
});
gsap.from('.collage figure', { opacity: 0, y: 80, rotate: (i) => (i % 2 ? 12 : -12), duration: 1.3, stagger: .15, ease: 'power3.out', scrollTrigger: { trigger: '.collage', start: 'top 80%' } });

// cream disc grows out of the dark
gsap.fromTo('#arcDisc', { clipPath: 'circle(22% at 50% 100%)' }, {
  clipPath: 'circle(125% at 50% 100%)', ease: 'none',
  scrollTrigger: { trigger: '#arc', start: 'top 85%', end: 'top 5%', scrub: true },
});
gsap.from('.medal', { y: 60, opacity: 0, scale: .8, stagger: .15, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.medals', start: 'top 80%' } });
gsap.from('.medal__seal svg', { rotate: -120, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: '.medals', start: 'top 80%' } });

// menu card rises and sprigs grow
gsap.from('#menu', { y: 120, rotate: -3, opacity: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '#menu', start: 'top 85%' } });
gsap.from('.menu__sprig', { scale: .4, opacity: 0, duration: 1.6, ease: 'power3.out', stagger: .3, scrollTrigger: { trigger: '#menu', start: 'top 70%' } });

// palette cards fan out from a stack
gsap.from('.pcard', {
  x: (i, el) => {
    const c = el.parentElement.getBoundingClientRect(), r = el.getBoundingClientRect();
    return c.left + c.width / 2 - (r.left + r.width / 2);
  },
  rotate: (i) => (i - 1.5) * 9, y: 60, ease: 'none',
  scrollTrigger: { trigger: '.cards', start: 'top 90%', end: 'top 35%', scrub: true, invalidateOnRefresh: true },
});

// reveals
ScrollTrigger.batch('.reveal', {
  start: 'top 88%', once: true,
  onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: .14, ease: 'power3.out' }),
});
gsap.from('.place__img', { rotate: -10, y: 80, opacity: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.place', start: 'top 75%' } });

/* ======================= COUNTDOWN ======================= */
(function countdown() {
  const u = {};
  $$('#countdown [data-unit]').forEach((b) => (u[b.dataset.unit] = b));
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

/* ======================= RSVP → PLACE CARD =======================
   Демо: відповідь зберігається лише в браузері.
   Для реальних відповідей вкажіть ENDPOINT (Formspree, Google Apps Script тощо). */
const ENDPOINT = '';
$('#rsvp-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const data = Object.fromEntries(new FormData(form));
  if (ENDPOINT) {
    try { await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) }); } catch (_) {}
  }
  localStorage.setItem('rsvp-lemon', JSON.stringify(data));
  $('#pcName').textContent = data.name.trim().split(/\s+/)[0];
  $('#pcText').textContent = data.attend === 'no' ? 'будемо сумувати' : 'ваше місце чекає';
  const card = $('#placecard');
  gsap.timeline()
    .to('#rsvpPaper', { y: -40, opacity: 0, scale: .96, duration: .6, ease: 'power2.in' })
    .add(() => { $('#rsvpPaper').hidden = true; card.hidden = false; ScrollTrigger.refresh(); })
    .fromTo(card, { rotateX: 75, y: 60, opacity: 0, transformOrigin: '50% 100%' }, { rotateX: 0, y: 0, opacity: 1, duration: 1.2, ease: 'power3.out' })
    .from('.placecard__sprig', { scale: .3, opacity: 0, duration: 1.2, stagger: .2, ease: 'power3.out' }, '-=.6')
    .from('.placecard__name', { opacity: 0, y: 14, duration: .8 }, '-=1');
});
