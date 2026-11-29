import { mountPictures } from './portfolio.js';
import { mountVideos, stopVideos } from './videos.js';

export function startMediaTabs() {
  const region = document.querySelector('#portfolio-browser');
  if (!region) return;

  const tabs = [...region.querySelectorAll('[role="tab"]')];
  const picturesPanel = document.getElementById('pictures-panel');
  const videosPanel = document.getElementById('videos-panel');

  const mounted = new Map();
  let picturesStarted = false;

  async function ensureMounted(key, panel, mountFn) {
    if (mounted.get(key)) return mounted.get(key);
    panel.setAttribute('aria-busy', 'true');
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = 'Loading portfolio media…';
    panel.replaceChildren(status);
    const task = mountFn(panel)
      .then(() => true)
      .catch(() => {
        mounted.delete(key);
        status.textContent = 'Portfolio media could not load.';
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'button secondary';
        retry.textContent = 'Try Again';
        retry.addEventListener('click', () => { void ensureMounted(key, panel, mountFn); });
        panel.append(retry);
        return false;
      })
      .finally(() => {
        panel.removeAttribute('aria-busy');
      });
    mounted.set(key, task);
    return task;
  }

  function activateTab(tab, focusTab = false) {
    const targetId = tab.getAttribute('aria-controls');
    for (const candidate of tabs) {
      const active = candidate === tab;
      candidate.setAttribute('aria-selected', String(active));
      candidate.tabIndex = active ? 0 : -1;
    }
    const showVideos = targetId === 'videos-panel';
    if (picturesPanel) {
      picturesPanel.hidden = showVideos;
      if (showVideos) picturesPanel.dispatchEvent(new CustomEvent('portfolio-hidden'));
    }
    if (videosPanel) {
      videosPanel.hidden = !showVideos;
      if (showVideos) {
        void ensureMounted('videos', videosPanel, mountVideos);
      } else {
        stopVideos(videosPanel);
      }
    }
    if (focusTab) tab.focus();
  }

  for (let i = 0; i < tabs.length; i++) {
    const tab = tabs[i];
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const offset = event.key === 'ArrowRight' ? 1 : -1;
      const next = tabs[(i + offset + tabs.length) % tabs.length];
      activateTab(next, true);
    });
  }

  function startDefault() {
    if (picturesStarted) return;
    picturesStarted = true;
    if (picturesPanel) void ensureMounted('pictures', picturesPanel, mountPictures);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      startDefault();
    }, { rootMargin: '275px' });
    observer.observe(region);
  } else {
    startDefault();
  }
}
