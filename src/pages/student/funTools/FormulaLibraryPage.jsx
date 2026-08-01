import { useState } from 'react';
import { ArrowLeft, Sigma, FileText, Shapes, TrendingUp, BarChart3, Dices } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formulaLibraryData } from '../../../data/funTools/formulaLibraryData';

const categoryIcons = {
  algebra: Sigma,
  geometry: Shapes,
  calculus: TrendingUp,
  statistics: BarChart3,
  probability: Dices,
};

export default function FormulaLibraryPage() {
  const [category, setCategory] = useState('Algebra');
  const active = formulaLibraryData.find((c) => c.category === category) || formulaLibraryData[0];
  const Icon = categoryIcons[active.icon] || FileText;

  return (
    <div className="page-shell">
      <Link to="/student/practice" className="back-link"><ArrowLeft size={15} /> Back to Practice</Link>

      <div className="page-head">
        <div>
          <h1 className="page-title">Visual Formula Library</h1>
          <p className="page-subtitle">
            Browse the key formulas you use every day, each with a worked example to show how it's applied.
          </p>
        </div>
      </div>

      <div className="chips mb-24">
        {formulaLibraryData.map((c) => {
          const TabIcon = categoryIcons[c.icon] || FileText;
          return (
            <button
              key={c.category}
              className={`chip ${category === c.category ? 'active' : ''}`}
              onClick={() => setCategory(c.category)}
            >
              <TabIcon size={14} /> {c.category}
            </button>
          );
        })}
      </div>

      <div className="grid grid-2">
        {active.items.map((item, i) => (
          <div key={`${active.category}-${item.name}`} className="card card-pad">
            <div className="flex items-center gap-10">
              <div className="stat-icon blue" style={{ width: 38, height: 38, borderRadius: 11 }}>
                <Icon size={17} />
              </div>
              <div className="semibold">{item.name}</div>
            </div>
            <div className="formula-box mt-12">
              <div className="formula-line">{item.formula}</div>
            </div>
            <div className="tiny muted mt-10">
              <span className="semibold">Example: </span>
              {item.example}
            </div>
            {i === 0 && <div className="badge-ai mt-10"><FileText size={12} /> Key formula</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
