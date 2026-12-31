'use client';

/* eslint-disable @next/next/no-img-element -- images déjà dimensionnées, servies telles quelles */
import { useState } from 'react';

import { adresses, menu, pagesLegales } from '@/content/nouveau';
import { site as repo } from '@/content/site';
import { useCompany } from '@/lib/use-content';

import { Telephone } from './Telephone';

/** Pied de page : mêmes informations que celui du site actuel. */
export function Pied() {
  const site = useCompany();
  // téléphone : rubriques à déplier
  const [missions, setMissions] = useState(false);
  const [contact, setContact] = useState(true);

  return (
    <footer className="foot">
      <div className="fw">
        <div className="fg">
          <div>
            <img src="/logo.svg" alt={site.name} />
            <p className="h">{repo.headline}</p>
            <p className="i">«&nbsp;{repo.slogan}&nbsp;»</p>
            <p className="d">
              {repo.meaning}. Conseils en économie d’eau et d’énergie depuis {repo.since} — missions
              volontaires ou réglementaires.
            </p>
          </div>
          <div>
            <p className="e">Missions</p>
            <button
              type="button"
              className="plier"
              aria-expanded={missions}
              onClick={() => setMissions(!missions)}
            >
              Nos missions
            </button>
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
            <button
              type="button"
              className="plier"
              aria-expanded={contact}
              onClick={() => setContact(!contact)}
            >
              Nous trouver
            </button>
            <address>
              <b>{site.owner.name}</b>
              <Telephone />
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${site.address.street}, ${site.address.postalCode} ${site.address.city}`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {site.address.street}
                <br />
                {site.address.postalCode} {site.address.city}
              </a>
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
            <a href={adresses.quiSommesNous}>Qui sommes-nous</a>
            <a href={adresses.contact}>Contact</a>
            {pagesLegales.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
            {/* ouvre le bandeau (`commun.js`) */}
            <button type="button" className="cookies">
              Gérer les cookies
            </button>
          </span>
        </div>
      </div>
    </footer>
  );
}
