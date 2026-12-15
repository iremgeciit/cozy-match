const names = [
  "Ayıcık", "Kakao", "Çilek",
  "Kulaklık", "Yıldız", "Bitki",
  "Kitap", "Çörek", "Yumak",
];

const levels = [
  [3, 1],
  [4, 1],
  [3, 2],
  [4, 2],
  [5, 2],
  [5, 3],
];

function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function start(level, random = Math.random) {
  const [kinds, depth] = levels[level - 1];
  const stacks = Array.from(
    { length: kinds * 3 }, () => []
  );

  for (let z = 0; z < depth; z++) {
    const ids = Array.from(
      { length: kinds },
      (_, i) => (level - 1 + z * kinds + i) % names.length
    );

    const layer = shuffle(
      ids.flatMap(id => [id, id, id]),
      random
    );

    layer.forEach((id, i) => stacks[i].push(id));
  }

  return {
    level,
    stacks,
    tray: [],
    score: 0,
    chain: 0,
    peak: 0,
    status: "play",
    past: [],
    used: 0,
    continued: false,
  };
}

function collect(tray, id) {
  const next = [...tray, id];
  const matched = next.filter(x => x === id).length === 3;

  return {
    tray: matched ? next.filter(x => x !== id) : next,
    matched,
  };
}

function snapshot(g) {
  const { stacks, tray, score, chain, peak } = g;
  return { stacks, tray, score, chain, peak };
}

function take(g, i) {
  if (g.status !== "play" || !g.stacks[i]?.length) {
    return g;
  }

  const id = g.stacks[i].at(-1);

  const stacks = g.stacks.map(
    (s, j) => i === j ? s.slice(0, -1) : s
  );

  const { tray, matched } = collect(g.tray, id);
  const chain = matched ? g.chain + 1 : 0;
  const score = g.score + (matched ? 100 + 25 * (chain - 1) : 0);

  const won = stacks.every(s => !s.length) && !tray.length;
  const status = won ? "won" : tray.length >= 7 ? "lost" : "play";

  return {
    ...g,
    stacks,
    tray,
    chain,
    score,
    status,
    peak: Math.max(g.peak, tray.length),
    past: [...g.past.slice(-2), snapshot(g)],
  };
}

function undo(g) {
  if (g.status !== "play" || !g.past.length) return g;

  return {
    ...g,
    ...g.past.at(-1),
    past: g.past.slice(0, -1),
    used: g.used + 1,
  };
}

function revive(g) {
  if (g.status !== "lost" || g.continued || !g.past.length) {
    return g;
  }

  return {
    ...g,
    ...g.past[0],
    past: [],
    continued: true,
    status: "play",
    used: g.used + 1,
  };
}

function hint(g) {
  const visible = g.stacks.map(s => s.at(-1));
  const count = (arr, x) => arr.filter(y => y === x).length;

  let best = -1;
  let weight = -1;

  visible.forEach((x, i) => {
    if (x === undefined) return;

    const have = count(g.tray, x);

    if (g.tray.length === 6 && have < 2) return;

    const w = (have + count(visible, x) >= 3 ? 10 : 0) + have;

    if (w > weight) {
      best = i;
      weight = w;
    }
  });

  return best;
}

function mix(g, random = Math.random) {
  if (g.status !== "play") return g;

  const tops = shuffle(
    g.stacks.filter(s => s.length).map(s => s.at(-1)),
    random
  );

  const stacks = g.stacks.map(s =>
    s.length ? [...s.slice(0, -1), tops.pop()] : s
  );

  return {
    ...g,
    stacks,
    past: [],
    used: g.used + 1,
  };
}

function magnet(g) {
  if (g.status !== "play" || !g.tray.length) return g;

  const id = g.tray[0];
  let need = 3 - g.tray.filter(x => x === id).length;

  const stacks = g.stacks.map(s =>
    s.filter(x => {
      if (x === id && need > 0) {
        need--;
        return false;
      }
      return true;
    })
  );

  if (need) return g;

  const tray = g.tray.filter(x => x !== id);
  const won = !tray.length && stacks.every(s => !s.length);

  return {
    ...g,
    stacks,
    tray,
    status: won ? "won" : "play",
    score: g.score + 100,
    chain: 0,
    used: g.used + 1,
    past: [],
  };
}

function stars(g) {
  return g.status !== "won"
    ? 0
    : g.used
    ? 1
    : g.peak <= 4
    ? 3
    : 2;
}

function initial() {
  return {
    active: null,
    coins: 30,
    lives: 3,
    open: 1,
    best: {},
    lastDay: "",
    nickname: "",
  };
}

function daily(p, date) {
  if (p.lastDay === date) return p;

  return {
    ...p,
    coins: p.coins + 15,
    lives: 3,
    lastDay: date,
  };
}

function settle(p, g) {
  if (g.status !== "won") {
    return { ...p, active: g };
  }

  const best = {
    ...p.best,
    [g.level]: Math.max(p.best[g.level] || 0, stars(g)),
  };

  return {
    ...p,
    active: null,
    coins: p.coins + 10 * stars(g),
    open: Math.max(p.open, Math.min(levels.length, g.level + 1)),
    best,
  };
}

module.exports = {
  names,
  levels,
  shuffle,
  start,
  collect,
  take,
  undo,
  revive,
  hint,
  mix,
  magnet,
  stars,
  initial,
  daily,
  settle,
};