import { FiLayers, FiCheckSquare, FiPenTool } from 'react-icons/fi';

const highlights = [
  { icon: FiLayers, title: 'Fabric sourcing', text: 'Discuss fabric composition, weight and colour for your garment.' },
  { icon: FiCheckSquare, title: 'Sample approval', text: 'Review the fit and finish of a sample before bulk production.' },
  { icon: FiPenTool, title: 'Custom branding', text: 'Plan printing, embroidery and sizing around your requirements.' },
];

export function ManufacturingHighlights() {
  return <section className="highlights-section" aria-labelledby="highlights-title">
    <div className="section-inner">
      <div className="highlights-heading">
        <h2 id="highlights-title">Manufacturing capabilities</h2>
        <p>Fabric, sampling and branding options for your bulk order.</p>
      </div>
      <div className="highlights-grid">
        {highlights.map(({ icon: Icon, title, text }) => <article className="highlight" key={title}>
          <span className="highlight-icon"><Icon aria-hidden="true" /></span>
          <div><h3>{title}</h3><p>{text}</p></div>
        </article>)}
      </div>
    </div>
  </section>;
}
