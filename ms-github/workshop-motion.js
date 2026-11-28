(() => {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const elements = document.querySelectorAll([
    '.workshop-film', '#flow > a', '.step-h', '.blk > .kw', '.csrc',
    '.steps > li', '.gkflow > li', '.grid2 > .box:not(.spark)',
    '.blk > figure.vid', '.blk > figure.cap', '.blk > .pipe', '.live-picker',
  ].join(','));

  // 카드 묶음 안에서만 시간을 조금씩 달리해 긴 목록에서도 바로 읽을 수 있게 합니다.
  for (const group of document.querySelectorAll('#flow, .grid2, .steps, .gkflow, .blk > .pipe')) {
    const isDiagram = group.classList.contains('pipe');
    [...group.children].forEach((element, index) => {
      const delay = Math.min(index, isDiagram ? 7 : 3) * (isDiagram ? 74 : 45);
      element.style.setProperty('--workshop-delay', delay + 'ms');
    });
  }

  // 큰 카드도 윗부분이 들어오는 순간에 반응합니다. 한 번 읽은 곳은 다시 튀지 않습니다.
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || !entry.target.getClientRects().length) continue;
      const element = entry.target;
      observer.unobserve(element);
      if (preference.matches) continue;
      element.classList.add('workshop-entered');
      const film = element.classList.contains('workshop-film');
      const playingClass = film ? 'is-playing' : 'workshop-arriving';
      element.classList.add(playingClass);
      setTimeout(() => element.classList.remove(playingClass), film ? 2100 : 1100);
    }
  }, { rootMargin: '0px 0px -4% 0px' });

  function syncPreference() {
    observer.disconnect();
    for (const element of elements) {
      if (preference.matches) {
        element.classList.remove('workshop-arriving', 'is-playing');
      } else if (!element.classList.contains('workshop-entered')) {
        observer.observe(element);
      }
    }
  }
  syncPreference();
  preference.addEventListener('change', syncPreference);
})();
