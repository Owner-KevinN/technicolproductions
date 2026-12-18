import { openDetail } from './dialog.js';
import './resumes.js';
import { startMediaTabs } from './media-tabs.js';
import { findPhotoBySrc } from './portfolio.js';
import { openPhotoLightbox } from './lightbox.js';
import { startCompositions } from './compositions.js';

document.documentElement.classList.add('js');

const menu = document.querySelector('#menu-toggle');
const nav = document.querySelector('#primary-nav');
const navLinks = [...nav.querySelectorAll('a')];
const home = document.querySelector('.brand');
const legacyDestinations = new Map([
  ['#capabilities', '#disciplines'], ['#career', '#experience'],
  ['#field-notes', '#experience'], ['#portfolio', '#work'],
  ['#resumes', '#documents'], ['#booking', '#dispatch'],
]);

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
}

function updateActiveLink() {
  const current = location.hash || '#home';
  for (const link of [home, ...navLinks]) {
    if (link.hash === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function resolveHash() {
  const replacement = legacyDestinations.get(location.hash);
  if (replacement) {
    history.replaceState(null, '', replacement);
    document.querySelector(replacement)?.scrollIntoView();
  }
  updateActiveLink();
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
for (const link of navLinks) {
  link.addEventListener('click', () => {
    if (menu.getAttribute('aria-expanded') !== 'true') return;
    const region = document.querySelector(link.hash);
    if (region) {
      region.tabIndex = -1;
      region.focus({ preventScroll: true });
    }
    setMenu(false);
  });
}
window.addEventListener('hashchange', resolveHash);
resolveHash();

const video = document.querySelector('#hero-logo');
const playback = document.querySelector('#logo-playback');

function reflectPlayback() {
  playback.textContent = video.paused ? 'Play Logo Animation' : 'Pause Logo Animation';
}

function autoplayLogo() {
  video.defaultMuted = true;
  video.muted = true;
  video.play().catch(reflectPlayback);
}

playback.hidden = false;
video.addEventListener('play', reflectPlayback);
video.addEventListener('pause', reflectPlayback);
video.addEventListener('error', reflectPlayback);
playback.addEventListener('click', () => {
  if (video.paused) autoplayLogo();
  else video.pause();
});
if (document.readyState === 'complete') autoplayLogo();
else document.addEventListener('DOMContentLoaded', autoplayLogo, { once: true });
reflectPlayback();

startMediaTabs();
startCompositions();

for (const trigger of document.querySelectorAll('[data-archive-photo]')) {
  trigger.addEventListener('click', async (event) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    try {
      const photo = await findPhotoBySrc(trigger.href);
      if (!photo) throw new Error('Photo metadata unavailable');
      openPhotoLightbox([photo], 0, trigger);
    } catch {
      location.assign(trigger.href);
    }
  });
}

for (const trigger of document.querySelectorAll('[data-tale-open]')) {
  trigger.addEventListener('click', () => {
    const id = trigger.dataset.taleOpen;
    const card = trigger.closest('.tale-card');
    const tpl = id ? document.getElementById(`tale-${id}`) : null;
    if (!(tpl instanceof HTMLTemplateElement)) return;
    const heading = card?.querySelector('h3')?.textContent || 'Tale from the Backline';
    openDetail(heading, tpl.content.cloneNode(true), trigger, 'media-lightbox');
  });
}

function startSlideshow() {
  import('./background.js')
    .then(({ startBackground }) => startBackground())
    .catch(() => { /* The opening photo stays in view if the manifest cannot load. */ });
}
if (document.readyState === 'complete') startSlideshow();
else document.addEventListener('DOMContentLoaded', startSlideshow, { once: true });

// Wire searchable, category-grouped I.A.T.S.E. Local 42 Credits Archive drawer
const creditsDrawer = document.querySelector('.credits-archive');
if (creditsDrawer) {
  const filterTabs = [...creditsDrawer.querySelectorAll('[data-credit-filter]')];
  const searchInput = creditsDrawer.querySelector('.credits-search');
  const statusEl = creditsDrawer.querySelector('.credits-status');
  const groups = [...creditsDrawer.querySelectorAll('[data-credit-group]')];
  let activeCategory = 'all';

  function filterCredits() {
    const query = (searchInput?.value || '').trim().toLowerCase();
    const terms = query.split(/\s+/).filter(Boolean);
    let shownRows = 0;

    for (const grp of groups) {
      const cat = grp.dataset.creditGroup;
      const catMatch = activeCategory === 'all' || cat === activeCategory;
      const rows = [...grp.querySelectorAll('tbody tr')];
      let groupShown = 0;
      for (const row of rows) {
        const text = row.textContent.toLowerCase();
        const match = catMatch && terms.every((t) => text.includes(t));
        row.hidden = !match;
        if (match) {
          groupShown++;
          shownRows++;
        }
      }
      grp.hidden = !catMatch || groupShown === 0;
    }

    if (statusEl) {
      statusEl.textContent = `${shownRows} verified credit ${shownRows === 1 ? 'entry' : 'entries'} shown`;
    }
  }

  for (const tab of filterTabs) {
    tab.addEventListener('click', () => {
      activeCategory = tab.dataset.creditFilter || 'all';
      for (const candidate of filterTabs) {
        candidate.setAttribute('aria-pressed', String(candidate === tab));
      }
      filterCredits();
    });
  }
  searchInput?.addEventListener('input', filterCredits);
  filterCredits();
}

const form = document.querySelector('#dispatch-form');
const engagement = document.querySelector('#engagement-type');
const disciplines = [...form.querySelectorAll('input[type="checkbox"]')];
const status = document.querySelector('#dispatch-status');
const submit = form.querySelector('[type="submit"]');

function validateDisciplines() {
  const required = Boolean(engagement.value) && engagement.value !== 'General Inquiry';
  const message = required && !disciplines.some((input) => input.checked)
    ? 'Select at least one discipline for this call.' : '';
  disciplines[0].setCustomValidity(message);
}
engagement.addEventListener('change', validateDisciplines);
for (const input of disciplines) input.addEventListener('change', validateDisciplines);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  validateDisciplines();
  if (!form.reportValidity() || submit.disabled) return;

  const payload = new URLSearchParams(new FormData(form));
  submit.disabled = true;
  status.textContent = 'Sending your inquiry…';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: payload,
    });
    if (!response.ok) throw new Error('Submission failed');
    form.reset();
    validateDisciplines();
    status.textContent = 'Inquiry sent. Kevin will follow up to confirm availability.';
  } catch {
    status.textContent = 'Your inquiry could not be sent. Your entries are still here. Try again, or call, text, or email Kevin directly.';
  } finally {
    submit.disabled = false;
  }
});

// Box newly rendered links as well as the initial HTML links.
function boxSiteLink(link) {
  if (!(link instanceof HTMLAnchorElement) || !link.hasAttribute('href')) return;
  if (!link.matches('.button, .brand, .company-logo, .imdb-badge, [data-archive-photo]')) {
    link.classList.add('link-box');
  }
  if (/^https?:$/.test(link.protocol) && link.origin !== location.origin) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
}
document.querySelectorAll('a[href]').forEach(boxSiteLink);
if (document.body) {
  const linkObserver = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof Element) {
          if (node.matches('a[href]')) boxSiteLink(node);
          node.querySelectorAll('a[href]').forEach(boxSiteLink);
        }
      }
    }
  });
  linkObserver.observe(document.body, { childList: true, subtree: true });
}
for (const mark of document.querySelectorAll('.brand-logo-video')) {
  mark.defaultMuted = true;
  mark.muted = true;
  mark.play().catch(() => {});
}
