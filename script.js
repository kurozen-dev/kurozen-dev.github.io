'use strict';

const repositories = [
  { key: 'keyboard', name: 'KUROZEN Keyboard', repo: 'KUROZEN-KEYBOARD', url: 'https://github.com/kurozen-dev/KUROZEN-KEYBOARD', releaseUrl: 'https://github.com/kurozen-dev/KUROZEN-KEYBOARD/releases' },
  { key: 'vyra', name: 'VYRA Launcher', repo: 'VYRA-LAUNCHER-', url: 'https://github.com/kurozen-dev/VYRA-LAUNCHER-', releaseUrl: 'https://github.com/kurozen-dev/VYRA-LAUNCHER-/releases' }
];
const apiHeaders = { Accept: 'application/vnd.github+json' };

function formatDate(value) {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date);
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function makeExternalLink(url, text, className) {
  const link = makeElement('a', className, text);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function getReleaseTag(release) {
  return typeof release.tag_name === 'string' && release.tag_name.trim() ? release.tag_name : 'Release';
}

function renderReleaseInline(product, release, unavailable) {
  const container = document.querySelector(`[data-release="${product.key}"]`);
  if (!container) return;
  container.replaceChildren();
  if (unavailable || !release) {
    container.append(document.createTextNode('No public release yet · '));
    container.append(makeExternalLink(product.releaseUrl, 'View releases'));
    return;
  }
  const tag = makeElement('span', '', `${getReleaseTag(release)} · ${formatDate(release.published_at)}`);
  container.append(tag, document.createTextNode(' · '));
  const assets = Array.isArray(release.assets) ? release.assets : [];
  const downloadable = assets.find(asset => asset && typeof asset.browser_download_url === 'string');
  if (downloadable) {
    container.append(makeExternalLink(downloadable.browser_download_url, 'Download', 'release-download'));
  } else {
    container.append(makeExternalLink(release.html_url || product.releaseUrl, 'Release details'));
  }
}

function renderUpdate(product, release) {
  const card = makeElement('article', 'update-card');
  const top = makeElement('div', 'update-top');
  top.append(makeElement('span', '', product.name.toUpperCase()), makeExternalLink(product.url, 'REPOSITORY ↗'));
  const title = makeElement('h3', 'update-tag', getReleaseTag(release));
  const date = makeElement('p', 'update-date', `RELEASED ${formatDate(release.published_at).toUpperCase()}`);
  card.append(top, title, date);
  if (typeof release.body === 'string' && release.body.trim()) {
    const notes = makeElement('p', 'update-notes', release.body.trim());
    card.append(notes);
  }
  const link = makeExternalLink(release.html_url || product.releaseUrl, 'View release ↗', 'update-release-link');
  card.append(link);
  return card;
}

async function loadRelease(product) {
  const endpoint = `https://api.github.com/repos/kurozen-dev/${encodeURIComponent(product.repo)}/releases/latest`;
  try {
    const response = await fetch(endpoint, { headers: apiHeaders, cache: 'no-store' });
    if (response.status === 404) {
      renderReleaseInline(product, null, true);
      return { product, release: null };
    }
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const release = await response.json();
    if (!release || typeof release !== 'object' || typeof release.html_url !== 'string') throw new Error('Unexpected release response');
    renderReleaseInline(product, release, false);
    return { product, release };
  } catch (error) {
    renderReleaseInline(product, null, true);
    return { product, release: null, failed: true };
  }
}

function renderUpdates(results) {
  const grid = document.getElementById('updates-grid');
  if (!grid) return;
  grid.replaceChildren();
  const available = results.filter(result => result.release);
  if (available.length) {
    available.forEach(({ product, release }) => grid.append(renderUpdate(product, release)));
    return;
  }
  const empty = makeElement('div', 'updates-empty');
  const message = makeElement('p', '', 'No public releases are available yet. Explore the repositories for the latest work.');
  const profileLink = makeExternalLink('https://github.com/kurozen-dev', 'Explore KUROZEN on GitHub ↗');
  empty.append(message, profileLink);
  grid.append(empty);
}

function setupNavigation() {
  const toggle = document.querySelector('.menu-toggle');
  const links = document.getElementById('nav-links');
  if (!toggle || !links) return;
  const closeMenu = () => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
    links.classList.remove('is-open');
  };
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    links.classList.toggle('is-open', open);
  });
  links.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  document.addEventListener('click', event => {
    if (!links.contains(event.target) && !toggle.contains(event.target)) closeMenu();
  });
}

function setupReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach(item => item.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  items.forEach(item => observer.observe(item));
}

async function init() {
  setupNavigation();
  setupReveal();
  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());
  const results = await Promise.all(repositories.map(loadRelease));
  renderUpdates(results);
}

init();
