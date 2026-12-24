const caseGrid = document.querySelector('#cases .band-grid');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

if (caseGrid && 'IntersectionObserver' in window) {
  const counters = [...caseGrid.querySelectorAll('[data-count-to]')].map(element => ({
    element,
    target: Number(element.dataset.countTo),
    finalText: element.textContent,
  }));

  const counterDuration = 900;
  const startDelay = 160;
  const sequenceDuration = counterDuration + (counters.length - 1) * startDelay;
  let visible = false;
  let complete = false;
  let startedAt;
  let frame;

  function showFinalValues() {
    counters.forEach(({ element, finalText }) => {
      element.textContent = finalText;
    });
  }

  function count(timestamp) {
    startedAt ??= timestamp;
    const elapsed = timestamp - startedAt;
    if (elapsed >= sequenceDuration) {
      complete = true;
      showFinalValues();
      caseGrid.classList.add('is-highlighting');
      return;
    }

    counters.forEach(({ element, target, finalText }, index) => {
      const offset = elapsed - index * startDelay;
      if (offset <= 0) return;
      const progress = Math.min(offset / counterDuration, 1);
      const eased = 1 - (1 - progress) ** 2;
      const magnitude = Math.floor(Math.abs(target) * eased);
      const value = progress === 1 ? finalText : target < 0 && magnitude > 0 ? `−${magnitude}` : String(magnitude);
      if (element.textContent !== value) element.textContent = value;
    });
    frame = requestAnimationFrame(count);
  }

  function updatePlayback() {
    cancelAnimationFrame(frame);
    const active = visible && !motion.matches && !document.hidden;
    caseGrid.classList.toggle('is-highlighting', active && complete);
    if (active && !complete) {
      startedAt = undefined;
      counters.forEach(({ element }) => { element.textContent = '0'; });
      frame = requestAnimationFrame(count);
    } else {
      showFinalValues();
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .15;
    updatePlayback();
  }, { threshold: .15 });

  observer.observe(caseGrid);
  motion.addEventListener('change', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
}
