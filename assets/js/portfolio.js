import { openPhotoLightbox } from './lightbox.js';
import { mountVideos, stopVideos } from './videos.js';

let indexPromise;
const sectionCache = new Map();

export function loadPortfolioIndex() {
  indexPromise ??= fetch(new URL('../portfolio/portfolio-index.json', import.meta.url))
    .then((response) => {
      if (!response.ok) throw new Error('Portfolio index request failed');
      return response.json();
    })
    .catch((err) => {
      indexPromise = undefined;
      throw err;
    });
  return indexPromise;
}

export function loadPortfolioSection(sectionUrl) {
  if (!sectionCache.has(sectionUrl)) {
    const req = fetch(new URL('../../' + sectionUrl, import.meta.url))
      .then((response) => {
        if (!response.ok) throw new Error('Section request failed');
        return response.json();
      })
      .catch((err) => {
        sectionCache.delete(sectionUrl);
        throw err;
      });
    sectionCache.set(sectionUrl, req);
  }
  return sectionCache.get(sectionUrl);
}

export async function findPhotoBySrc(href) {
  const index = await loadPortfolioIndex();
  const targetHref = new URL(href, location.href).href;
  const hit = index.searchIndex.find((item) => new URL(item.src, location.href).href === targetHref);
  if (!hit) return null;
  const secMeta = index.sections.find((s) => s.slug === hit.s);
  if (!secMeta) return hit;
  const secData = await loadPortfolioSection(secMeta.sectionUrl);
  const group = secData.groups.find((g) => g.id === hit.g);
  return group?.photos?.[hit.i] || hit;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function button(label, className = 'button secondary') {
  const node = element('button', className, label);
  node.type = 'button';
  return node;
}

function picture({ src, alt, width, height }, lazy = false) {
  const img = element('img');
  img.src = src;
  img.alt = alt || '';
  if (width && height) {
    img.width = width;
    img.height = height;
  }
  if (lazy) img.loading = 'lazy';
  img.decoding = 'async';
  return img;
}

export async function mountPictures(container) {
  const index = await loadPortfolioIndex();
  const { sections, searchIndex } = index;

  // Top toolbar: always-accessible global search + filter pills
  const toolbar = element('div', 'portfolio-toolbar');
  const searchWrap = element('label', 'portfolio-search-label', 'Search Portfolio Archive');
  const search = element('input');
  search.type = 'search';
  search.placeholder = 'Search by artist, tour, venue, city, or year (e.g. Metallica, TSO, Fiji, 2009)…';
  searchWrap.append(search);
  const clear = button('Clear Search', 'button secondary compact');
  clear.hidden = true;
  toolbar.append(searchWrap, clear);

  // Category filter pills
  const filterBar = element('div', 'portfolio-filter-bar');
  filterBar.setAttribute('role', 'group');
  filterBar.setAttribute('aria-label', 'Filter portfolio collections by discipline');
  const filters = [{ key: 'all', label: 'All Collections' }];
  const seenKeys = new Set();
  for (const s of sections) {
    if (!seenKeys.has(s.filterKey)) {
      seenKeys.add(s.filterKey);
      filters.push({ key: s.filterKey, label: s.filterLabel });
    }
  }
  let activeFilter = 'all';
  const filterButtons = new Map();

  const categories = element('div', 'archive-sections');
  const sectionCards = [];

  for (const f of filters) {
    const pill = button(f.label, 'button secondary compact filter-pill');
    pill.setAttribute('aria-pressed', String(f.key === 'all'));
    pill.addEventListener('click', () => {
      activeFilter = f.key;
      for (const [k, btn] of filterButtons) btn.setAttribute('aria-pressed', String(k === activeFilter));
      if (search.value.trim()) {
        search.value = '';
        clear.hidden = true;
        renderSearchOrGroup();
      }
      for (const card of sectionCards) {
        card.node.hidden = activeFilter !== 'all' && card.filterKey !== activeFilter;
      }
    });
    filterButtons.set(f.key, pill);
    filterBar.append(pill);
  }

  const results = element('div', 'portfolio-results');
  const resultsHeader = element('div', 'gallery-tools');
  const resultsTitle = element('h3');
  resultsTitle.id = 'collection-title';
  resultsTitle.tabIndex = -1;
  const back = button('Back to Collections', 'button secondary compact');
  resultsHeader.append(resultsTitle, back);

  const resultsStatus = element('p', 'results-status');
  resultsStatus.setAttribute('role', 'status');
  const gallery = element('div');
  const extras = element('div');
  results.setAttribute('aria-labelledby', resultsTitle.id);
  results.hidden = true;
  results.append(resultsHeader, resultsStatus, gallery, extras);

  const selection = new Map();
  let activeGroup = null;
  let activeGroupPhotos = [];

  function renderPhotoGrid(items, isSearchMode = false) {
    gallery.replaceChildren();
    resultsStatus.textContent = isSearchMode
      ? `${items.length} ${items.length === 1 ? 'matching photo' : 'matching photos'}`
      : items.length > 0 ? `${items.length} photos — Click any photo for full-screen view & arrow-key browsing` : '';

    if (items.length === 0) {
      gallery.append(element('p', '', 'No photos match that search. Try another artist, venue, city, or year.'));
      return;
    }

    const list = element('ul', 'gallery-grid');
    items.forEach((item, idx) => {
      const cell = element('li', 'gallery-card');
      const trigger = button('', 'photo-trigger');
      const preview = picture({ ...item, src: item.thumb || item.src }, true);
      if (item.is_press_clipping) preview.className = 'press-preview';
      trigger.append(preview);
      trigger.setAttribute('aria-label', `View Photo: ${item.artistEvent || item.title}`);
      trigger.addEventListener('click', () => openPhotoLightbox(items, idx, trigger));

      const meta = element('div', 'photo-card-meta');
      const eventTitle = element('strong', 'credit-highlight photo-card-event', item.artistEvent || item.title);
      const subLine = element('span', 'photo-card-sub', [item.date, item.venue].filter(Boolean).join(' · '));
      meta.append(eventTitle, subLine);

      cell.append(trigger, meta);
      list.append(cell);
    });
    gallery.append(list);
  }

  function renderSearchOrGroup() {
    const raw = search.value.trim();
    clear.hidden = !raw;
    const terms = raw.toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length) {
      categories.hidden = true;
      filterBar.hidden = true;
      results.hidden = false;
      resultsTitle.textContent = `Search Results for “${raw}”`;
      extras.replaceChildren();
      extras.hidden = true;
      const matches = searchIndex.filter((item) => terms.every((t) => item.q.includes(t)));
      renderPhotoGrid(matches, true);
      return;
    }

    filterBar.hidden = false;
    if (activeGroup) {
      categories.hidden = false;
      results.hidden = false;
      extras.hidden = extras.childElementCount === 0;
      renderPhotoGrid(activeGroupPhotos, false);
    } else {
      categories.hidden = false;
      results.hidden = true;
    }
  }

  async function openCollection(secMeta, grpMeta) {
    activeGroup = grpMeta;
    for (const [id, ctrl] of selection) ctrl.setAttribute('aria-pressed', String(id === grpMeta.id));
    search.value = '';
    clear.hidden = true;
    filterBar.hidden = false;
    results.hidden = false;
    resultsTitle.textContent = `${secMeta.title} — ${grpMeta.title}`;
    resultsStatus.textContent = 'Loading collection…';
    gallery.replaceChildren();
    extras.replaceChildren();

    const secData = await loadPortfolioSection(secMeta.sectionUrl);
    const fullGroup = secData.groups.find((g) => g.id === grpMeta.id);
    activeGroupPhotos = fullGroup?.photos || [];

    if (grpMeta.id === '01d') {
      const feature = element('section', 'misc-video-feature');
      const listing = element('div');
      feature.append(element('h4', '', 'Misc Videos'), listing);
      extras.append(feature);
      extras.hidden = false;
      mountVideos(listing, 'Misc').catch(() => {
        const fallback = element('a', '', 'Watch the Nebraska Regional Poison Control Center Commercial');
        fallback.href = 'https://www.youtube.com/watch?v=PRAMCjP3NI8';
        listing.replaceChildren(fallback);
      });
    } else {
      extras.hidden = true;
    }

    renderPhotoGrid(activeGroupPhotos, false);
    resultsTitle.focus();
  }

  for (const secMeta of sections) {
    const category = element('section', 'archive-section');
    const coverFrame = element('div', 'archive-cover');
    if (secMeta.cover) {
      const cover = picture({ src: secMeta.cover, alt: secMeta.title }, true);
      if (secMeta.cover.endsWith('.png')) cover.className = 'logo-cover';
      coverFrame.append(cover);
    } else {
      coverFrame.classList.add('artwork-pending');
      coverFrame.append(element('span', '', secMeta.title));
    }

    const heading = element('h3', '', secMeta.title);
    const countNote = element('p', 'archive-count', `${secMeta.totalPhotos} Photos`);
    const list = element('ul');
    for (const grpMeta of secMeta.groups) {
      const item = element('li');
      const ctrl = button('');
      const preview = element('span', 'subgrid-preview');
      if (grpMeta.preview) preview.append(picture({ src: grpMeta.preview, alt: '' }, true));
      else {
        preview.classList.add('artwork-pending');
        preview.append(element('span', '', grpMeta.title));
      }
      const label = element('span', '', `${grpMeta.title} (${grpMeta.count})`);
      ctrl.append(preview, label);
      ctrl.setAttribute('aria-pressed', 'false');
      ctrl.addEventListener('click', () => { void openCollection(secMeta, grpMeta); });
      selection.set(grpMeta.id, ctrl);
      item.append(ctrl);
      list.append(item);
    }
    category.append(coverFrame, heading, countNote, list);
    categories.append(category);
    sectionCards.push({ filterKey: secMeta.filterKey, node: category });
  }

  search.addEventListener('input', renderSearchOrGroup);
  clear.addEventListener('click', () => {
    search.value = '';
    clear.hidden = true;
    renderSearchOrGroup();
    search.focus();
  });
  back.addEventListener('click', () => {
    if (search.value.trim()) {
      search.value = '';
      clear.hidden = true;
    }
    const targetControl = activeGroup ? selection.get(activeGroup.id) : null;
    activeGroup = null;
    activeGroupPhotos = [];
    for (const [, ctrl] of selection) ctrl.setAttribute('aria-pressed', 'false');
    renderSearchOrGroup();
    (targetControl || search).focus();
  });

  container.addEventListener('portfolio-hidden', () => stopVideos(container));
  container.replaceChildren(toolbar, filterBar, categories, results);
}
