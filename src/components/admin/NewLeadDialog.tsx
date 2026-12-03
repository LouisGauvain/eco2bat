'use client';

import { useEffect, useRef, useState } from 'react';

import { DEADLINES, PRESTATIONS, PROPERTY_TYPES, leadSchema } from '@/lib/leads';
import { createLeadFromAdmin } from '@/lib/leads-client';

/**
 * Saisie d'une demande depuis le back-office (prise au téléphone, sur un
 * salon…). Une fois enregistrée, la personne reçoit par e-mail le même
 * récapitulatif qu'après le formulaire du site.
 */

const EMPTY = {
  name: '',
  email: '',
  phone: '',
  prestation: '',
  propertyType: '',
  city: '',
  deadline: '',
  message: '',
  newsletter: false,
};

const inputClass =
  'mt-1 w-full rounded-md border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 focus:border-leaf-500 focus:outline-none';

export function NewLeadDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (email: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setForm(EMPTY);
      setError('');
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const set = <K extends keyof typeof EMPTY>(key: K, value: (typeof EMPTY)[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    // Le consentement a été recueilli de vive voix par le gérant.
    const parsed = leadSchema.safeParse({ ...form, consent: true });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      const field = first?.path[0];
      setError(
        field === 'prestation' || field === 'propertyType' || field === 'deadline'
          ? 'Merci de choisir la prestation, le type de bien et l’échéance.'
          : (first?.message ?? 'Formulaire incomplet.'),
      );
      return;
    }

    setSaving(true);
    setError('');
    try {
      await createLeadFromAdmin(parsed.data);
      onCreated(parsed.data.email);
    } catch (cause) {
      console.error('[admin] création de la demande impossible', cause);
      setError('La demande n’a pas pu être enregistrée. Vérifiez votre connexion et réessayez.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
      className="m-auto max-h-[calc(100vh-2rem)] w-[min(36rem,calc(100vw-2rem))] rounded-lg bg-white p-0 shadow-xl backdrop:bg-ink-900/40"
    >
      <form onSubmit={submit} className="p-6">
        <h2 className="text-lg font-semibold text-ink-900">Ajouter une demande</h2>
        <p className="mt-1 text-sm text-ink-500">
          La personne recevra par e-mail le récapitulatif de sa demande.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Label text="Nom *">
            <input
              value={form.name}
              onChange={(event) => set('name', event.target.value)}
              maxLength={120}
              className={inputClass}
            />
          </Label>
          <Label text="Commune *">
            <input
              value={form.city}
              onChange={(event) => set('city', event.target.value)}
              maxLength={120}
              className={inputClass}
            />
          </Label>
          <Label text="E-mail *">
            <input
              type="email"
              value={form.email}
              onChange={(event) => set('email', event.target.value)}
              maxLength={180}
              className={inputClass}
            />
          </Label>
          <Label text="Téléphone">
            <input
              type="tel"
              value={form.phone}
              onChange={(event) => set('phone', event.target.value)}
              maxLength={30}
              className={inputClass}
            />
          </Label>
          <Label text="Prestation *">
            <Select
              value={form.prestation}
              options={PRESTATIONS}
              onChange={(value) => set('prestation', value)}
            />
          </Label>
          <Label text="Type de bien *">
            <Select
              value={form.propertyType}
              options={PROPERTY_TYPES}
              onChange={(value) => set('propertyType', value)}
            />
          </Label>
          <Label text="Échéance *">
            <Select
              value={form.deadline}
              options={DEADLINES}
              onChange={(value) => set('deadline', value)}
            />
          </Label>
        </div>

        <div className="mt-4">
          <Label text="Message / détails du projet">
            <textarea
              value={form.message}
              onChange={(event) => set('message', event.target.value)}
              rows={3}
              maxLength={4000}
              className={inputClass}
            />
          </Label>
        </div>

        <label className="mt-4 flex items-start gap-2 text-sm text-ink-700">
          <input
            type="checkbox"
            checked={form.newsletter}
            onChange={(event) => set('newsletter', event.target.checked)}
            className="mt-0.5"
          />
          La personne accepte de recevoir les actualités d’ECO2BAT
        </label>

        {error && (
          <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-900">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-md border border-ink-200 bg-white px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50 disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-leaf-600 px-4 py-2 text-sm font-medium text-white hover:bg-leaf-700 disabled:opacity-50"
          >
            {saving ? 'Enregistrement…' : 'Enregistrer et envoyer le récap'}
          </button>
        </div>
      </form>
    </dialog>
  );
}

function Label({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-medium text-ink-800">
      {text}
      {children}
    </label>
  );
}

function Select({
  value,
  options,
  onChange,
}: {
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} className={inputClass}>
      <option value="">Choisissez…</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
