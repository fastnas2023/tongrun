const platformSection = document.querySelector('.strip[aria-labelledby="platforms-label"]');

if (platformSection) {
  const tooltip = document.createElement('div');
  tooltip.className = 'platform-tooltip';
  tooltip.setAttribute('aria-hidden', 'true');
  tooltip.hidden = true;
  document.body.append(tooltip);

  const inlineMode = matchMedia('(max-width: 600px), (hover: none)');
  const inlinePanels = new Map();
  let activeButton;
  let pinned = false;
  let closeTimer;
  let touchInput = false;

  function createInlinePanel(group) {
    const panel = document.createElement('div');
    panel.className = 'platform-inline';
    const items = new Map();

    for (const button of group.querySelectorAll('.platform-button')) {
      const item = document.createElement('div');
      item.className = 'platform-inline-copy';
      const name = document.createElement('strong');
      name.textContent = button.textContent.trim();
      const description = document.createElement('p');
      description.textContent = getDescription(button);
      item.append(name, description);
      panel.append(item);
      items.set(button, item);
    }

    const prompt = document.createElement('div');
    prompt.className = 'platform-inline-copy is-selected';
    prompt.textContent = '点选平台，查看简介';
    panel.append(prompt);
    group.append(panel);
    return { panel, items, selected: prompt };
  }

  function getDescription(button) {
    return document.getElementById(button.getAttribute('aria-describedby')).textContent;
  }

  function updateMode() {
    hide();
    for (const group of platformSection.querySelectorAll('.platform-group')) {
      if (inlineMode.matches && !inlinePanels.has(group)) {
        inlinePanels.set(group, createInlinePanel(group));
      }
      const info = inlinePanels.get(group);
      if (!info) continue;
      info.panel.hidden = !inlineMode.matches;
      for (const button of info.items.keys()) {
        if (inlineMode.matches) button.setAttribute('aria-pressed', String(info.items.get(button) === info.selected));
        else button.removeAttribute('aria-pressed');
      }
    }
  }

  function selectInline(button) {
    const info = inlinePanels.get(button.closest('.platform-group'));
    info.selected.classList.remove('is-selected');
    info.selected = info.items.get(button);
    info.selected.classList.add('is-selected');
    for (const item of info.items.keys()) item.setAttribute('aria-pressed', String(item === button));
  }

  function hide() {
    clearTimeout(closeTimer);
    tooltip.hidden = true;
    activeButton = null;
    pinned = false;
  }

  function show(button, keepOpen = false) {
    clearTimeout(closeTimer);
    activeButton = button;
    pinned = keepOpen;
    tooltip.textContent = getDescription(button);
    tooltip.hidden = false;

    positionTooltip();
  }

  function positionTooltip() {
    if (!activeButton) return;
    const gap = 8;
    const bounds = activeButton.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= innerHeight || !bounds.width) {
      hide();
      return;
    }
    const { width, height } = tooltip.getBoundingClientRect();
    const screenWidth = document.documentElement.clientWidth;
    const left = bounds.left + (bounds.width - width) / 2;
    tooltip.style.left = `${Math.max(gap, Math.min(left, screenWidth - width - gap))}px`;
    const top = bounds.bottom + height + gap * 2 <= innerHeight
      ? bounds.bottom + gap
      : Math.max(gap, bounds.top - height - gap);
    tooltip.style.top = `${top}px`;
  }

  function hideSoon() {
    if (!pinned && !activeButton?.matches(':focus-visible')) {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(hide, 140);
    }
  }

  for (const button of platformSection.querySelectorAll('.platform-button')) {
    button.addEventListener('pointerenter', event => {
      if (!inlineMode.matches && event.pointerType === 'mouse') show(button, activeButton === button && pinned);
    });
    button.addEventListener('pointerleave', hideSoon);
    button.addEventListener('pointerdown', event => { touchInput = event.pointerType !== 'mouse'; });
    button.addEventListener('focus', () => {
      if (!inlineMode.matches && !touchInput && button.matches(':focus-visible')) show(button);
    });
    button.addEventListener('blur', () => {
      if (activeButton === button) hide();
    });
    button.addEventListener('click', () => {
      if (inlineMode.matches) {
        selectInline(button);
        return;
      }
      if (activeButton === button && pinned) hide();
      else show(button, true);
    });
  }

  tooltip.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  tooltip.addEventListener('pointerleave', hideSoon);
  document.addEventListener('pointerdown', event => {
    if (!tooltip.contains(event.target) && !event.target.closest('.platform-button')) hide();
  });
  document.addEventListener('keydown', event => {
    touchInput = false;
    if (event.key === 'Escape') hide();
  });
  window.addEventListener('scroll', positionTooltip, { passive: true });
  window.addEventListener('resize', hide);
  inlineMode.addEventListener('change', updateMode);
  updateMode();
}
