'use client';

import { useState, type FormEvent } from 'react';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import { FaWhatsapp } from 'react-icons/fa6';
import { FiArrowRight, FiPhone, FiMessageCircle } from 'react-icons/fi';
import { categories } from '@/lib/store-data';
import { contact } from '@/lib/contact';
import { useStore } from './store-provider';

export function EnquirySection() {
  const { styleRequest } = useStore();
  return <EnquiryForm key={styleRequest?.id ?? 0} styleName={styleRequest?.name} />;
}

function EnquiryForm({ styleName }: { styleName?: string }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'saved'>('idle');
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const form = new FormData(event.currentTarget);
    setStatus('sending');
    setError('');
    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(form.entries())),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || 'Unable to send your request. Please try again.');
      }
      setStatus('saved');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to send your request.');
      setStatus('idle');
    }
  }

  return (
    <section className="section enquiry-section" id="request">
      <div className="section-inner enquiry-grid">
        <div className="enquiry-intro">
          <div className="eyebrow"><span className="eyebrow-line" /> Start your project</div>
          <h2>Tell us what you need.</h2>
          <p>Share your garment requirements and our team can contact you to discuss fabric, sizing, samples and bulk production.</p>
          <div className="contact-actions">
            <a className="contact-button whatsapp" href={contact.whatsapp} target="_blank" rel="noreferrer"><FaWhatsapp /> WhatsApp us</a>
            <a className="contact-button" href={contact.call}><FiPhone /> Call {contact.phone}</a>
          </div>
        </div>
        <div className="enquiry-card">
          <div className="enquiry-card-heading"><span className="enquiry-card-icon"><FiMessageCircle aria-hidden="true" /></span><div><h3>Send a request</h3><p>Tell us about your garment requirements.</p></div></div>
          {status === 'saved' ? <div role="status" className="enquiry-success">
            <strong>Request received</strong>
            <p>Your request has been saved for our team to review and follow up.</p>
            <button className="back-link" onClick={() => setStatus('idle')}>Send another request</button>
          </div> : <form className="enquiry-form" onSubmit={submit}>
            <TextField name="name" label="Your name" required fullWidth autoComplete="name" slotProps={{ htmlInput: { maxLength: 100 } }} />
            <TextField name="phone" label="Phone / WhatsApp number" required fullWidth type="tel" autoComplete="tel" slotProps={{ htmlInput: { maxLength: 20, minLength: 10 } }} />
            <TextField name="email" label="Email (optional)" fullWidth type="email" autoComplete="email" slotProps={{ htmlInput: { maxLength: 254 } }} />
            <TextField name="category" label="Garment category" select required fullWidth defaultValue="">
              {categories.map((category) => <MenuItem key={category.name} value={category.name}>{category.name}</MenuItem>)}
              <MenuItem value="Other">Other</MenuItem>
            </TextField>
            <TextField name="quantity" label="Estimated quantity" type="number" defaultValue="1" required fullWidth slotProps={{ htmlInput: { min: 1, max: 100000 } }} />
            <TextField name="details" label="Your requirements" multiline minRows={4} required fullWidth
              defaultValue={styleName ? 'I would like to discuss the ' + styleName + ' style.' : ''}
              placeholder="Fabric, GSM, sizes, colours, logo or delivery needs" slotProps={{ htmlInput: { maxLength: 2000 } }} />
            {error && <p role="alert" className="checkout-error">{error}</p>}
            <button className="primary-button" disabled={status === 'sending'} type="submit">{status === 'sending' ? 'Sending…' : 'Send request'} <FiArrowRight /></button>
          </form>}
        </div>
      </div>
    </section>
  );
}
