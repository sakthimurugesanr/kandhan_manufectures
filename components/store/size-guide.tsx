'use client';

import { useState, type FormEvent } from 'react';
import type { ProductSpec } from '@/lib/product-specs';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';

export function SizeGuide({ spec, onSelect, onAdd }: { spec: ProductSpec; onSelect: (size: string) => void; onAdd: (size: string) => void }) {
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [result, setResult] = useState('');
  const [matched, setMatched] = useState(false);
  const [suggested, setSuggested] = useState('');

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const measurement = Number(value) * (unit === 'in' ? 2.54 : 1);
    if (!Number.isFinite(measurement) || measurement <= 0) return;
    const row = spec.chart.find((item) => measurement <= item.max);
    if (!row) {
      setMatched(false);
      setResult('This measurement is above our standard chart. Please request a custom size.');
      return;
    }
    onSelect(row.size);
    setSuggested(row.size);
    setMatched(true);
    setResult(`Suggested size: ${row.size}${measurement < row.min ? ' (below the standard range, check the chart)' : ''}.`);
  }

  return (
    <section className="detail-section" id="size-guide">
      <div className="detail-section-heading"><span className="eyebrow">Fit assistance</span><h2>Size guide & calculator</h2></div>
      <p>Measure your {spec.measurement} around the body with a flexible tape. The chart shows suggested body measurements in centimetres.</p>
      <div className="guide-layout">
        <div className="chart-scroll">
          <table className="size-chart">
            <thead><tr><th>Size</th><th>Body {spec.measurement} (cm)</th>{spec.measurement === 'chest' && <th>Garment chest (cm)</th>}<th>Length (cm)</th></tr></thead>
            <tbody>{spec.chart.map((row) => <tr key={row.size}>
              <th scope="row">{row.size}</th><td>{row.min}–{row.max}</td>
              {spec.measurement === 'chest' && <td>{row.garmentWidth}</td>}<td>{row.length}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <form className="size-calculator" onSubmit={calculate}>
          <h3>Find your size</h3>
          <div className="calculator-input">
            <TextField id="body-measurement" label={`Body ${spec.measurement}`} type="number" size="small" value={value} onChange={(event) => { setValue(event.target.value); setResult(''); setMatched(false); }} required slotProps={{ htmlInput: { min: 1, max: 500, step: 0.1 } }} />
            <TextField select label="Unit" size="small" value={unit} onChange={(event) => { setUnit(event.target.value as 'cm' | 'in'); setResult(''); setMatched(false); }}><MenuItem value="cm">cm</MenuItem><MenuItem value="in">in</MenuItem></TextField>
          </div>
          <button className="primary-button" type="submit">Calculate size</button>
          {result && <p role="status" className="size-result">{result}</p>}
          {matched && <button className="back-link" type="button" onClick={() => onAdd(suggested)}>Add suggested size to bag</button>}
        </form>
      </div>
      <p className="spec-note">Sample size chart. Garment length and chest are approximate. Confirm measurements before production or ordering.</p>
    </section>
  );
}
