for (const tabList of document.querySelectorAll('[data-tab-list]')) {
  const tabs = [...tabList.querySelectorAll('button')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

  function selectTab(index) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
  }

  tabList.addEventListener('click', event => {
    const index = tabs.indexOf(event.target.closest('button'));
    if (index >= 0) selectTab(index);
  });

  tabList.addEventListener('keydown', event => {
    const current = tabs.indexOf(event.target);
    const last = tabs.length - 1;
    const targets = {
      ArrowLeft: current === 0 ? last : current - 1,
      ArrowRight: current === last ? 0 : current + 1,
      Home: 0,
      End: last,
    };
    const next = targets[event.key];
    if (current < 0 || next === undefined) return;
    event.preventDefault();
    selectTab(next);
    tabs[next].focus();
  });

  selectTab(0);
  tabList.hidden = false;
}
