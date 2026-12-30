'use client';

import { useRef, useState, type FormEvent } from 'react';
import { FiArrowRight } from 'react-icons/fi';
import TextField from '@mui/material/TextField';
import { useStore } from './store-provider';

function createRequestId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

export function CheckoutForm() {
  const { placeOrder, setPanel } = useStore();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const requestId = useRef<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    setError('');
    try {
      requestId.current ||= createRequestId();
      await placeOrder({
        name: String(form.get('name') || '').trim(),
        phone: String(form.get('phone') || '').trim(),
        address: String(form.get('address') || '').trim(),
        city: String(form.get('city') || '').trim(),
        postal: String(form.get('postal') || '').trim(),
      }, requestId.current);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to place your order. Please try again.');
      setSubmitting(false);
    }
  }
  return (
    <form className="checkout-form" onSubmit={submit}>
      <p className="panel-muted">Enter your delivery details to place a cash-on-delivery order.</p>
      <TextField name="name" label="Full name" autoComplete="name" required size="small" fullWidth slotProps={{ htmlInput: { maxLength: 100 } }} />
      <TextField name="phone" label="Phone number" type="tel" autoComplete="tel" required size="small" fullWidth slotProps={{ htmlInput: { minLength: 7, maxLength: 20 } }} />
      <TextField name="address" label="Delivery address" autoComplete="street-address" required multiline minRows={3} fullWidth size="small" slotProps={{ htmlInput: { maxLength: 300 } }} />
      <div className="checkout-row">
        <TextField name="city" label="City" autoComplete="address-level2" required size="small" fullWidth slotProps={{ htmlInput: { maxLength: 80 } }} />
        <TextField name="postal" label="Postal code" autoComplete="postal-code" required size="small" fullWidth slotProps={{ htmlInput: { maxLength: 12 } }} />
      </div>
      <div className="payment-note"><strong>Cash on delivery</strong><span>Payment on delivery</span></div>
      {error && <p role="alert" className="checkout-error">{error}</p>}
      <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Placing order…' : 'Place order'} <FiArrowRight /></button>
      <button className="back-link" type="button" disabled={submitting} onClick={() => setPanel('bag')}>Back to bag</button>
    </form>
  );
}
