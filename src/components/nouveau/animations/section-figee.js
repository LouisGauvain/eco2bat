// Section figée, en descendant seulement : le défilement la fait avancer de 0 à n.
// Une fois dépassée, elle se replie à un écran (sans bouger l'affichage) : en remontant, la page défile normalement.
// Hors de l'écran elle revient à 0 ; elle se réarme quand son haut repasse sous le haut de la fenêtre.
export const held = (sec, n, step) => {
  let shut = false,
    idle,
    last = scrollY;
  const top = () => sec.getBoundingClientRect().top,
    run = () => sec.offsetHeight - innerHeight;
  const fold = () => {
    const R = run();
    if (shut || R < 200 || -top() <= R) return;
    shut = true;
    const y = scrollY;
    sec.style.height = innerHeight + 'px';
    scrollTo({ top: y - R, behavior: 'instant' });
    last = scrollY;
    if (-top() >= innerHeight) step(0);
  };
  const open = () => {
    shut = false;
    sec.style.height = '';
  };
  const f = () => {
    const up = scrollY < last;
    last = scrollY;
    clearTimeout(idle);
    const y = -top();
    if (shut) {
      if (y <= 0) {
        open();
        step(0);
      } else if (y >= innerHeight) step(0);
      return;
    }
    const R = run();
    if (R < 200) return;
    if (y > R) {
      if (up) return fold();
      idle = setTimeout(fold, 140);
    }
    step(Math.min(n - 0.001, Math.max(0, (y / R) * n)));
  };
  addEventListener('scroll', f, { passive: true });
  addEventListener('touchstart', fold, { passive: true });
  addEventListener('resize', () => {
    if (shut) sec.style.height = innerHeight + 'px';
    f();
  });
  f();
  return (p) => {
    if (shut) open();
    const R = run();
    if (R < 200) return false;
    // déjà figée à l'écran, rien ne bouge : on y va d'un coup. Sinon la page glisse jusqu'à elle.
    const figee = top() <= 0 && -top() <= R;
    const doux = !figee && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: top() + scrollY + (p / n) * R, behavior: doux ? 'smooth' : 'instant' });
    return true;
  };
};
