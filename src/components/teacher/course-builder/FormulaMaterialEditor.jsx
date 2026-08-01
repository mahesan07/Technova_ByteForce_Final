import { useState } from 'react';
import { Check, Copy, Eraser } from 'lucide-react';

function parseMath(text = '') {
  const sup = { '^2': '²', '^3': '³', '^4': '⁴' };
  let out = String(text).trim();
  Object.keys(sup).forEach((k) => {
    out = out.split(k).join(sup[k]);
  });
  return out;
}

export default function FormulaMaterialEditor({ value, onChange }) {
  const data = value || { text: '', explanation: '', workedExample: '', finalResult: '' };
  const [copied, setCopied] = useState(false);

  const set = (key, val) => onChange({ ...data, [key]: val });

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(data.finalResult || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* noop */
    }
  };

  return (
    <div className="formula-material">
      <div className="form-field">
        <label className="form-label">Formula / Expression</label>
        <input
          className="input"
          placeholder="e.g. (x + a)² = x² + 2ax + a²"
          value={data.text || ''}
          onChange={(e) => set('text', e.target.value)}
        />
      </div>

      {data.text && (
        <div className="formula-preview mt-8">
          <span className="formula">{parseMath(data.text)}</span>
          <span className="tiny muted">Preview — math styling connects to the renderer later.</span>
        </div>
      )}

      <div className="form-field mt-12">
        <label className="form-label">Explanation</label>
        <textarea
          className="input"
          rows={3}
          placeholder="Explain what the formula means and when it applies."
          value={data.explanation || ''}
          onChange={(e) => set('explanation', e.target.value)}
        />
      </div>

      <div className="form-field mt-12">
        <label className="form-label">Worked Example</label>
        <textarea
          className="input"
          rows={4}
          placeholder="Step-by-step worked example showing how the formula is applied."
          value={data.workedExample || ''}
          onChange={(e) => set('workedExample', e.target.value)}
        />
      </div>

      <div className="form-field mt-12">
        <label className="form-label">Final Result</label>
        <div className="flex gap-8">
          <input
            className="input"
            placeholder="e.g. 144"
            value={data.finalResult || ''}
            onChange={(e) => set('finalResult', e.target.value)}
          />
          <button type="button" className="btn btn-secondary" onClick={copyResult} title="Copy final result">
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
          {data.finalResult && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => set('finalResult', '')}
              title="Clear final result"
            >
              <Eraser size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
