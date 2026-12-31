'use client';

import { MessageCircle } from 'lucide-react';
import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Le formulaire (et Zod, qui le valide) n'est téléchargé qu'à l'ouverture du
 * widget : la plupart des visiteurs ne l'ouvrent pas, et chaque Ko économisé
 * au chargement compte pour les Core Web Vitals.
 */
const loadForm = () => import('./ContactForm').then((module) => module.ContactForm);
const ContactForm = dynamic(loadForm, {
  ssr: false,
  loading: () => <p className="py-8 text-center text-sm text-ink-400">Chargement du formulaire…</p>,
});

import { eyebrow } from '@/components/layout/ui';
import { useCompany } from '@/lib/use-content';

/**
 * Widget de contact : le formulaire qualifiant s'ouvre par-dessus n'importe
 * quelle page, depuis la bulle flottante : au survol elle déplie son libellé, au
 * clic elle grandit jusqu'à devenir le panneau, qui s'y replie à la fermeture
 * (transitions `.contact-*` dans globals.css). Il double la page `/contact/` sans la remplacer —
 * c'est le raccourci, pas l'adresse.
 *
 * Tout lien vers `#contact` ouvre le panneau au lieu de naviguer : les boutons
 * des pages n'ont rien à savoir du widget. Arriver sur le site avec `#contact`
 * dans l'URL l'ouvre aussi, ce qui donne un lien partageable. Sur la page
 * Contact elle-même, le bouton flottant s'efface : le formulaire y est déjà.
 */
export function ContactWidget() {
  const site = useCompany();
  const onContactPage = /^(\/nouveau)?\/contact/.test(usePathname() ?? '');
  const [open, setOpen] = useState(false);
  // Le panneau reste en place après la première ouverture : il peut se replier
  // en douceur, et une saisie commencée n'est pas perdue.
  const [mounted, setMounted] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  /** Monte le panneau replié, laisse au formulaire le temps d'arriver, puis déplie. */
  const show = useCallback(async () => {
    setMounted(true);
    // Demande déjà envoyée (il ne reste que le remerciement) : on repart d'un formulaire vierge.
    if (panelRef.current && !panelRef.current.querySelector('form')) setFormKey((key) => key + 1);
    await Promise.race([loadForm().catch(() => null), new Promise((done) => setTimeout(done, 400))]);
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
  }, []);

  // Interception des liens « contact » et ouverture depuis l'URL.
  useEffect(() => {
    // Page qui porte elle-même le formulaire sous l'ancre `#contact` : le lien y mène, sans panneau.
    if (document.getElementById('contact')) return;
    if (window.location.hash === '#contact') void show();

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return;
      const anchor = (event.target as Element | null)?.closest('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href') ?? '';
      if (href === '#contact' || href.endsWith('#contact')) {
        event.preventDefault();
        void show();
      }
    };

    // Phase de capture : on passe avant `next/link`, qui respecte `defaultPrevented`.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [show]);

  // Échap ferme, la page ne défile plus derrière, le focus entre puis revient.
  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus({ preventScroll: true });
    const button = buttonRef.current;

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      button?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      {/* Pas de bouton flottant sur la page Contact : le formulaire y est déjà,
          et un bouton invisible resterait atteignable au clavier. */}
      {!onContactPage && (
        <button
          ref={buttonRef}
          type="button"
          onClick={() => void show()}
          onPointerEnter={() => void loadForm()}
          aria-expanded={open}
          aria-controls="contact-widget"
          data-open={open}
          className="contact-bubble tint-logo fixed bottom-6 right-6 z-30 text-[15px] font-bold text-white print:hidden"
        >
          <span className="contact-label">
            <span>Parlons de votre projet</span>
          </span>
          <MessageCircle size={24} strokeWidth={2} aria-hidden="true" className="mx-4 shrink-0" />
        </button>
      )}

      {mounted && (
        <>
          <div aria-hidden="true" onClick={() => setOpen(false)} data-open={open} className="contact-veil fixed inset-0 z-40 bg-ink-900/30 backdrop-blur-[2px]" />

          <div
            id="contact-widget"
            ref={panelRef}
            tabIndex={-1}
            inert={!open}
            data-open={open}
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-widget-title"
            className="contact-panel fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col overflow-hidden rounded-t-[28px] border border-edge bg-paper shadow-[0_24px_60px_rgba(19,61,18,0.3)] outline-none sm:inset-x-auto sm:bottom-6 sm:right-6 sm:max-h-[calc(100dvh-3rem)] sm:w-[460px] sm:rounded-[28px]"
          >
            <div className="tint-logo relative shrink-0 px-6 pb-5 pt-5 text-white">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute right-4 top-4 rounded-full p-2 text-white transition hover:bg-white/15 hover:text-white"
              >
                <span className="sr-only">Fermer</span>
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 5l14 14M19 5L5 19" strokeLinecap="round" />
                </svg>
              </button>
              <p className={`${eyebrow} text-white!`}>Contact</p>
              <h2 id="contact-widget-title" className="mt-1.5 font-display text-[24px] leading-tight tracking-[-0.02em]">
                Parlons de votre projet
              </h2>
              <p className="mt-2 text-[14px] font-medium leading-relaxed text-white">
                Nous vous conseillerons sur les missions les plus adaptées à votre situation. Ou par téléphone :{' '}
                <a href={`tel:${site.contact.phoneE164}`} className="font-bold tabular-nums text-white underline decoration-white/70 underline-offset-4">
                  {site.contact.phone}
                </a>
              </p>
            </div>

            <div className="contact-body relative flex-1 overflow-y-auto px-6 py-5">
              <ContactForm key={formKey} />
            </div>
          </div>
        </>
      )}
    </>
  );
}
