export default function EquationCoefficientInputs({ a, b, c, onChange, label }) {
  const set = (key) => (e) => onChange({ a, b, c, [key]: e.target.value });
  const idPrefix = label ? label.replace(/[^a-z0-9]+/gi, '-').toLowerCase() : 'eq';
  return (
    <div className="ig-eq-row">
      {label && <div className="ig-eq-label">{label}</div>}
      <input
        className="ig-coef-input"
        inputMode="decimal"
        placeholder="0"
        value={a}
        onChange={set('a')}
        aria-label={`${label || 'Equation'} coefficient of x`}
        data-ig-key={`${idPrefix}-a`}
      />
      <span className="ig-eq-op">x</span>
      <span className="ig-eq-plus">+</span>
      <input
        className="ig-coef-input"
        inputMode="decimal"
        placeholder="0"
        value={b}
        onChange={set('b')}
        aria-label={`${label || 'Equation'} coefficient of y`}
        data-ig-key={`${idPrefix}-b`}
      />
      <span className="ig-eq-op">y</span>
      <span className="ig-eq-eq">=</span>
      <input
        className="ig-coef-input"
        inputMode="decimal"
        placeholder="0"
        value={c}
        onChange={set('c')}
        aria-label={`${label || 'Equation'} constant`}
        data-ig-key={`${idPrefix}-c`}
      />
    </div>
  );
}
