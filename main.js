// ---- Site settings: change these before going live -------------------------
const CONFIG = {
  email: 'info@dtst.sa', // inbox that receives consultation requests
};

// Short interface strings used by the script (page copy is in index.html / i18n.js, projects in work.js)
const UI = {
  en: { flow: ['Business analysis', 'Wireframing', 'UI/UX', 'Prototyping', 'Development', 'Deployment'], see: 'See the project ↓', visitOrg: 'Visit the organisation', visit: 'Visit live site', did: 'Scope of the work', close: 'Close', active: 'Active',
        st: 'Through an outsourcing contract', team: '',
        cats: { portals: 'Portal', platforms: 'Platform', analysis: 'Analysis', servicenow: 'ServiceNow' },
        bad: 'Please add your name and a valid email.', ok: 'Your email app should now open with the request ready to send.' },
  ar: { flow: ['تحليل الأعمال', 'المخططات الأولية', 'UI/UX', 'النموذج التفاعلي', 'التطوير', 'النشر'], see: 'شاهد المشروع ↓', visitOrg: 'موقع الجهة', visit: 'زيارة الموقع', did: 'نطاق العمل', close: 'إغلاق', active: 'قائم',
        st: 'ضمن عقد إسناد', team: '',
        cats: { portals: 'بوابة', platforms: 'منصة', analysis: 'تحليل', servicenow: 'استشارات ServiceNow' },
        bad: 'يرجى إدخال الاسم وبريد إلكتروني صحيح.', ok: 'سيفتح تطبيق البريد لديك والطلب جاهز للإرسال.' },
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
document.documentElement.classList.add('js');
let lang = 'ar';

// ---- Logos: logos/<name>.svg, then .png, then the name set in type ----------
function logoFail(img) {
  if (!img.dataset.triedPng) { img.dataset.triedPng = '1'; img.src = `logos/${img.dataset.logo}.png`; return; }
  const s = document.createElement('span');
  s.className = 'nologo';
  s.textContent = img.dataset.name;
  img.replaceWith(s);
}
const logoTag = (logo, name) => logo
  ? `<img src="logos/${logo}.svg" alt="${name}" data-logo="${logo}" data-name="${name}" loading="lazy" onerror="logoFail(this)">`
  : `<span class="nologo">${name}</span>`;

const ARCS = '<svg class="cover__arcs" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M40 10A90 90 0 0 1 40 190"/><path d="M40 40A60 60 0 0 1 40 160"/><path d="M40 70A30 30 0 0 1 40 130"/></g></svg>';
const cover = (w, name) => `<div class="cover">${ARCS}<span class="cover__logo">${logoTag(w.logo, name)}</span></div>`;

// ---- Project showcase: a list of projects and a screen that shows the selected one ----
let cat = 'all', sel = WORK[0].id;
// the capture of the site in the visitor's language, or the other language when there is only one
const shotSrc = w => 'shots/' + (w.shots[lang] || w.shots.en || w.shots.ar);
// Work that is not a public site: the screen shows its figures and a before/after diagram
function brief(w, name) {
  const b = w.brief[lang];
  return `<div class="brief">
    <div class="brief__top">
      <span class="brief__logo">${logoTag(w.logo, name)}</span>
      <div class="brief__stats">${b.stats.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>
    </div>
    <div class="brief__flow">
      <div class="brief__col">
        <p class="label">${b.before}</p>
        <div class="brief__many${b.many ? ' brief__many--named' : ''}">${(b.many || Array.from({ length: +b.stats[0][0] || 0 }, (_, i) => i + 1)).map(t => `<i>${t}</i>`).join('')}</div>
      </div>
      <i class="arr brief__arrow">→</i>
      <div class="brief__col">
        <p class="label">${b.after}</p>
        <ol class="brief__steps">${b.steps.map(s => `<li>${s}</li>`).join('')}</ol>
      </div>
    </div>
    <p class="brief__note">${b.note}</p>
  </div>`;
}
const host = u => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

function renderStage() {
  const w = WORK.find(x => x.id === sel), t = UI[lang], [name, sum, points] = w[lang];
  const isLive = w.shot; // the public site itself is the work
  $('#stage').innerHTML = `
    <div class="screen">
      <div class="screen__bar">
        <span class="dots"><i></i><i></i><i></i></span>
        <span class="screen__url">${isLive && w.url ? host(w.url) : name}</span>
        ${w.url ? `<a class="screen__btn" href="${w.url}" target="_blank" rel="noopener" aria-label="${t.visit}">↗</a>` : ''}
      </div>
      <div class="screen__view" id="view">${w.shot ? `<div class="pagecap" tabindex="0" aria-label="${name}"><img src="${shotSrc(w)}" alt=""></div>` : w.brief ? brief(w, name) : cover(w, name)}</div>
    </div>
    <div class="pinfo">
      <div>
        <span class="label">${t.cats[w.cat]}</span>
        ${t[w.via] ? `<p class="pinfo__who">${t[w.via]}</p>` : ''}
        <h3>${name}</h3>
        <p>${sum}</p>
      </div>
      <div>
        <h4>${t.did}</h4>
        <ul>${points.map(x => `<li>${x}</li>`).join('')}</ul>
        ${w.url ? `<a class="tlink" href="${w.url}" target="_blank" rel="noopener"><span>${isLive ? t.visit : t.visitOrg}</span><i class="arr">↗</i></a>` : ''}
      </div>
    </div>`;
}

function renderWork() {
  const t = UI[lang], rows = WORK.filter(w => cat === 'all' || w.cat === cat);
  if (!rows.some(w => w.id === sel)) sel = rows[0].id;
  $('#workList').innerHTML = rows.map(w => `<li><button type="button" class="pl${w.id === sel ? ' is-on' : ''}" data-id="${w.id}"><span>${w[lang][0]}</span><span class="label">${t.cats[w.cat]}</span></button></li>`).join('');
  $$('#filters button').forEach(b => {
    const c = b.dataset.cat;
    b.classList.toggle('is-on', c === cat);
    $('i', b).textContent = c === 'all' ? WORK.length : WORK.filter(w => w.cat === c).length;
  });
  renderStage();
}
$$('#filters button').forEach(b => b.addEventListener('click', () => { cat = b.dataset.cat; renderWork(); }));
$('#workList').addEventListener('click', e => {
  const b = e.target.closest('.pl');
  if (!b) return;
  sel = b.dataset.id;
  $$('.pl').forEach(x => x.classList.toggle('is-on', x === b));
  renderStage();
});

// ---- Clients wall and contracts ---------------------------------------------
// Only entities whose logo file exists are shown: logos/<name>.svg, then .png
function renderWall() {
  const seen = new Set(), t = UI[lang];
  const tiles = hidden => WORK.filter(w => w.via === 'team' && w.url && !seen.has(w.url + hidden) && seen.add(w.url + hidden))
    .map(w => `<li${hidden ? ' aria-hidden="true"' : ''}><button type="button" class="wl" data-id="${w.id}"${hidden ? ' tabindex="-1"' : ''}>
      <span class="wl__name">${w[lang][0]}</span>
      <span class="wl__tip"><b>${w[lang][0]}</b><span>${w[lang][1]}</span><i>${t.see}</i></span>
    </button></li>`).join('');
  // the row is repeated so the carousel can loop without a gap
  $('#logoWall').innerHTML = tiles('') + tiles(1) + tiles(2) + tiles(3);
}
renderWall();
$('#logoWall').addEventListener('click', e => {
  const b = e.target.closest('.wl');
  if (!b) return;
  cat = 'all'; sel = b.dataset.id;
  renderWork();
  $('#work').scrollIntoView({ behavior: 'smooth' });
});
function renderContracts() {
  const t = UI[lang];
  $('#contracts').innerHTML = CONTRACTS.map(c => {
    const [what, since, text, alias] = c[lang], name = c.name || alias;
    const link = s => c.url ? `<a href="${c.url}" target="_blank" rel="noopener">${s}</a>` : s;
    return `<li class="ct${c.logo ? '' : ' ct--plain'}">
      ${c.logo ? `<a class="ct__logo${c.dark ? ' ct__logo--dark' : ''}" href="${c.url}" target="_blank" rel="noopener">${logoTag(c.logo, name)}</a>` : ''}
      <div class="ct__main">
        <h3>${link(name)}${c.active ? `<span class="ct__badge">${t.active}</span>` : ''}</h3>
        <p class="ct__meta">${what} · ${since}</p>
        <p>${text}</p>
      </div>
    </li>`;
  }).join('');
}
const renderAll = () => { renderWork(); renderWall(); renderContracts(); if (window.renderFlow) renderFlow(); };

// ---- Language switch -------------------------------------------------------
const nodes = $$('[data-i18n], [data-i18n-html]');
const EN = {};
nodes.forEach(n => {
  const k = n.dataset.i18n || n.dataset.i18nHtml;
  if (!(k in EN)) EN[k] = n.dataset.i18nHtml ? n.innerHTML : n.textContent;
});
const TITLE = { en: document.title, ar: 'حلول التحول الرقمي للتقنيات | 17 عامًا في خدمة التحول الرقمي الحكومي' };

function setLang(l, save = true) {
  lang = l;
  const dict = l === 'ar' ? AR : EN;
  nodes.forEach(n => {
    if (n.dataset.i18nHtml) n.innerHTML = dict[n.dataset.i18nHtml] ?? EN[n.dataset.i18nHtml];
    else n.textContent = dict[n.dataset.i18n] ?? EN[n.dataset.i18n];
  });
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  document.title = TITLE[l];
  $('#langBtn').textContent = l === 'ar' ? 'English' : 'عربي';
  renderAll();
  if (save) try { localStorage.setItem('dtst-lang', l); } catch {}
}
$('#langBtn').addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar'));
// Arabic is the default; English only when the visitor chose it before
let start = 'ar';
try { if (localStorage.getItem('dtst-lang') === 'en') start = 'en'; } catch {}
setLang(start, false);

// ---- Services carousel: circles under the row, one per position ---------------
const svcRow = $('#svcRow'), svcDots = $('#svcDots');
const svcStep = () => svcRow.firstElementChild.offsetWidth + 16;
function markDot() {
  const i = Math.min(svcDots.children.length - 1, Math.round(Math.abs(svcRow.scrollLeft) / svcStep()));
  [...svcDots.children].forEach((d, k) => { d.classList.toggle('is-on', k === i); d.setAttribute('aria-current', k === i); });
}
function renderDots() {
  const per = Math.max(1, Math.round((svcRow.clientWidth + 16) / svcStep()));
  const pages = Math.max(1, svcRow.children.length - per + 1);
  svcDots.innerHTML = Array.from({ length: pages }, (_, i) => `<button type="button" aria-label="${i + 1}"></button>`).join('');
  markDot();
}
svcDots.addEventListener('click', e => {
  const i = [...svcDots.children].indexOf(e.target.closest('button'));
  if (i >= 0) svcRow.scrollTo({ left: i * svcStep() * (document.documentElement.dir === 'rtl' ? -1 : 1), behavior: 'smooth' });
});
svcRow.addEventListener('scroll', markDot, { passive: true });
addEventListener('resize', renderDots);
renderDots();

// ---- Text size: A- / A+ in the header ----------------------------------------
let fs = 0;
try { fs = +localStorage.getItem('dtst-fs') || 0; } catch {}
function setFs(n) {
  fs = Math.min(2, Math.max(0, n));
  document.documentElement.dataset.fs = fs;
  $('#fsDown').disabled = fs === 0;
  $('#fsUp').disabled = fs === 2;
  try { localStorage.setItem('dtst-fs', fs); } catch {}
  dispatchEvent(new Event('resize'));
}
$('#fsUp').addEventListener('click', () => setFs(fs + 1));
$('#fsDown').addEventListener('click', () => setFs(fs - 1));
setFs(fs);

// ---- Greyscale mode --------------------------------------------------------
const grayBtn = $('#grayBtn');
const setGray = on => {
  if (on) document.documentElement.dataset.gray = '1'; else delete document.documentElement.dataset.gray;
  grayBtn.setAttribute('aria-pressed', on);
};
setGray(document.documentElement.dataset.gray === '1');
grayBtn.addEventListener('click', () => {
  const on = !document.documentElement.dataset.gray;
  setGray(on);
  try { localStorage.setItem('dtst-gray', on ? '1' : '0'); localStorage.removeItem('dtst-a11y'); } catch {}
});

// ---- Light / dark mode -----------------------------------------------------
$('#themeBtn').addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('dtst-theme', t); } catch {}
});

// ---- Nav, mobile menu, sticky button --------------------------------------
const nav = $('#nav'), sticky = $('#sticky'), contact = $('#contact');
function onScroll() {
  nav.classList.toggle('is-solid', scrollY > 20);
  const nearContact = contact.getBoundingClientRect().top < innerHeight;
  sticky.classList.toggle('is-on', scrollY > 500 && !nearContact);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
$('#burger').addEventListener('click', () => $('#navLinks').classList.toggle('is-open'));
$$('#navLinks a').forEach(a => a.addEventListener('click', () => $('#navLinks').classList.remove('is-open')));

// ---- Offer buttons preselect the matching request type ---------------------
const OFFER = { health: 'Portal health check', discovery: 'Discovery sprint', build: 'Build / embedded experts', outsourcing: 'Outsourcing', consult: 'Consulting' };
$$('[data-offer]').forEach(a => a.addEventListener('click', () => {
  const r = $(`input[name="need"][value="${OFFER[a.dataset.offer]}"]`);
  if (r) r.checked = true;
}));

// ---- Contact form: opens the visitor's mail app with the request filled in --
$('#mailLink').href = 'mailto:' + CONFIG.email;
$('#mailLink').textContent = CONFIG.email;
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, d = new FormData(f), st = $('#formStatus');
  const okName = d.get('name').trim().length > 1;
  const okMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.get('email').trim());
  f.elements.name.classList.toggle('is-bad', !okName);
  f.elements.email.classList.toggle('is-bad', !okMail);
  if (!okName || !okMail) { st.textContent = UI[lang].bad; st.classList.add('is-err'); return; }
  const body = [
    `Request: ${d.get('need')}`, `Name: ${d.get('name')}`, `Organisation: ${d.get('org')}`,
    `Email: ${d.get('email')}`, `Phone: ${d.get('phone')}`, '', d.get('msg'),
  ].join('\n');
  location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('Consultation request: ' + d.get('need'))}&body=${encodeURIComponent(body)}`;
  st.classList.remove('is-err');
  st.textContent = UI[lang].ok;
});

// ---- Hero: one project moving through the five stages of our workflow ---------
(function () {
  const flow = $('#flow');
  if (!flow) return;
  const stages = $$('.flow__stage', flow), DUR = [4400, 4200, 3800, 4800, 4600, 7000], LAST = DUR.length - 1;
  const TITLES = {
    en: ['01  analysis', '02  wireframe', '03  design', '04  prototype', '05  build'],
    ar: ['01  التحليل', '02  المخطط الأولي', '03  التصميم', '04  النموذج التفاعلي', '05  البناء'],
  };
  // the words drawn inside the animation, in the page language
  const FT = {
    en: { req: 'requirements', map: 'process map', home: 'home', form: 'request form', done: 'confirmation', proto: '✓ clickable prototype approved before build', build: '✓ build     ✓ tests     ✓ accessibility', live: 'live' },
    ar: { req: 'المتطلبات', map: 'خريطة الإجراءات', home: 'الرئيسية', form: 'نموذج الطلب', done: 'التأكيد', proto: '✓ نموذج تفاعلي معتمد قبل البناء', build: '✓ البناء     ✓ الاختبارات     ✓ سهولة الوصول', live: 'مباشر' },
  };
  const setTitle = () => { $('#flowTitle').textContent = s === LAST ? host(SITES[site].url) : TITLES[lang][s]; };
  function setWords() {
    const ar = lang === 'ar';
    $$('[data-ft]', flow).forEach(el => {
      el.textContent = FT[lang][el.dataset.ft];
      if (!el.dataset.xAr) return;
      // Arabic labels start from the right edge of the box they name
      if (!el.dataset.xEn) el.dataset.xEn = el.getAttribute('x');
      el.setAttribute('x', ar ? el.dataset.xAr : el.dataset.xEn);
      el.setAttribute('direction', ar ? 'rtl' : 'ltr');
    });
  }
  // each loop ends on a different site our team worked on
  const SITES = ['vision2030', 'hrdf', 'redsea'].map(id => WORK.find(w => w.id === id));
  const setShot = () => { shot.src = shotSrc(SITES[site]); };
  const fxBtn = $('#fxBtn'), shot = $('#flowShot');
  let s = 0, site = 0, timer = 0;
  // stopped by the visitor with the hero button, or by their reduce-motion setting
  let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { const v = localStorage.getItem('dtst-fx'); if (v) still = v === 'off'; } catch {}

  function mark() {
    $$('#flowSteps li').forEach((li, i) => { li.classList.toggle('is-on', i === s); li.classList.toggle('is-done', i < s); });
  }
  function show(n) {
    s = n;
    flow.dataset.stage = n;
    flow.style.setProperty('--dur', DUR[n] + 'ms');
    stages.forEach((el, i) => el.classList.toggle('is-on', i === n));
    setTitle();
    mark();
    clearTimeout(timer);
    if (!still) timer = setTimeout(next, DUR[n]);
  }
  function next() {
    if (s === LAST) { site = (site + 1) % SITES.length; setShot(); }
    show((s + 1) % DUR.length);
  }
  window.renderFlow = () => {
    $('#flowSteps').innerHTML = UI[lang].flow.map((t, i) => `<li><button type="button" data-s="${i}"><b>0${i + 1}</b>${t}</button></li>`).join('');
    mark();
    setShot();
    setWords();
    setTitle();
  };
  $('#flowSteps').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) show(+b.dataset.s);
  });
  fxBtn.addEventListener('click', () => {
    still = !still;
    fxBtn.setAttribute('aria-pressed', still);
    try { localStorage.setItem('dtst-fx', still ? 'off' : 'on'); } catch {}
    flow.classList.toggle('is-paused', still);
    if (still) { clearTimeout(timer); return; }
    if (flow.classList.contains('flow--static')) { flow.classList.remove('flow--static'); show(0); }
    else timer = setTimeout(next, DUR[s] / 2);
  });

  fxBtn.setAttribute('aria-pressed', still);
  renderFlow();
  // when motion is off from the start, show the finished, deployed stage
  if (still) flow.classList.add('flow--static');
  show(still ? LAST : 0);
})();

// ---- Scroll reveal ---------------------------------------------------------
const io = new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
}), { threshold: 0.1 });
$$('.head, .svc article, .offers article, .steps li, .team article, .why article, .contracts').forEach(el => { el.classList.add('rv'); io.observe(el); });

// ---- Menu: mark the section the visitor is in ---------------------------------
const navA = $$('#navLinks a'), navSec = navA.map(a => $(a.getAttribute('href')));
function spy() {
  const y = innerHeight * .35;
  let on = -1;
  navSec.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) on = i; });
  navA.forEach((a, i) => { a.classList.toggle('is-on', i === on); i === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
}
addEventListener('scroll', spy, { passive: true });
addEventListener('resize', spy);
spy();

$('#year').textContent = new Date().getFullYear();
