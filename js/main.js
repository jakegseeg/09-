(function () {
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  const navDrawer = document.getElementById('navDrawer');
  const primaryNav = document.getElementById('primaryNav');
  const expandItems = Array.from(
    document.querySelectorAll('#primaryNav .has-children')
  );
  const parentButtons = Array.from(
    document.querySelectorAll('#primaryNav .nav-parent')
  );

  function setExpanded(li, expanded) {
    if (!li) return;
    li.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    const btn = li.querySelector('.nav-parent');
    if (btn) btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  }

  function closeAll() {
    expandItems.forEach((li) => setExpanded(li, false));
  }

  if (navDrawer && primaryNav) {
    navDrawer.addEventListener('click', () => {
      const open = navDrawer.getAttribute('aria-expanded') === 'true';
      navDrawer.setAttribute('aria-expanded', open ? 'false' : 'true');
      primaryNav.classList.toggle('nav-open', !open);
    });
  }

  parentButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const li = btn.closest('.has-children');
      if (!li) return;

      const expanded = li.getAttribute('aria-expanded') === 'true';
      closeAll();
      setExpanded(li, !expanded);
    });
  });

  // Close submenus after selecting a child link (small screens)
  primaryNav
    .querySelectorAll('.nav-level2 a')
    .forEach((a) => {
      a.addEventListener('click', () => closeAll());
    });

  // If we enter the medium breakpoint, close all expanded states.
  const mql = window.matchMedia('(min-width: 48rem)');
  function onMqlChange() {
    if (mql.matches) {
      closeAll();
      if (navDrawer) {
        navDrawer.setAttribute('aria-expanded', 'false');
      }
      if (primaryNav) primaryNav.classList.remove('nav-open');
    }
  }
  mql.addEventListener('change', onMqlChange);
  onMqlChange();
})();
