import { useMemo, useState } from 'react';
import { ArrowLeft, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { interactiveGraphQuestions } from '../../../data/funTools/interactiveGraphQuestions';
import { recordToolScore, getToolScore } from '../../../services/funToolsService';
import GraphModeSelector from '../../../components/student/funTools/interactiveGraph/GraphModeSelector';
import GraphProgressHeader from '../../../components/student/funTools/interactiveGraph/GraphProgressHeader';
import PlotGraphQuestion from '../../../components/student/funTools/interactiveGraph/PlotGraphQuestion';
import EquationBuilderQuestion from '../../../components/student/funTools/interactiveGraph/EquationBuilderQuestion';
import CompareGraphsPanel from '../../../components/student/funTools/interactiveGraph/CompareGraphsPanel';
import GraphResultsSummary from '../../../components/student/funTools/interactiveGraph/GraphResultsSummary';

const TOOL_ID = 'graph-matching';
const POINTS_PER_QUESTION = 10;

export default function GraphMatchingPage() {
  const plotBank = useMemo(() => interactiveGraphQuestions.filter((q) => q.mode === 'plot'), []);
  const buildBank = useMemo(() => interactiveGraphQuestions.filter((q) => q.mode === 'build'), []);
  const [playMode, setPlayMode] = useState('plot');
  const [mode, setMode] = useState('plot');
  const [returnTo, setReturnTo] = useState('plot');
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState(() => getToolScore(TOOL_ID).best);

  const bank = playMode === 'build' ? buildBank : plotBank;
  const total = bank.length;
  const question = bank[Math.min(index, total - 1)] || bank[0];
  const maxScore = total * POINTS_PER_QUESTION;
  const modeLabel = mode === 'compare' ? 'Compare Graphs' : playMode === 'build' ? 'Build the Equation' : 'Plot the Graph';

  const handleSolve = (afterFail) => {
    setScore((s) => s + POINTS_PER_QUESTION);
    if (afterFail) setIncorrect((c) => c + 1);
    else setCorrect((c) => c + 1);
  };

  const finish = () => {
    const rec = recordToolScore(TOOL_ID, score);
    setBest(rec.best);
    setFinished(true);
  };

  const next = () => {
    if (index + 1 >= total) finish();
    else setIndex(index + 1);
  };

  const newGame = () => {
    setIndex(0);
    setScore(0);
    setCorrect(0);
    setIncorrect(0);
    setFinished(false);
    setMode(playMode);
  };

  const switchMode = (m) => {
    if (m === 'compare') {
      setReturnTo(playMode);
      setMode('compare');
      return;
    }
    if (m !== playMode) {
      setPlayMode(m);
      setIndex(0);
      setScore(0);
      setCorrect(0);
      setIncorrect(0);
      setFinished(false);
    }
    setMode(m);
  };

  const openCompare = () => {
    setReturnTo(playMode);
    setMode('compare');
  };

  const returnFromCompare = () => setMode(returnTo);

  const nextFromCompare = () => {
    setMode(returnTo);
    next();
  };

  return (
    <div className="page-shell">
      <Link to="/student/practice" className="back-link"><ArrowLeft size={15} /> Back to Fun Tools</Link>

      <div className="page-head">
        <div>
          <h1 className="page-title">Interactive Graph Workspace</h1>
          <p className="page-subtitle">
            Plot a graph from an equation, build an equation from a graph, or compare two graphs side by side.
          </p>
        </div>
        <div className="flex gap-10">
          <div className="stat-chip"><Trophy size={15} /> Best: {best ?? '—'}</div>
        </div>
      </div>

      <GraphModeSelector active={mode} onChange={switchMode} />

      {finished ? (
        <GraphResultsSummary
          score={score}
          maxScore={maxScore}
          correct={correct}
          incorrect={incorrect}
          attempted={correct + incorrect}
          best={best}
          onRetry={newGame}
        />
      ) : (
        <>
          <GraphProgressHeader
            index={index}
            total={total}
            score={score}
            best={best}
            modeLabel={modeLabel}
            onNewGame={newGame}
          />
          <div className="mt-16">
            {mode === 'compare' ? (
              <CompareGraphsPanel question={question} onNext={nextFromCompare} onReturn={returnFromCompare} />
            ) : mode === 'build' ? (
              <EquationBuilderQuestion
                key={question.id}
                question={question}
                onSolve={handleSolve}
                onNext={next}
                onCompareGraphs={openCompare}
              />
            ) : (
              <PlotGraphQuestion
                key={question.id}
                question={question}
                onSolve={handleSolve}
                onNext={next}
                onCompareGraphs={openCompare}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}
