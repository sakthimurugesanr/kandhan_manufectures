'use client';

import { useState, type FormEvent } from 'react';
import TextField from '@mui/material/TextField';
import { FiArrowRight, FiCheck, FiPackage } from 'react-icons/fi';
import type { Product } from '@/lib/store-data';

const fields = [
  { name: 'name', label: 'Full name', required: true, max: 100 },
  { name: 'phone', label: 'Phone / WhatsApp', required: true, max: 20, type: 'tel' },
  { name: 'email', label: 'Email address', required: true, max: 254, type: 'email' },
  { name: 'organization', label: 'Company, school or team', max: 150 },
  { name: 'quantity', label: 'Total quantity', required: true, max: 6, type: 'number' },
  { name: 'sizes', label: 'Size breakdown', required: true, max: 500, multiline: true, hint: 'For example, S × 10, M × 20, L × 15' },
  { name: 'fabric', label: 'Fabric / GSM preference', max: 150 },
  { name: 'color', label: 'Color preference', max: 150 },
  { name: 'customization', label: 'Logo, print or embroidery details', max: 1000, multiline: true },
  { name: 'delivery', label: 'Delivery address / city and PIN', required: true, max: 300, multiline: true },
  { name: 'date', label: 'Required delivery date', max: 10, type: 'date' },
  { name: 'notes', label: 'Additional requirements', max: 1000, multiline: true },
];

export function BulkOrderForm({ product }: { product: Product }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'sending') return;
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    setError('');
    setState('sending');
    try {
      const response = await fetch('/api/bulk-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, productId: product.id }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || 'Unable to send your request. Please try again.');
      }
      setState('done');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to send your request.');
      setState('idle');
    }
  }

  if (state === 'done') return <div className="order-confirmation" role="status">
    <span className="confirmation-icon"><FiCheck /></span>
    <h3>Bulk request received</h3>
    <p>Your requirements for {product.name} have been saved for the team to review.</p>
  </div>;

  return <form className="bulk-order-form" onSubmit={submit}>
    <div className="bulk-order-product"><FiPackage aria-hidden="true" /><span><small>Selected product</small><strong>{product.name}</strong></span></div>
    <p className="panel-muted">Share your quantities and requirements so our team can prepare a quote.</p>
    {fields.map((field) => <TextField key={field.name} name={field.name} label={field.label} required={field.required}
      type={field.type || 'text'} multiline={field.multiline} minRows={field.multiline ? 2 : undefined}
      helperText={field.hint} fullWidth size="small"
      slotProps={{
        inputLabel: field.type === 'date' ? { shrink: true } : undefined,
        htmlInput: { maxLength: field.max, ...(field.type === 'number' ? { min: 1, max: 100000, step: 1 } : {}) },
      }} />)}
    {error && <p className="form-error" role="alert">{error}</p>}
    <button type="submit" className="primary-button" disabled={state === 'sending'}>
      {state === 'sending' ? 'Sending…' : 'Send bulk order request'} <FiArrowRight />
    </button>
  </form>;
}
