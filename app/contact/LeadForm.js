'use client';

import { useState } from 'react';

export default function LeadForm() {
  const [status, setStatus] = useState('idle');

  async function onSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setStatus('sending');
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, source: 'contact-form', at: new Date().toISOString() }),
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
    <form className="lead-form" onSubmit={onSubmit}>
      <label>
        Name
        <input name="name" required autoComplete="name" />
      </label>
      <label>
        Phone
        <input name="phone" type="tel" required autoComplete="tel" />
      </label>
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Neighborhood or ZIP
        <input name="zip" placeholder="Palma Ceia, 33629…" />
      </label>
      <label>
        What are you dreaming about?
        <textarea
          name="notes"
          placeholder="A herringbone backsplash, a walk-in closet that finally works, the whole kitchen…"
        />
      </label>
      <button type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Request my design session'}
      </button>
      {status === 'error' && (
        <p className="form-note" style={{ color: 'var(--warn)' }}>
          Something went wrong — email us at hello@hydeandharbor.com and we will take it from there.
        </p>
      )}
      <p className="form-note">Free session · no obligation · reply within one business day.</p>
    </form>
  );
}
