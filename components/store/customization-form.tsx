'use client';

import { useState, type FormEvent } from 'react';
import type { Product } from '@/lib/store-data';
import { FiArrowRight } from 'react-icons/fi';
import TextField from '@mui/material/TextField';

export function CustomizationForm({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'saved'>('idle');
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const form = new FormData(event.currentTarget);
    setStatus('sending');
    setError('');
    try {
      const response = await fetch('/api/customizations', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, name: form.get('name'), email: form.get('email'), quantity: Number(form.get('quantity')), details: form.get('details') }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || 'Unable to save your request.');
      }
      setStatus('saved');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to save your request.');
      setStatus('idle');
    }
  }
  return (
    <section className="detail-section customization" id="customization">
      <div>
        <span className="eyebrow">Made to your brief</span>
        <h2>Need customization?</h2>
        <p>Request custom colours, fabric GSM, sizing, logos, prints or bulk production for {product.name}.</p>
        <button className="primary-button" disabled={status === 'sending'} onClick={() => { setOpen(!open); setStatus('idle'); }} aria-expanded={open}>{open ? 'Close request form' : 'Request customization'} <FiArrowRight /></button>
      </div>
      {open && (status === 'saved' ? <p role="status" className="size-result">Your customization request has been saved.</p> : (
        <form className="custom-form" onSubmit={submit}>
          <TextField name="name" label="Your name" autoComplete="name" required size="small" fullWidth slotProps={{ htmlInput: { maxLength: 100 } }} />
          <TextField name="email" label="Email address" type="email" autoComplete="email" required size="small" fullWidth slotProps={{ htmlInput: { maxLength: 254 } }} />
          <TextField name="quantity" label="Quantity" type="number" defaultValue="1" required size="small" fullWidth slotProps={{ htmlInput: { min: 1, max: 100000 } }} />
          <TextField name="details" label="Customization details" placeholder="Fabric, GSM, sizes, colours or branding" multiline minRows={3} required fullWidth size="small" slotProps={{ htmlInput: { maxLength: 2000 } }} />
          {error && <p role="alert" className="checkout-error">{error}</p>}
          <button className="primary-button" disabled={status === 'sending'}>{status === 'sending' ? 'Saving…' : 'Submit request'} <FiArrowRight /></button>
        </form>
      ))}
    </section>
  );
}
