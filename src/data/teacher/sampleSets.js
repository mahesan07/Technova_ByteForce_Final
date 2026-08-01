/* Sample course hierarchy: COURSE → SETS → CHAPTERS → MATERIALS.
   These are frontend-only sample structures for the teacher side.
   Lessons have been collapsed into their parent Chapter's materials. */

const n = (id, title, blocks) => ({ id, type: 'notes', title, blocks });
const g = (id, title, equation, points = []) => ({
  id,
  type: 'graph',
  title,
  graphSettings: { xMin: -10, xMax: 10, yMin: -10, yMax: 10, grid: true, axis: true, title, equation, points },
});
const v = (id, title, embedUrl) => ({ id, type: 'video', title, video: { title, embedUrl } });
const f = (id, title, text) => ({ id, type: 'formula', title, formula: { text } });
const geo = (id, title, shapes = []) => ({
  id,
  type: 'geometry',
  title,
  geometry: { xMin: -10, xMax: 10, yMin: -10, yMax: 10, showLabels: true, showCoordinates: false, shapes },
});
const le = (id, name, topic, materials) => ({ id, name, topic, order: 0, materials });
const ch = (id, title, lessons) => {
  const materials = [];
  (lessons || []).forEach((lesson) => {
    const mats = (lesson.materials || []).map((m) => ({ ...m }));
    const notesIdx = mats.findIndex((m) => m.type === 'notes');
    if (notesIdx >= 0) {
      if (!(mats[notesIdx].title || '').trim()) {
        mats[notesIdx] = { ...mats[notesIdx], title: lesson.name || '' };
      }
    } else {
      const blocks = [{ kind: 'h2', text: lesson.name || '' }];
      if (lesson.topic) blocks.push({ kind: 'p', text: lesson.topic });
      mats.unshift({ id: `${id}-head-${materials.length}`, type: 'notes', title: lesson.name || '', blocks });
    }
    materials.push(...mats);
  });
  return { id, title, description: '', status: 'Draft', lastUpdated: '25 Jul 2026', materials };
};
const se = (id, number, name, description, status, chapters) => ({
  id,
  number,
  name,
  description,
  difficulty: 'Intermediate',
  status,
  chapters,
  assessments: [],
});

export const sampleCourseSets = {
  calculus: {
    sets: [
      se('set-calc-limits', 1, 'Limits', 'Build an intuitive understanding of what happens to a function as the input approaches a value.', 'Published', [
        ch('ch-calc-limits-intro', 'Introduction to Limits', [
          le('ls-calc-ul', 'Understanding Limits', 'Basic Limit Concepts', [
            n('m-calc-ul-n1', 'What is a Limit?', [
              { kind: 'h2', text: 'What is a limit?' },
              { kind: 'p', text: 'A **limit** describes the value that a function approaches as the input approaches a particular value. We write lim x→a f(x) = L.' },
              { kind: 'p', text: 'The function does not need to actually equal L at x = a — only that it gets arbitrarily close as x gets close to a.' },
            ]),
            v('m-calc-ul-v1', 'Introduction to Limits', 'https://www.youtube.com/embed/WUvTyaaNkzM'),
            g('m-calc-ul-g1', 'Approaching a Point on a Curve', 'y = x²', [{ id: 'pt1', x: 2, y: 4, label: '(2, 4)', color: '#f59e0b' }]),
            f('m-calc-ul-f1', 'Limit Notation', 'lim x→a f(x) = L\n\nRead as: “the limit of f(x) as x approaches a is L”'),
          ]),
          le('ls-calc-gl', 'Graphical Limits', 'Limits from a Graph', [
            n('m-calc-gl-n1', 'Reading limits from a graph', [
              { kind: 'h2', text: 'Limits from a graph' },
              { kind: 'p', text: 'Trace the curve from the left and from the right. If both one-sided limits agree, the two-sided limit exists.' },
              { kind: 'ul', text: 'Left-hand limit: lim x→a⁻ f(x)' },
              { kind: 'ul', text: 'Right-hand limit: lim x→a⁺ f(x)' },
            ]),
            g('m-calc-gl-g1', 'Two one-sided approaches', 'y = x² + 2'),
            v('m-calc-gl-v1', 'Limits from graphs', 'https://www.youtube.com/embed/WUvTyaaNkzM'),
          ]),
        ]),
        ch('ch-calc-eval', 'Evaluating Limits', [
          le('ls-calc-ds', 'Direct Substitution', 'Substitution method', [
            n('m-calc-ds-n1', 'Direct substitution', [
              { kind: 'h2', text: 'Direct substitution' },
              { kind: 'p', text: 'When a function is continuous at a point, the limit equals the function value, so substitute directly.' },
              { kind: 'formula', text: 'lim x→2 (x² + 1) = 4 + 1 = 5' },
            ]),
            f('m-calc-ds-f1', 'Worked example', 'lim x→3 (2x + 1) = 7\nlim x→0 (x² + 3x) = 0'),
          ]),
          le('ls-calc-osl', 'One-Sided Limits', 'Left and right limits', [
            n('m-calc-osl-n1', 'One-sided limits', [
              { kind: 'h2', text: 'One-sided limits' },
              { kind: 'p', text: 'A one-sided limit looks at values only on one side of the target point. The two-sided limit exists only when both sides agree.' },
            ]),
            g('m-calc-osl-g1', 'Approaching from one side', 'y = |x|'),
          ]),
        ]),
      ]),
      se('set-calc-cont', 2, 'Continuity', 'Learn what it means for a function to be continuous and how to spot discontinuities.', 'Ready', [
        ch('ch-calc-cont-basics', 'Continuity Basics', [
          le('ls-calc-dc', 'Defining Continuity', 'Three conditions', [
            n('m-calc-dc-n1', 'Continuity', [
              { kind: 'h2', text: 'Continuous functions' },
              { kind: 'p', text: 'A function is continuous at a if f(a) is defined, lim x→a f(x) exists, and lim x→a f(x) = f(a).' },
              { kind: 'formula', text: 'Continuous at a  ⟺  lim x→a f(x) = f(a)' },
            ]),
            g('m-calc-dc-g1', 'A smooth continuous curve', 'y = x'),
          ]),
          le('ls-calc-disc', 'Discontinuities', 'Holes, jumps and asymptotes', [
            n('m-calc-disc-n1', 'Discontinuities', [
              { kind: 'h2', text: 'Discontinuities' },
              { kind: 'ul', text: 'Removable (hole): the limit exists but the function is not defined there.' },
              { kind: 'ul', text: 'Jump: one-sided limits differ.' },
              { kind: 'ul', text: 'Infinite: the function grows without bound (asymptote).' },
            ]),
            g('m-calc-disc-g1', 'A function with a break', 'y = |x|'),
          ]),
        ]),
      ]),
      se('set-calc-deriv', 3, 'Derivatives', 'Understand rates of change and master the power and chain rules.', 'Draft', [
        ch('ch-calc-diff', 'Differentiation Rules', [
          le('ls-calc-pr', 'The Power Rule', 'Differentiating polynomials', [
            n('m-calc-pr-n1', 'The power rule', [
              { kind: 'h2', text: 'The power rule' },
              { kind: 'p', text: 'The derivative measures the rate of change of a function. The power rule differentiates xⁿ instantly.' },
              { kind: 'formula', text: 'd/dx (xⁿ) = n·xⁿ⁻¹\n\nd/dx (x²) = 2x   ·   d/dx (x³) = 3x²' },
            ]),
            f('m-calc-pr-f1', 'Worked example', 'y = 4x² + 3x\ndy/dx = 8x + 3'),
          ]),
          le('ls-calc-cr', 'The Chain Rule', 'Derivative of composite functions', [
            n('m-calc-cr-n1', 'The chain rule', [
              { kind: 'h2', text: 'The chain rule' },
              { kind: 'p', text: 'For a composite function f(g(x)), differentiate the outer function and multiply by the derivative of the inner function.' },
              { kind: 'formula', text: 'd/dx f(g(x)) = f′(g(x)) · g′(x)' },
            ]),
            g('m-calc-cr-g1', 'Tangent slope on a parabola', 'y = x²'),
            v('m-calc-cr-v1', 'Chain rule explained', 'https://www.youtube.com/embed/WUvTyaaNkzM'),
          ]),
        ]),
        ch('ch-calc-apps', 'Applications of Derivatives', [
          le('ls-calc-ts', 'Tangents and Slopes', 'Slope of a tangent', [
            n('m-calc-ts-n1', 'Tangents', [
              { kind: 'h2', text: 'Tangent lines' },
              { kind: 'p', text: 'The derivative at a point gives the slope of the tangent line to the curve at that point.' },
              { kind: 'formula', text: 'slope of tangent at x = a  ⟺  f′(a)' },
            ]),
            g('m-calc-ts-g1', 'Tangent slope', 'y = x²', [{ id: 'pt2', x: 2, y: 4, label: 'P', color: '#10b981' }]),
          ]),
        ]),
      ]),
      se('set-calc-int', 4, 'Integration', 'Reverse differentiation and measure the area under a curve.', 'Draft', [
        ch('ch-calc-antider', 'Antiderivatives', [
          le('ls-calc-indef', 'Indefinite Integrals', 'Reverse the power rule', [
            n('m-calc-indef-n1', 'Indefinite integrals', [
              { kind: 'h2', text: 'Indefinite integrals' },
              { kind: 'p', text: 'Integration reverses differentiation. Add a constant of integration C because the derivative of a constant is zero.' },
              { kind: 'formula', text: '∫ xⁿ dx = xⁿ⁺¹/(n+1) + C   (n ≠ −1)' },
            ]),
            f('m-calc-indef-f1', 'Worked example', '∫ x² dx = x³/3 + C\n∫ 3x dx = 3x²/2 + C'),
          ]),
        ]),
        ch('ch-calc-defint', 'Definite Integrals', [
          le('ls-calc-area', 'Area Under a Curve', 'Definite integrals as area', [
            n('m-calc-area-n1', 'Definite integrals', [
              { kind: 'h2', text: 'Definite integrals' },
              { kind: 'p', text: 'The definite integral from a to b measures the signed area under the curve between those bounds.' },
              { kind: 'formula', text: '∫ₐᵇ f(x) dx = F(b) − F(a)' },
            ]),
            g('m-calc-area-g1', 'The region under y = x²', 'y = x²'),
            v('m-calc-area-v1', 'Area under a curve', 'https://www.youtube.com/embed/a2y2-r5fUjk'),
          ]),
        ]),
      ]),
    ],
  },

  algebra: {
    sets: [
      se('set-alg-basics', 1, 'Algebra Basics', 'Core notation, expressions and simplification skills.', 'Published', [
        ch('ch-alg-expr', 'Expressions', [
          le('ls-alg-expr', 'Simplifying Expressions', 'Combining like terms', [
            n('m-alg-expr-n1', 'Like terms', [
              { kind: 'h2', text: 'Simplifying expressions' },
              { kind: 'p', text: 'Combine terms with the same variable part by adding their coefficients.' },
              { kind: 'formula', text: '3x + 5x = 8x\n2a + 3b − a = a + 3b' },
            ]),
            f('m-alg-expr-f1', 'Worked example', 'Simplify 4x + 2 + 3x − 1 = 7x + 1'),
          ]),
        ]),
        ch('ch-alg-eq', 'Solving Basics', [
          le('ls-alg-solve', 'Solving Simple Equations', 'Inverse operations', [
            n('m-alg-solve-n1', 'Inverse operations', [
              { kind: 'h2', text: 'Solving equations' },
              { kind: 'p', text: 'Isolate the unknown using inverse operations: addition cancels subtraction, division cancels multiplication.' },
              { kind: 'formula', text: 'x + 4 = 10  →  x = 6' },
            ]),
            g('m-alg-solve-g1', 'Graph of y = x + 4', 'y = x + 4'),
          ]),
        ]),
      ]),
      se('set-alg-linear', 2, 'Linear Equations', 'Straight lines, slope and systems of linear equations.', 'Published', [
        ch('ch-alg-lin1', 'Linear Equations', [
          le('ls-alg-lin1', 'Two-Step Equations', 'Balancing', [
            n('m-alg-lin1-n1', 'Two-step equations', [
              { kind: 'h2', text: 'Two-step equations' },
              { kind: 'p', text: 'Undo addition or subtraction first, then multiplication or division.' },
              { kind: 'formula', text: '2x + 4 = 10 → 2x = 6 → x = 3' },
            ]),
          ]),
          le('ls-alg-lin2', 'Slope and Intercept', 'y = mx + c', [
            n('m-alg-lin2-n1', 'Slope', [
              { kind: 'h2', text: 'Slope' },
              { kind: 'p', text: 'The slope m measures steepness: rise over run between two points on the line.' },
              { kind: 'formula', text: 'm = (y₂ − y₁) / (x₂ − x₁)' },
            ]),
            g('m-alg-lin2-g1', 'Line with slope 2', 'y = 2x + 1'),
          ]),
        ]),
        ch('ch-alg-sys', 'Systems of Equations', [
          le('ls-alg-sys1', 'Substitution Method', 'Solve by substitution', [
            n('m-alg-sys1-n1', 'Substitution', [
              { kind: 'h2', text: 'Substitution' },
              { kind: 'p', text: 'Solve one equation for one variable and substitute it into the other equation.' },
            ]),
          ]),
        ]),
      ]),
      se('set-alg-quad', 3, 'Quadratic Equations', 'Parabolas, factorisation and the quadratic formula.', 'Ready', [
        ch('ch-alg-quad1', 'Quadratics', [
          le('ls-alg-quad1', 'Factorisation', 'Roots of a quadratic', [
            n('m-alg-quad1-n1', 'Factorising', [
              { kind: 'h2', text: 'Factorising quadratics' },
              { kind: 'p', text: 'Write x² + bx + c as (x + p)(x + q) where p + q = b and pq = c.' },
              { kind: 'formula', text: 'x² + 5x + 6 = (x + 2)(x + 3)' },
            ]),
          ]),
          le('ls-alg-quad2', 'Quadratic Formula', 'General solution', [
            n('m-alg-quad2-n1', 'Quadratic formula', [
              { kind: 'h2', text: 'The quadratic formula' },
              { kind: 'formula', text: 'x = (−b ± √(b² − 4ac)) / 2a' },
            ]),
            g('m-alg-quad2-g1', 'A parabola', 'y = x²'),
          ]),
        ]),
      ]),
      se('set-alg-func', 4, 'Functions', 'Inputs, outputs, graphs and function notation.', 'Draft', [
        ch('ch-alg-func1', 'Function Basics', [
          le('ls-alg-func1', 'Function Notation', 'f(x) notation', [
            n('m-alg-func1-n1', 'Function notation', [
              { kind: 'h2', text: 'Function notation' },
              { kind: 'p', text: 'f(x) names a function and shows the input variable. f(3) is the output when the input is 3.' },
              { kind: 'formula', text: 'f(x) = 2x + 1  →  f(3) = 7' },
            ]),
          ]),
        ]),
      ]),
    ],
  },

  geometry: {
    sets: [
      se('set-geo-shapes', 1, 'Shapes and Measurements', 'Angles, perimeters, areas and volumes of common shapes.', 'Published', [
        ch('ch-geo-tri', 'Triangles', [
          le('ls-geo-tri1', 'Angles in a Triangle', 'Angle sum', [
            n('m-geo-tri1-n1', 'Angle sum', [
              { kind: 'h2', text: 'Angle sum' },
              { kind: 'p', text: 'The interior angles of a triangle always add up to 180°.' },
              { kind: 'formula', text: 'A + B + C = 180°' },
            ]),
            geo('m-geo-tri1-g1', 'A triangle to explore', [{ id: 's1', kind: 'triangle', label: 'Triangle 1', color: '#2563eb', points: [[-6, -2], [-2, 3], [-1, -4]] }]),
          ]),
          le('ls-geo-tri2', 'Pythagoras', 'Right-angled triangles', [
            n('m-geo-tri2-n1', 'Pythagoras', [
              { kind: 'h2', text: 'Pythagoras' },
              { kind: 'formula', text: 'a² + b² = c²' },
            ]),
          ]),
        ]),
        ch('ch-geo-circle', 'Circles', [
          le('ls-geo-circle1', 'Circumference and Area', 'Circle formulas', [
            n('m-geo-circle1-n1', 'Circle formulas', [
              { kind: 'h2', text: 'Circles' },
              { kind: 'formula', text: 'C = 2πr\nA = πr²' },
            ]),
            v('m-geo-circle1-v1', 'Area and circumference', 'https://www.youtube.com/embed/a2y2-r5fUjk'),
          ]),
        ]),
      ]),
      se('set-geo-coord', 2, 'Coordinate Geometry', 'Distance, midpoint and plotting on the coordinate plane.', 'Ready', [
        ch('ch-geo-coord1', 'The Coordinate Plane', [
          le('ls-geo-coord1', 'Distance and Midpoint', 'Between two points', [
            n('m-geo-coord1-n1', 'Distance', [
              { kind: 'h2', text: 'Distance and midpoint' },
              { kind: 'formula', text: 'd = √((x₂ − x₁)² + (y₂ − y₁)²)\nM = ((x₁+x₂)/2, (y₁+y₂)/2)' },
            ]),
            g('m-geo-coord1-g1', 'Points A and B', 'y = x + 1', [
              { id: 'p1', x: 1, y: 2, label: 'A', color: '#2563eb' },
              { id: 'p2', x: 5, y: 5, label: 'B', color: '#f59e0b' },
            ]),
          ]),
        ]),
      ]),
      se('set-geo-trans', 3, 'Reflection and Rotation', 'Transformations of shapes on the plane.', 'Published', [
        ch('ch-geo-trans1', 'Transformations', [
          le('ls-geo-trans1', 'Reflection', 'Mirror lines', [
            n('m-geo-trans1-n1', 'Reflection', [
              { kind: 'h2', text: 'Reflection' },
              { kind: 'ul', text: 'In the x-axis: (x, y) → (x, −y)' },
              { kind: 'ul', text: 'In the y-axis: (x, y) → (−x, y)' },
            ]),
            geo('m-geo-trans1-g1', 'A triangle and its reflection', [
              { id: 's1', kind: 'triangle', label: 'Original', color: '#2563eb', points: [[-7, -1], [-4, 3], [-3, -3]] },
              { id: 's2', kind: 'triangle', label: 'Reflected', color: '#10b981', points: [[1, -1], [4, 3], [5, -3]] },
            ]),
          ]),
          le('ls-geo-trans2', 'Rotation', 'Turns about a point', [
            n('m-geo-trans2-n1', 'Rotation', [
              { kind: 'h2', text: 'Rotation' },
              { kind: 'ul', text: '90° about origin: (x, y) → (−y, x)' },
              { kind: 'ul', text: '180° about origin: (x, y) → (−x, −y)' },
            ]),
          ]),
        ]),
      ]),
      se('set-geo-adv', 4, 'Advanced Constructions', 'Constructions with compass and straight edge, and proof.', 'Draft', [
        ch('ch-geo-adv1', 'Constructions', [
          le('ls-geo-adv1', 'Constructing Perpendiculars', 'Compass constructions', [
            n('m-geo-adv1-n1', 'Perpendiculars', [
              { kind: 'h2', text: 'Perpendicular bisectors' },
              { kind: 'p', text: 'The perpendicular bisector of a segment passes through its midpoint at a right angle.' },
            ]),
          ]),
        ]),
      ]),
    ],
  },

  statistics: {
    sets: [
      se('set-stat-basics', 1, 'Data Basics', 'Populations, samples and types of data.', 'Published', [
        ch('ch-stat-collect', 'Collecting Data', [
          le('ls-stat-sampling', 'Sampling', 'Choosing a sample', [
            n('m-stat-sampling-n1', 'Sampling', [
              { kind: 'h2', text: 'Sampling' },
              { kind: 'p', text: 'A good sample fairly represents the whole population.' },
              { kind: 'ul', text: 'Random sampling' },
              { kind: 'ul', text: 'Systematic sampling' },
            ]),
          ]),
        ]),
      ]),
      se('set-stat-mean', 2, 'Mean, Median and Mode', 'Averages and measures of central tendency.', 'Ready', [
        ch('ch-stat-avg', 'Averages', [
          le('ls-stat-mean1', 'Mean, Median and Mode', 'Measures of centre', [
            n('m-stat-mean1-n1', 'Averages', [
              { kind: 'h2', text: 'Averages' },
              { kind: 'p', text: 'The mean is the total divided by the count, the median is the middle value, and the mode is the most frequent.' },
              { kind: 'formula', text: 'Mean = Σx / n' },
            ]),
            f('m-stat-mean1-f1', 'Worked example', 'Data: 4, 8, 12, 16\nMean = 40 / 4 = 10'),
          ]),
        ]),
      ]),
      se('set-stat-viz', 3, 'Data Visualisation', 'Bar charts, line graphs, pie charts and histograms.', 'Published', [
        ch('ch-stat-charts', 'Charts', [
          le('ls-stat-chart1', 'Reading Charts', 'Types of graphs', [
            n('m-stat-chart1-n1', 'Charts', [
              { kind: 'h2', text: 'Charts' },
              { kind: 'p', text: 'Bar charts compare categories, line graphs show trends and pie charts show proportions.' },
            ]),
          ]),
        ]),
      ]),
      se('set-stat-dist', 4, 'Distributions', 'Spread, range and the shape of data.', 'Draft', [
        ch('ch-stat-dist1', 'Spread', [
          le('ls-stat-range', 'Range and Spread', 'How data varies', [
            n('m-stat-range-n1', 'Range', [
              { kind: 'h2', text: 'Range' },
              { kind: 'p', text: 'The range is the difference between the largest and smallest values in a data set.' },
              { kind: 'formula', text: 'Range = max − min' },
            ]),
          ]),
        ]),
      ]),
    ],
  },

  probability: {
    sets: [
      se('set-prob-basics', 1, 'Basic Probability', 'Chance, sample spaces and simple outcomes.', 'Published', [
        ch('ch-prob-basics1', 'Probability Basics', [
          le('ls-prob-basics1', 'Probability of Simple Events', 'Favourable over total', [
            n('m-prob-basics1-n1', 'Probability', [
              { kind: 'h2', text: 'Probability' },
              { kind: 'p', text: 'Probability is a number between 0 and 1 describing how likely an event is.' },
              { kind: 'formula', text: 'P(E) = favourable outcomes / total outcomes' },
            ]),
            v('m-prob-basics1-v1', 'Dice outcomes', 'https://www.youtube.com/embed/ScMzIvxBSi4'),
          ]),
        ]),
      ]),
      se('set-prob-events', 2, 'Events and Outcomes', 'Compound events and the addition rule.', 'Ready', [
        ch('ch-prob-events1', 'Compound Events', [
          le('ls-prob-events1', 'Independent Events', 'Multiplication rule', [
            n('m-prob-events1-n1', 'Independent events', [
              { kind: 'h2', text: 'Independent events' },
              { kind: 'p', text: 'For independent events, multiply the probabilities.' },
              { kind: 'formula', text: 'P(A and B) = P(A) × P(B)' },
            ]),
          ]),
        ]),
      ]),
      se('set-prob-cond', 3, 'Conditional Probability', 'Probability given prior information.', 'Published', [
        ch('ch-prob-cond1', 'Conditional Probability', [
          le('ls-prob-cond1', 'Conditional Probability', 'Given an event', [
            n('m-prob-cond1-n1', 'Conditional probability', [
              { kind: 'h2', text: 'Conditional probability' },
              { kind: 'p', text: 'P(A | B) is the probability of A given that B has happened.' },
              { kind: 'formula', text: 'P(A | B) = P(A and B) / P(B)' },
            ]),
          ]),
        ]),
      ]),
      se('set-prob-dist', 4, 'Probability Distributions', 'Random variables and expected values.', 'Draft', [
        ch('ch-prob-dist1', 'Distributions', [
          le('ls-prob-dist1', 'Expected Value', 'Long-run average', [
            n('m-prob-dist1-n1', 'Expected value', [
              { kind: 'h2', text: 'Expected value' },
              { kind: 'p', text: 'The expected value weights each outcome by its probability.' },
              { kind: 'formula', text: 'E(X) = Σ x·P(X = x)' },
            ]),
          ]),
        ]),
      ]),
    ],
  },
};

export function setsForCourse(courseId) {
  const entry = sampleCourseSets[courseId];
  if (!entry) return [];
  return entry.sets;
}
