'use client';

import { useState } from 'react';
import './fabric-ticker.css';

const names = [
  '100% Cotton', 'Combed Cotton', 'Compact Cotton', 'Organic Cotton',
  'Slub Cotton', 'Melange Cotton', 'Mercerized Cotton',
  'CVC', 'PC', 'Cotton Lycra', 'Cotton Modal', 'Cotton Bamboo', 'Cotton Polyester Spandex',
  'Polyester Single Jersey', 'Polyester Interlock', 'Micro Polyester',
  'Dry-fit Fabric', "Bird's Eye", 'Mesh Fabric',
];

export function FabricTicker() {
  const [paused, setPaused] = useState(false);
  const group = (copy: number) => <div className="fabric-ticker-group" key={copy}>
    {names.map((name) => <span key={name}>{name}</span>)}
  </div>;

  return <section className={'fabric-ticker' + (paused ? ' is-paused' : '')} id="fabrics" aria-label="Fabric names">
    <ul className="sr-only">{names.map((name) => <li key={name}>{name}</li>)}</ul>
    <div className="fabric-ticker-track" aria-hidden="true">{group(0)}{group(1)}</div>
    <button type="button" className="fabric-ticker-toggle" aria-label={paused ? 'Resume fabric ticker' : 'Pause fabric ticker'}
      onClick={() => setPaused(!paused)}>
      <span className="sr-only">{paused ? 'Resume fabric ticker' : 'Pause fabric ticker'}</span>
    </button>
  </section>;
}
