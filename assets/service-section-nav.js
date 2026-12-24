const serviceNav = document.querySelector('.service-section-nav');

if (serviceNav) {
  const siteNav = document.getElementById('nav');
  const links = [...serviceNav.querySelectorAll('a')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const root = document.documentElement;
  const mobile = matchMedia('(max-width: 760px)');
  const hero = document.querySelector('.offer-hero');
  let lastY = Math.max(0, scrollY);
  let travel = 0;
  let active = links[0];
  let frame = 0;

  function updateNavVisibility() {
    const y = Math.max(0, scrollY);
    const delta = y - lastY;
    lastY = y;
    if (!mobile.matches || hero.getBoundingClientRect().bottom > 0 ||
        siteNav.contains(document.activeElement) || siteNav.querySelector('#navLinks.open')) {
      root.classList.remove('service-main-nav-hidden');
      travel = 0;
      return;
    }
    if (!delta) return;
    travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
    if (Math.abs(travel) >= 16) {
      root.classList.toggle('service-main-nav-hidden', travel > 0);
      travel = 0;
    }
  }

  function highlight() {
    frame = 0;
    updateNavVisibility();
    const line = serviceNav.getBoundingClientRect().bottom + 22;
    let next = links[0];

    for (const [index, section] of sections.entries()) {
      if (section.getBoundingClientRect().top <= line) next = links[index];
    }

    if (next !== active) {
      active.removeAttribute('aria-current');
      next.setAttribute('aria-current', 'location');
      active = next;
    }
  }

  function queueHighlight() {
    if (!frame) frame = requestAnimationFrame(highlight);
  }

  function updateOffsets() {
    root.style.setProperty('--service-nav-top', `${Math.ceil(siteNav.getBoundingClientRect().height)}px`);
    root.style.setProperty('--service-nav-height', `${Math.ceil(serviceNav.getBoundingClientRect().height)}px`);
    queueHighlight();
  }

  serviceNav.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !mobile.matches || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = sections[links.indexOf(link)];
    const goingDown = target.getBoundingClientRect().top > serviceNav.getBoundingClientRect().bottom + 22;
    root.classList.toggle('service-main-nav-hidden', goingDown);
    travel = 0;
  });

  window.addEventListener('scroll', queueHighlight, { passive: true });
  window.addEventListener('resize', updateOffsets);
  mobile.addEventListener('change', updateOffsets);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(updateOffsets);
    observer.observe(siteNav);
    observer.observe(serviceNav);
  }
  updateOffsets();
}
