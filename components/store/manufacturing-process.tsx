import { FiClipboard, FiMessageCircle, FiCheckCircle, FiTruck } from 'react-icons/fi';

const steps = [
  { icon: FiClipboard, title: 'Share your requirements', text: 'Tell us your garment type, quantity, sizes, fabric and branding needs.' },
  { icon: FiMessageCircle, title: 'Discuss the details', text: 'Our team discusses your brief, fabric options and production requirements with you.' },
  { icon: FiCheckCircle, title: 'Review the sample', text: 'We prepare a sample for your review and confirmation before production.' },
  { icon: FiTruck, title: 'Production & delivery', text: 'After approval, we proceed with production and coordinate delivery.' },
];

export function ManufacturingProcess() {
  return (
    <section className="section process-section" id="process">
      <div className="section-inner">
        <div className="section-heading">
          <div><div className="eyebrow"><span className="eyebrow-line" /> How it works</div><h2>From request to delivery</h2></div>
        </div>
        <div className="process-grid">
          {steps.map(({ icon: Icon, title, text }) => (
            <article className="process-step" key={title}>
              <div className="process-icon"><Icon aria-hidden="true" /></div>
              <h3>{title}</h3><p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
