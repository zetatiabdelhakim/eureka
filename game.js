// game.js: pure game logic, no page code.
export const EXAMPLES = 6;
export const PROOFS = 3;
export const TEAM_KEYS = { 2: ["KeyS", "KeyL"], 3: ["KeyS", "KeyG", "KeyL"], 4: ["KeyS", "KeyF", "KeyJ", "KeyL"] };

// 6 points while only the first example is there, 1 point once all six are shown.
export const pointsAt = examplesShown => EXAMPLES + 1 - examplesShown;

// Right: the team that pressed gets the points. Wrong: every other team gets them.
export const award = (scores, team, points, isRight) =>
  scores.map((score, i) => ((i === team) === isRight ? score + points : score));

export const leaders = scores =>
  scores.flatMap((score, i) => (score === Math.max(...scores) ? [i] : []));

export function shuffle(list, rng = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// A proof is stored as [input, right answer, wrong, wrong]. Numbers are shown in order, words are shuffled.
export function question([input, right, ...wrong], rng = Math.random) {
  const all = [right, ...wrong];
  const options = all.every(o => /^\d+$/.test(o)) ? [...all].sort((a, b) => a - b) : shuffle(all, rng);
  return { input, options, rightIndex: options.indexOf(right) };
}

// Picks machines nobody has seen yet, and starts again only when they run out.
// Two machines in a row never share a category while there is another choice.
export function pickMachines(all, { count, maxLevel, seen = [], rng = Math.random }) {
  const allowed = all.filter(m => m.level <= maxLevel);
  const isNew = m => !seen.includes(m.id);
  const pool = [...shuffle(allowed.filter(isNew), rng), ...shuffle(allowed.filter(m => !isNew(m)), rng)]
    .slice(0, count);
  const picked = [];
  while (pool.length) {
    const next = pool.findIndex(m => m.category !== picked.at(-1)?.category);
    picked.push(...pool.splice(Math.max(next, 0), 1));
  }
  return picked;
}
