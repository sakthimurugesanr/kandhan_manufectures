import { FiPlus } from 'react-icons/fi';
import { contact } from '@/lib/contact';

const questions = [
  ['What garments can I request?', 'We handle hoodies, round-neck and polo T-shirts, trousers, track pants, oversized tees, school uniforms and jerseys. Share your brief for other styles.'],
  ['Can I customize fabric, GSM and sizing?', 'Yes. Include your preferred fabric, weight, size chart, colours and branding in your request so our team can discuss the options.'],
  ['Can I approve a sample before production?', 'We can prepare a sample for review and confirmation. Sample cost and timing depend on your requirements.'],
  ['What is the minimum order quantity?', 'The minimum depends on the garment, fabric and customization. Send your estimated quantity for a quote.'],
  ['How long will production and delivery take?', 'Timelines depend on the approved sample, quantity and delivery location. Our team can confirm the schedule after reviewing your brief.'],
];

export function FAQ() {
  return (
    <section className="section faq-section" id="faq">
      <div className="section-inner faq-layout">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> Help centre</div>
          <h2>Frequently asked questions</h2>
          <p>Have another question? <a href={contact.whatsapp} target="_blank" rel="noreferrer">Message us on WhatsApp</a>.</p>
        </div>
        <div className="faq-list">
          {questions.map(([question, answer]) => <details key={question}>
            <summary>{question}<FiPlus aria-hidden="true" /></summary>
            <p>{answer}</p>
          </details>)}
        </div>
      </div>
    </section>
  );
}
