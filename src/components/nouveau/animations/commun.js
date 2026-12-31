/** Barre du haut, menu mobile et liens internes : communs à toutes les pages. */
export function commun() {
  const $ = (i) => document.getElementById(i);
  // menu mobile : se ferme au choix, à l'extérieur et avec Échap
  const mob = $('mob');
  const panneau = mob.querySelector('nav');
  // il repart en glissant (`.repli`), puis se ferme vraiment
  let minuteur;
  const fermer = () => {
    if (!mob.open || mob.classList.contains('repli')) return;
    const fini = () => {
      mob.open = false;
      mob.classList.remove('repli');
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return fini();
    mob.classList.add('repli');
    minuteur = setTimeout(fini, 400);
  };
  document.addEventListener('click', (e) => {
    const bouton = e.target.closest('#mob summary');
    if (bouton && mob.open) e.preventDefault();
    if (bouton && mob.classList.contains('repli')) {
      // touché pendant qu'il se referme : il revient
      clearTimeout(minuteur);
      mob.classList.remove('repli');
    } else if (!bouton || mob.open) fermer();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fermer();
  });
  // tablette : le panneau du menu suit le doigt vers le bas et se referme si on le tire assez
  let depart = null,
    ecart = 0;
  panneau.addEventListener(
    'touchstart',
    (e) => {
      depart = innerWidth > 640 && !panneau.scrollTop ? e.touches[0].clientY : null;
      ecart = 0;
    },
    { passive: true },
  );
  panneau.addEventListener(
    'touchmove',
    (e) => {
      if (depart === null) return;
      ecart = Math.max(0, e.touches[0].clientY - depart);
      panneau.style.cssText = ecart ? `transform:translateY(${ecart}px);transition:none` : '';
    },
    { passive: true },
  );
  const lacher = () => {
    panneau.style.cssText = '';
    if (ecart > 80) fermer();
    depart = null;
    ecart = 0;
  };
  panneau.addEventListener('touchend', lacher);
  panneau.addEventListener('touchcancel', lacher);
  // liens internes : défilement doux
  const doux = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('a[href="#parler"],a.logo[href="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const t = a.hash === '#parler' ? $('parler') : null;
      scrollTo({
        top: t ? t.getBoundingClientRect().top + scrollY : 0,
        behavior: doux ? 'smooth' : 'instant',
      });
    }),
  );
  // pied de page : « Gérer les cookies » rouvre le bandeau, comme le bouton rond qu'il remplace
  document
    .querySelector('.foot .cookies')
    ?.addEventListener('click', () => document.querySelector('.cookies-rond')?.click());
  // cartes à faire glisser (téléphone) : la pastille de la carte visible s'allume
  document.querySelectorAll('.pastilles').forEach((p) => {
    const r = p.previousElementSibling;
    r.addEventListener(
      'scroll',
      () => {
        const c = [...r.children],
          loin = c.map((x) => Math.abs(x.offsetLeft - c[0].offsetLeft - r.scrollLeft)),
          bout = r.scrollLeft + r.clientWidth > r.scrollWidth - 4,
          k = bout ? c.length - 1 : loin.indexOf(Math.min(...loin));
        [...p.children].forEach((x, i) => x.classList.toggle('on', i === k));
      },
      { passive: true },
    );
  });
  // barre du haut : textes blancs quand une partie sombre passe derrière
  const bar = document.querySelector('.bar');
  const racine = document.documentElement,
    fin = $('parler');
  const tint = () => {
    // boutons flottants et barre du bas : après le premier écran, et jusqu'au contact
    racine.classList.toggle('passe', scrollY > innerHeight * 0.5);
    racine.classList.toggle('contact-vu', !!fin && fin.getBoundingClientRect().top < innerHeight * 0.6);
    const y = bar.offsetHeight / 2;
    bar.classList.toggle(
      'nuit',
      [...document.querySelectorAll('[data-nuit]')].some((e) => {
        const r = e.getBoundingClientRect();
        return r.top <= y && r.bottom > y;
      }),
    );
  };
  addEventListener('scroll', tint, { passive: true });
  addEventListener('resize', tint);
  tint();
}
