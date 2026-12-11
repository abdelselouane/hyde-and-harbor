'use client';

// Contact lead form: React Hook Form for state, Zod for validation (schema shared with /api/lead).
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { leadSchema, leadDefaults } from '@/lib/validation/lead';

function Field({ label, error, children }) {
  return (
    <label className={`field${error ? ' is-invalid' : ''}`}>
      {label}
      {children}
      {error ? <span className="field-error" role="alert">{error.message}</span> : null}
    </label>
  );
}

export default function LeadForm() {
  const [status, setStatus] = useState('idle'); // idle | ok | error
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(leadSchema), defaultValues: leadDefaults, mode: 'onBlur' });

  async function onSubmit(values) {
    setStatus('idle');
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, source: 'contact-form', at: new Date().toISOString() }),
      });
      setStatus(res.ok ? 'ok' : 'error');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'ok') {
    return (
      <div className="form-ok">
        <b>Request received.</b> We will reach out within one business day to set a time. Talk soon.
      </div>
    );
  }

  return (
    <form className="lead-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Field label="Name" error={errors.name}>
        <input {...register('name')} autoComplete="name" aria-invalid={!!errors.name} />
      </Field>
      <Field label="Phone" error={errors.phone}>
        <input {...register('phone')} type="tel" autoComplete="tel" aria-invalid={!!errors.phone} />
      </Field>
      <Field label="Email" error={errors.email}>
        <input {...register('email')} type="email" autoComplete="email" aria-invalid={!!errors.email} />
      </Field>
      <Field label="Neighborhood or ZIP" error={errors.zip}>
        <input {...register('zip')} placeholder="Palma Ceia, 33629…" />
      </Field>
      <Field label="What are you dreaming about?" error={errors.notes}>
        <textarea
          {...register('notes')}
          placeholder="A herringbone backsplash, a walk-in closet that finally works, the whole kitchen…"
        />
      </Field>
      {/* Honeypot — hidden from people, filled by bots. Deliberately NOT named "company"/"website"/etc.:
          browser autofill fills fields with those names, which silently blocked real submissions. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: -9999, width: 1, height: 1, overflow: 'hidden' }}>
        <input {...register('hp_field')} tabIndex={-1} autoComplete="off" />
      </div>

      <div className="form-actions">
        <button className="btn-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sending…' : 'Request my design session'}
        </button>
        {status === 'error' && (
          <p className="form-fail" role="alert">
            Something went wrong — email us at hello@hydeandharbor.com and we will take it from there.
          </p>
        )}
        <p className="form-note">Free session · no obligation · reply within one business day.</p>
      </div>
    </form>
  );
}
