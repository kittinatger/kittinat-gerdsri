// Sports, Music and Core Discipline: sticky section bar, photo tabs and
// live counts. The photo viewer, award badges, filters and sorting all come
// from main.js; this file only adds what the new layouts need.
(() => {
  // Sticky section bar: highlight the link for the section in view.
  document.querySelectorAll('.dx-subnav').forEach(nav => {
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const targets = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    if (!targets.length || !('IntersectionObserver' in window)) return;
    const setActive = (id) => links.forEach(a => {
      const on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) a.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    const visible = new Map();
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => visible.set(e.target.id, e.isIntersecting ? e.intersectionRect.top : null));
      const first = targets.find(t => visible.get(t.id) != null);
      if (first) setActive(first.id);
    }, { rootMargin: '-160px 0px -55% 0px' });
    targets.forEach(t => io.observe(t));
  });

  // Photo tabs: each tab shows one group of figures in the gallery it
  // controls; an optional row of sub-tabs narrows a group further.
  document.querySelectorAll('.dx-tabs[data-gallery]:not(.dx-tabs-sub)').forEach(tabs => {
    const gallery = document.getElementById(tabs.dataset.gallery);
    if (!gallery) return;
    const figures = [...gallery.querySelectorAll('figure')];
    const note = document.querySelector(`.dx-tab-note[data-gallery="${tabs.dataset.gallery}"]`);
    const subs = [...document.querySelectorAll(`.dx-tabs-sub[data-gallery="${tabs.dataset.gallery}"]`)];
    let group = null;
    let match = null;
    const apply = () => {
      let first = true;
      figures.forEach(f => {
        const show = f.dataset.group === group && (!match || f.dataset.match === match);
        f.classList.toggle('is-filtered-out', !show);
        f.classList.toggle('dx-lead', show && first);
        if (show) first = false;
      });
    };
    const select = (btns, btn) => btns.forEach(b => b.setAttribute('aria-selected', String(b === btn)));
    const mainBtns = [...tabs.querySelectorAll('.dx-tab')];
    mainBtns.forEach(btn => btn.addEventListener('click', () => {
      select(mainBtns, btn);
      group = btn.dataset.group;
      match = null;
      if (note) note.textContent = '';
      subs.forEach(s => {
        const mine = s.dataset.group === group;
        s.hidden = !mine;
        if (mine) {
          const subBtns = [...s.querySelectorAll('.dx-tab')];
          select(subBtns, subBtns[0]);
          match = subBtns[0]?.dataset.match || null;
          if (note) note.textContent = subBtns[0]?.dataset.note || '';
        }
      });
      apply();
    }));
    subs.forEach(s => {
      const subBtns = [...s.querySelectorAll('.dx-tab')];
      subBtns.forEach(btn => btn.addEventListener('click', () => {
        select(subBtns, btn);
        match = btn.dataset.match;
        if (note) note.textContent = btn.dataset.note || '';
        apply();
      }));
    });
    mainBtns[0]?.click();
  });

  // Award badges on certificate cards outside Core Discipline (main.js only
  // badges that page); same labels and colours.
  const labels = { champion: 'Champion', gold: 'Gold', silver: 'Silver', bronze: 'Bronze', merit: 'Merit', pass: 'Passed', participate: 'Participant', attend: 'Attended' };
  if (!document.body.classList.contains('page-core-discipline')) document.querySelectorAll('.dx-certs figure[data-award]').forEach(f => {
    if (f.querySelector('.award-badge')) return;
    const label = f.dataset.awardLabel || labels[f.dataset.award];
    if (!label) return;
    const b = document.createElement('span');
    b.className = `award-badge award-badge-${f.dataset.award}`;
    b.textContent = label;
    f.appendChild(b);
  });

  // Live counts: <b data-dx-count="selector"> shows how many elements match.
  document.querySelectorAll('[data-dx-count]').forEach(el => {
    el.textContent = document.querySelectorAll(el.dataset.dxCount).length;
  });
})();
