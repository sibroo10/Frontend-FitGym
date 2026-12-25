export function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Efek bintang kursor + glow posisi mouse pada .cosmic-card.
 * Mengembalikan fungsi cleanup yang wajib dipanggil saat unmount.
 */
export function initCosmicEffects() {
  if (prefersReducedMotion()) {
    return () => {};
  }

  let lastStarTime = 0;

  const handleMouseMove = (event) => {
    const now = performance.now();

    // Update koordinat glow pada kartu yang di-hover
    const card = event.target?.closest?.('.cosmic-card');
    if (card) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--glow-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--glow-y', `${event.clientY - rect.top}px`);
    }

    // Throttle partikel bintang agar ringan
    if (now - lastStarTime < 65) return;
    lastStarTime = now;

    const star = document.createElement('span');
    star.className = 'cosmic-star-particle';
    star.style.left = `${event.clientX}px`;
    star.style.top = `${event.clientY}px`;
    const size = 4 + Math.random() * 4;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;

    document.body.appendChild(star);
    window.setTimeout(() => {
      star.remove();
    }, 680);
  };

  document.addEventListener('mousemove', handleMouseMove, { passive: true });

  return () => {
    document.removeEventListener('mousemove', handleMouseMove);
    document.querySelectorAll('.cosmic-star-particle').forEach((el) => el.remove());
  };
}
