(() => {
  const printButton = document.querySelector('.print-action');
  if (printButton && typeof window.print === 'function') {
    printButton.addEventListener('click', () => window.print());
    printButton.hidden = false;
  }

  document.querySelectorAll('.cat-pet').forEach(cat => {
    let timeout;
    cat.disabled = false;
    cat.addEventListener('click', () => {
      clearTimeout(timeout);
      cat.setAttribute('data-petted', '');
      const greeting = cat.closest('.footer-cats,.desk-cats')?.querySelector('.cat-greeting');
      if (greeting) greeting.textContent = 'Hello from ' + cat.dataset.cat + '.';
      timeout = setTimeout(() => cat.removeAttribute('data-petted'), 2400);
    });
  });

  const header = document.querySelector('.site-header');
  const button = header?.querySelector('.menu-toggle');
  const nav = header?.querySelector('#primary-nav');
  if (!button || !nav) return;

  const desktop = matchMedia('(min-width: 761px)');
  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  const setOpen = open => {
    button.setAttribute('aria-expanded', String(open));
    header.toggleAttribute('data-menu-open', open);
  };
  const closeFromNav = () => {
    if (!isOpen()) return;
    if (nav.contains(document.activeElement)) button.focus();
    setOpen(false);
  };
  header.dataset.navReady = 'true';
  button.hidden = false;

  button.addEventListener('click', () => setOpen(!isOpen()));
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !isOpen()) return;
    event.preventDefault();
    button.focus();
    setOpen(false);
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a') && !desktop.matches) closeFromNav();
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) closeFromNav();
  });
  desktop.addEventListener('change', () => {
    if (!desktop.matches && nav.contains(document.activeElement)) button.focus();
    setOpen(false);
  });
})();


