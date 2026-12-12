(() => {
  const intro = document.getElementById('logo-intro');
  const video = intro.querySelector('video');
  const skip = intro.querySelector('button');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const sessionKey = 'cangoIntroPlayed';

  if (reducedMotion.matches || typeof intro.showModal !== 'function') return;

  try {
    if (sessionStorage.getItem(sessionKey)) return;
    sessionStorage.setItem(sessionKey, 'true');
  } catch {
    // Playback also works when the browser blocks session storage.
  }

  function finish() {
    if (intro.open) intro.close();
  }

  skip.addEventListener('click', finish);
  video.addEventListener('ended', finish);
  video.addEventListener('error', finish);
  reducedMotion.addEventListener('change', finish, { once: true });

  intro.showModal();
  const fallbackTimer = setTimeout(finish, 4500);
  intro.addEventListener('close', () => {
    clearTimeout(fallbackTimer);
    video.pause();
    reducedMotion.removeEventListener('change', finish);
  }, { once: true });

  video.play().catch(finish);
})();
