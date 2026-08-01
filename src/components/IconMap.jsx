export const courseIconMap = {
  algebra: 'function',
  geometry: 'shapes',
  calculus: 'sigma',
  statistics: 'chart',
  probability: 'dices',
};

export function courseColorIndex(id) {
  return ['algebra', 'geometry', 'calculus', 'statistics', 'probability'].indexOf(id);
}
