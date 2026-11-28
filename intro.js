(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const intro = document.querySelector('.site-intro');
  const logo = intro.querySelector('.intro-logo');
  const headerLogo = document.querySelector('header .brand img');
  const cover = document.querySelector('.hero-cover');
  const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

  intro.hidden = false;
  document.documentElement.classList.add('showing-intro');

  async function reveal() {
    try {
      await Promise.all([
        wait(1400),
        Promise.race([cover.decode().catch(() => {}), wait(2400)]),
      ]);
      intro.classList.add('intro-ready');
      await wait(180);

      const from = logo.getBoundingClientRect();
      const to = headerLogo.getBoundingClientRect();
      const x = to.left + to.width / 2 - from.left - from.width / 2;
      const y = to.top + to.height / 2 - from.top - from.height / 2;
      const animation = logo.animate([
        { transform: 'translate(0, 0) scale(1)' },
        { transform: `translate(${x}px, ${y}px) scale(${to.width / from.width})` },
      ], { duration: 650, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'forwards' });
      intro.classList.add('intro-leaving');
      await animation.finished;
    } finally {
      intro.hidden = true;
      document.documentElement.classList.remove('showing-intro');
    }
  }

  reveal().catch(() => {});
})();
