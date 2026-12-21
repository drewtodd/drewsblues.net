// Progressive enhancement only: every page works without this file.

// Videos: swap the thumbnail for the YouTube player when it is clicked.
document.querySelectorAll('a[data-video]').forEach((link) => {
  link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // open in a new tab
    e.preventDefault();
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${link.dataset.video}?autoplay=1`;
    frame.title = `Video: ${link.dataset.title}`;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    link.replaceWith(frame);
    frame.focus();
  });
});

// Upcoming shows: the split into upcoming and past happens at build time, so
// hide any show whose date has passed since the last deploy.
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
document.querySelectorAll('[data-upcoming]').forEach((box) => {
  const shows = [...box.querySelectorAll('[data-show-date]')];
  shows.forEach((s) => { s.hidden = s.dataset.showDate < today; });
  box.querySelector('[data-no-shows]').hidden = shows.some((s) => !s.hidden);
});

// Home page photo strip: add previous and next buttons.
document.querySelectorAll('.strip').forEach((strip) => {
  const track = strip.querySelector('.strip-track');
  const add = (label, cls, dir) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `strip-button ${cls}`;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', () => {
      const max = track.scrollWidth - track.clientWidth;
      const at = track.scrollLeft;
      // Wrap around at either end.
      let to = at + dir * track.clientWidth;
      if (dir > 0 && at >= max - 5) to = 0;
      if (dir < 0 && at <= 5) to = max;
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.scrollTo({ left: to, behavior: calm ? 'auto' : 'smooth' });
    });
    strip.append(b);
  };
  add('Previous photos', 'strip-prev', -1);
  add('Next photos', 'strip-next', 1);
});
