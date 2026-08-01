export const formulaLibraryData = [
  {
    category: 'Algebra',
    icon: 'algebra',
    items: [
      { name: 'Quadratic formula', formula: 'x = (-b ± √(b² - 4ac)) / 2a', example: 'x² - 5x + 6 = 0 → x = 2 or x = 3' },
      { name: 'Expanding (a + b)²', formula: '(a + b)² = a² + 2ab + b²', example: '(x + 3)² = x² + 6x + 9' },
      { name: 'Difference of squares', formula: 'a² - b² = (a - b)(a + b)', example: 'x² - 9 = (x - 3)(x + 3)' },
      { name: 'Slope of a line', formula: 'm = (y₂ - y₁) / (x₂ - x₁)', example: '(1, 2) to (5, 6) → m = 1' },
    ],
  },
  {
    category: 'Geometry',
    icon: 'geometry',
    items: [
      { name: 'Area of a circle', formula: 'A = πr²', example: 'r = 7 → A ≈ 153.9' },
      { name: 'Circumference', formula: 'C = 2πr', example: 'r = 7 → C ≈ 44.0' },
      { name: 'Distance between points', formula: 'd = √((x₂ - x₁)² + (y₂ - y₁)²)', example: '(1, 2) to (4, 6) → d = 5' },
      { name: 'Midpoint', formula: 'M = ((x₁ + x₂)/2, (y₁ + y₂)/2)', example: '(1, 2) and (5, 6) → (3, 4)' },
      { name: 'Pythagoras', formula: 'a² + b² = c²', example: '3, 4 → c = 5' },
    ],
  },
  {
    category: 'Calculus',
    icon: 'calculus',
    items: [
      { name: 'Power rule', formula: 'd/dx (xⁿ) = n·xⁿ⁻¹', example: 'd/dx (x³) = 3x²' },
      { name: 'Derivative of a sum', formula: 'd/dx (u + v) = u′ + v′', example: 'd/dx (x² + x) = 2x + 1' },
      { name: 'Derivative of a constant', formula: 'd/dx (c) = 0', example: 'd/dx (7) = 0' },
    ],
  },
  {
    category: 'Statistics',
    icon: 'statistics',
    items: [
      { name: 'Mean', formula: 'Mean = Σx / n', example: '4, 8, 12 → 24/3 = 8' },
      { name: 'Median', formula: 'Middle value of ordered data', example: '3, 7, 9 → 7' },
      { name: 'Mode', formula: 'Most frequent value', example: '1, 2, 2, 3 → 2' },
    ],
  },
  {
    category: 'Probability',
    icon: 'probability',
    items: [
      { name: 'Probability of an event', formula: 'P(E) = favourable / total', example: 'Rolling a 6 → 1/6' },
      { name: 'Independent events', formula: 'P(A and B) = P(A) × P(B)', example: 'Two heads → 1/2 × 1/2 = 1/4' },
      { name: 'Complement', formula: 'P(not A) = 1 - P(A)', example: 'Not rolling a 6 → 5/6' },
    ],
  },
];
