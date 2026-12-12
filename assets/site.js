const menuToggle = document.querySelector('.menu-toggle');
const siteNavigation = document.getElementById('main-nav');

if (menuToggle && siteNavigation) {
  menuToggle.closest('.site-header').dataset.menuReady = '';

  function setMenuOpen(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.textContent = open ? '閉じる' : 'メニュー';
  }

  menuToggle.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') === 'false');
  });

  siteNavigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      // Restore visible focus before collapsing the selected link.
      if (menuToggle.offsetParent) menuToggle.focus({ preventScroll: true });
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      if (menuToggle.offsetParent) menuToggle.focus();
    }
  });
}
