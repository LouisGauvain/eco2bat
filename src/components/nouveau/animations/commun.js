/** Barre du haut, menu mobile et liens internes : communs à toutes les pages. */
export function commun() {
  const $ = (i) => document.getElementById(i);
  // menu mobile : se ferme au choix, à l'extérieur et avec Échap
  const mob = $('mob');
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#mob summary')) mob.open = false;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') mob.open = false;
  });
  // liens internes : on arrive directement, sans traverser les sections figées
  document.querySelectorAll('a[href="#parler"],a.logo[href="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const t = a.hash === '#parler' ? $('parler') : null;
      scrollTo({ top: t ? t.getBoundingClientRect().top + scrollY : 0, behavior: 'instant' });
    }),
  );
  // barre du haut : textes blancs quand une partie sombre passe derrière
  const bar = document.querySelector('.bar'),
    dark = [...document.querySelectorAll('[data-nuit]')];
  const tint = () => {
    const y = bar.offsetHeight / 2;
    bar.classList.toggle(
      'nuit',
      dark.some((e) => {
        const r = e.getBoundingClientRect();
        return r.top <= y && r.bottom > y && !(e.id === 'stage' && document.querySelector('.day'));
      }),
    );
  };
  addEventListener('scroll', tint, { passive: true });
  addEventListener('resize', tint);
  tint();
  if ($('stage'))
    new MutationObserver(tint).observe($('stage'), { subtree: true, attributeFilter: ['class'] }); // le matin se lève à la dernière étape
}
