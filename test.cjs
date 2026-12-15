const test = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");

const {
  collect,
  start,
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
} = require("./src/engine");

const {
  setup,
  save,
  load,
  recent,
  bestScore,
} = require("./src/store");

const fixed = () => 0.999;

function choose(game, indices) {
  return indices.reduce((g, i) => take(g, i), game);
}

function loss() {
  return choose(
    start(2, fixed),
    [0, 1, 3, 4, 6, 7, 9]
  );
}

test("01 - Arada farklı tür olsa da üçlü silinir", () => {
  assert.deepEqual(collect([0, 1, 0], 0), {
    matched: true,
    tray: [1],
  });
});

test("02 - İki nesne silinmez", () => {
  assert.deepEqual(collect([2], 2).tray, [2, 2]);
});

test("03 - Yedinci kutuda eşleşme yapılabilir", () => {
  const g = choose(
    start(2, fixed),
    [0, 1, 3, 4, 6, 7, 2]
  );

  assert.equal(g.status, "play");
  assert.deepEqual(g.tray, [2, 2, 3, 3]);
});

test("04 - Yedinci kutuda eşleşme yoksa kayıp", () => {
  assert.equal(loss().status, "lost");
});

test("05 - Biten turda dokunma engellenir", () => {
  const g = loss();
  assert.equal(take(g, 2), g);
});

test("06 - Üst nesne kalkınca alt katman açılır", () => {
  const g = start(3, fixed);
  const n = take(g, 0);

  assert.deepEqual(n.stacks[0], [2]);
  assert.equal(n.tray[0], 5);
  assert.equal(g.stacks[0].length, 2);
});

test("07 - Boş hücreye dokunmak hamle değildir", () => {
  const g = take(start(1), 0);
  assert.equal(take(g, 0), g);
});

test("08 - Geri alma puanı da geri alır", () => {
  const g = undo(
    choose(start(1, fixed), [0, 1, 2])
  );

  assert.equal(g.score, 0);
  assert.deepEqual(g.tray, [0, 0]);
});

test("09 - Seri eşleşme puanı", () => {
  const g = choose(
    start(1, fixed),
    [0, 1, 3, 4, 2, 5]
  );

  assert.equal(g.score, 225);
});

test("10 - İkinci şans yalnızca bir kez kullanılır", () => {
  const g = revive(loss());

  assert.equal(g.tray.length, 4);

  const n = choose(g, [6, 7, 9]);

  assert.equal(n.status, "lost");
  assert.equal(revive(n), n);
});

test("11 - Son kutuda güvenli ipucu", () => {
  const g = choose(
    start(2, fixed),
    [0, 1, 3, 4, 6, 7]
  );

  assert.equal(hint(g), 2);
});

test("12 - Karıştırma nesne kaybettirmez", () => {
  const g = start(4);

  assert.deepEqual(
    mix(g).stacks.flat().sort(),
    g.stacks.flat().sort()
  );
});

test("13 - Mıknatısla son üçlü tamamlanır", () => {
  const g = magnet(
    choose(start(1, fixed), [0, 1, 2, 3, 4, 5, 6])
  );

  assert.equal(g.status, "won");
  assert.equal(stars(g), 1);
});

test("14 - Günlük ödül aynı gün tekrarlanmaz", () => {
  const p = daily(initial(), "Pazar");

  assert.equal(daily(p, "Pazar").coins, 45);
});

test("15 - Kazanılan bölüm sonraki bölümü açar", () => {
  const g = choose(
    start(1, fixed),
    [0, 1, 2, 3, 4, 5, 6, 7, 8]
  );

  const p = settle(initial(), g);

  assert.equal(p.open, 2);
  assert.equal(p.coins, 60);
  assert.equal(p.active, null);
});

test("16 - 300 rastgele oyun kurulumu çözülebilir", () => {
  for (let n = 0; n < 50; n++) {
    for (let level = 1; level <= 6; level++) {
      let g = start(level);

      while (g.status === "play") {
        const depth = Math.max(
          ...g.stacks.map(s => s.length)
        );

        const id = g.stacks
          .find(s => s.length === depth)
          .at(-1);

        const indices = g.stacks.flatMap(
          (s, i) =>
            s.length === depth && s.at(-1) === id
              ? [i]
              : []
        );

        assert.equal(indices.length, 3);

        g = choose(g, indices);
      }

      assert.equal(g.status, "won");
    }
  }
});

async function memory() {
  const c = new DatabaseSync(":memory:");

  const db = {
    execAsync: async s => c.exec(s),

    runAsync: async (s, ...p) =>
      c.prepare(s).run(...p),

    getFirstAsync: async (s, ...p) =>
      c.prepare(s).get(...p),

    getAllAsync: async (s, ...p) =>
      c.prepare(s).all(...p),

    withTransactionAsync: async fn => {
      c.exec("BEGIN");

      try {
        await fn();
        c.exec("COMMIT");
      } catch (e) {
        c.exec("ROLLBACK");
        throw e;
      }
    },

    close: () => c.close(),
  };

  await setup(db);

  return db;
}

test("17 - SQLite yarım kalan oyunu geri yükler", async () => {
  const db = await memory();

  try {
    const p = {
      ...initial(),
      active: take(start(3), 0),
    };

    await save(db, p);

    assert.deepEqual(await load(db), p);
  } finally {
    db.close();
  }
});

test("18 - Kaybedilen turun puanı rekora yazılmaz", async () => {
  const db = await memory();

  try {
    await save(db, initial(), {
      level: 1,
      score: 300,
      stars: 3,
    });

    await save(db, initial(), {
      level: 1,
      score: 350,
      stars: 0,
    });

    assert.equal((await recent(db)).length, 2);
    assert.equal(await bestScore(db, 1), 300);
  } finally {
    db.close();
  }
});