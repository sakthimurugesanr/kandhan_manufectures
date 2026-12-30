'use client';

import Image from 'next/image';
import { useState } from 'react';
import { FiArrowRight } from 'react-icons/fi';
import './fabric-gallery.css';

const groups = ['All fabrics', 'Jersey', 'Piqué', 'Textured knits', 'Mesh', 'Woven'] as const;
type Group = Exclude<(typeof groups)[number], 'All fabrics'>;

// Names describe the supplied swatch images. Fibre composition needs supplier confirmation.
const swatches: { name: string; file: string; group: Group }[] = [
  { name: 'Charcoal Jersey', file: 'charcoal-jersey', group: 'Jersey' },
  { name: 'Cobalt Jersey', file: 'cobalt-jersey', group: 'Jersey' },
  { name: 'Olive Jersey', file: 'olive-jersey', group: 'Jersey' },
  { name: 'Sky Blue Jersey', file: 'sky-blue-jersey', group: 'Jersey' },
  { name: 'Slate Jersey', file: 'slate-jersey', group: 'Jersey' },
  { name: 'Royal Blue Piqué', file: 'royal-blue-pique', group: 'Piqué' },
  { name: 'White Piqué', file: 'white-pique', group: 'Piqué' },
  { name: 'Blue Fine Rib', file: 'blue-fine-rib', group: 'Textured knits' },
  { name: 'Grey Loopback Terry', file: 'grey-loopback-terry', group: 'Textured knits' },
  { name: 'Oatmeal Loopback Terry', file: 'oatmeal-loopback-terry', group: 'Textured knits' },
  { name: 'Mustard Waffle Knit', file: 'mustard-waffle-knit', group: 'Textured knits' },
  { name: 'Navy Heather Knit', file: 'navy-heather-knit', group: 'Textured knits' },
  { name: 'Teal Textured Knit', file: 'teal-textured-knit', group: 'Textured knits' },
  { name: 'Navy Eyelet Mesh', file: 'navy-eyelet-mesh', group: 'Mesh' },
  { name: 'Sky Blue Micro Mesh', file: 'sky-blue-micro-mesh', group: 'Mesh' },
  { name: 'Blue Woven Swatch', file: 'blue-woven-swatch', group: 'Woven' },
  { name: 'Pink Woven Swatch', file: 'pink-woven-swatch', group: 'Woven' },
];

export function FabricGallery() {
  const [group, setGroup] = useState<(typeof groups)[number]>('All fabrics');
  const [expanded, setExpanded] = useState(false);
  const matching = group === 'All fabrics' ? swatches : swatches.filter((swatch) => swatch.group === group);
  const visible = expanded ? matching : matching.slice(0, 8);

  return (
    <section id="fabric-gallery" className="section fabric-gallery" aria-labelledby="fabric-gallery-title">
      <div className="section-inner">
        <div className="section-heading">
          <h2 id="fabric-gallery-title">Fabric collection</h2>
        </div>
        <div className="fabric-gallery-filters" aria-label="Filter fabric collection">
          {groups.map((item) => (
            <button key={item} type="button" aria-pressed={group === item}
              onClick={() => { setGroup(item); setExpanded(false); }}>{item}</button>
          ))}
        </div>
        <div className="fabric-gallery-grid">
          {visible.map((swatch) => (
            <article className="fabric-gallery-card" key={swatch.file}>
              <div className="fabric-gallery-image">
                <Image src={`/fabric-swatches/${swatch.file}.webp`} alt={`${swatch.name} fabric texture`}
                  fill sizes="(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 25vw" />
              </div>
              <p>{swatch.name}</p>
            </article>
          ))}
        </div>
        {matching.length > 8 && (
          <button type="button" className="arrival-button fabric-gallery-more" aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}>
            {expanded ? 'Show fewer fabrics' : 'View all fabrics'} <span><FiArrowRight aria-hidden="true" /></span>
          </button>
        )}
      </div>
    </section>
  );
}
