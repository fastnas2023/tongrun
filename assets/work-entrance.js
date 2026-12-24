const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

if (!reduceMotion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      if (!reduceMotion.matches) target.querySelector('img').classList.add('is-entering');
      observer.unobserve(target);
    }
  }, { rootMargin: '0px 0px -32px', threshold: 0.1 });

  document.querySelectorAll('#works .work-preview').forEach(preview => observer.observe(preview));
}
