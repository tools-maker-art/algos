// Shared with Tools Site Analytics. Filter page paths by /algos/ in GA4.
(function () {
  'use strict';
  const id = 'G-D07X3PS2ET';
  if (location.hostname !== 'tools-maker-art.github.io' || window.dpAnalyticsLoaded) return;
  window.dpAnalyticsLoaded = true;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', id);
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.append(script);

  const start = document.querySelector('a.cta[href="dp-roadmap.html"]');
  if (start) start.addEventListener('click', () => gtag('event', 'start_adventure'));

  const match = location.pathname.match(/\/levels\/level-(\d+)-/);
  if (!match) return;
  const level = Number(match[1]);
  const total = 53;
  if (level < 1 || level > total) return;
  const params = { level_name: 'Level ' + level, level_number: level };
  gtag('event', 'level_start', params);

  // These lessons have no score. Reaching the summary is the completion milestone.
  const scenes = document.querySelectorAll('section.scene');
  const summary = scenes[scenes.length - 1];
  if (!summary) return;
  const observer = new MutationObserver(() => {
    if (summary.hidden || !summary.matches('[role="tabpanel"]')) return;
    observer.disconnect();
    gtag('event', 'level_complete', params);
    try {
      // Only store completion flags locally. Never send an identifier or lesson input.
      const key = 'dp-adventure:completed:';
      if (localStorage.getItem(key + level)) return;
      localStorage.setItem(key + level, '1');
      for (let i = 1; i <= total; i++) {
        if (!localStorage.getItem(key + i)) return;
      }
      gtag('event', 'game_complete', { level_count: total });
    } catch {
      // Storage can be disabled. Leave the lessons and per-page tracking usable.
    }
  });
  observer.observe(summary, { attributes: true, attributeFilter: ['hidden'] });
})();
