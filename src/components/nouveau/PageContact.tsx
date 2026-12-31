'use client';

import { ContactForm } from '@/components/contact/ContactForm';
import { useCompany } from '@/lib/use-content';

import { Telephone } from './Telephone';

/** Page Contact : le formulaire (le même que dans le panneau) et les coordonnées du back-office. */
export function PageContact() {
  const site = useCompany();

  return (
    <article className="ctc">
      <div className="wrap">
        <h1>Parlons de votre projet</h1>
        <div className="deux">
          <section className="dem" id="contact">
            <h2>Votre demande</h2>
            <ContactForm />
          </section>
          <div className="coo">
            <h2>Par téléphone</h2>
            <Telephone className="tel" />
            <p>
              Un appel vaut souvent mieux qu’un formulaire. Si nous ne répondons pas, c’est que nous sommes en
              visite&nbsp;: laissez un message, nous rappelons.
            </p>
            <h2>Par courriel</h2>
            <p>
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
            </p>
            <h2>Où nous intervenons</h2>
            <p>
              À La Ciotat et dans les Bouches-du-Rhône, le Var, le Vaucluse et le Gard. Les rendez-vous ont lieu
              sur le bien étudié, pas au bureau.
            </p>
            <address>
              {site.owner.name}, {site.name}
              <br />
              {site.address.street}
              <br />
              {site.address.postalCode} {site.address.city}
            </address>
          </div>
        </div>
      </div>
    </article>
  );
}
