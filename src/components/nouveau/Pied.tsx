'use client';

/* eslint-disable @next/next/no-img-element -- images déjà dimensionnées, servies telles quelles */
import { adresses, menu } from '@/content/nouveau';
import { legalNav, site as repo } from '@/content/site';
import { useCompany } from '@/lib/use-content';

import { Telephone } from './Telephone';

/** Pied de page : mêmes informations que celui du site actuel. */
export function Pied() {
  const site = useCompany();

  return (
    <footer className="foot">
      <div className="fw">
        <div className="fg">
          <div>
            <img src="/logo.svg" alt={site.name} />
            <p className="h">{repo.headline}</p>
            <p className="i">«&nbsp;{repo.slogan}&nbsp;»</p>
            <p className="d">
              {repo.meaning}. Conseils en économie d’eau et d’énergie depuis {repo.since} — missions volontaires ou
              réglementaires.
            </p>
          </div>
          <div>
            <p className="e">Missions</p>
            <ul>
              {menu.map(({ cle, long }) => (
                <li key={cle}>
                  <a href={adresses[cle]}>{long}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="e">Contact</p>
            <address>
              <b>{site.owner.name}</b>
              <Telephone />
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
              <span>
                {site.address.street}
                <br />
                {site.address.postalCode} {site.address.city}
              </span>
            </address>
            {/* `#contact` ouvre le formulaire (ContactWidget). */}
            <a className="w" href="#contact">
              Nous écrire
            </a>
          </div>
        </div>
        <div className="leg">
          <span>
            © {new Date().getFullYear()} {site.legalName} — {site.address.city}
          </span>
          <span>
            {legalNav.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
