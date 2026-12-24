(() => {
  const nav = document.getElementById('nav');
  const links = document.getElementById('navLinks');
  const toggle = document.getElementById('menuBtn');
  const groups = [...links.querySelectorAll('.nav-group')];

  function updateCurrentLink() {
    const page = location.pathname.split('/').pop() || 'index.html';
    const href = page + location.hash;
    const items = [...links.querySelectorAll('a')];
    const current = items.find(item => item.getAttribute('href') === href)
      || items.find(item => item.getAttribute('href').split('#')[0] === page);
    items.forEach(item => {
      item.classList.toggle('current', item === current);
      item.removeAttribute('aria-current');
    });
    current?.setAttribute('aria-current', location.hash ? 'location' : 'page');
  }

  function closeGroups() {
    groups.forEach(group => { group.open = false; });
  }

  function setMobileMenu(open) {
    toggle.classList.toggle('open', open);
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    if (!open) closeGroups();
  }

  toggle.addEventListener('click', () => setMobileMenu(!links.classList.contains('open')));
  links.addEventListener('click', event => {
    if (event.target.closest('a')) setMobileMenu(false);
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target)) setMobileMenu(false);
  });
  nav.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const group = groups.find(item => item.open);
    if (group) {
      group.open = false;
      group.querySelector('summary').focus();
    } else if (links.classList.contains('open')) {
      setMobileMenu(false);
      toggle.focus();
    }
  });

  window.addEventListener('hashchange', updateCurrentLink);
  updateCurrentLink();
})();
