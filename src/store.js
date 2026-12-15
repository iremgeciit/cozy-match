const { initial } = require("./engine");

async function setup(db) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK(id=1),
      body TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS history (
      id INTEGER PRIMARY KEY,
      level INTEGER,
      score INTEGER,
      stars INTEGER,
      played TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

async function load(db) {
  const row = await db.getFirstAsync(
    "SELECT body FROM profile WHERE id=1"
  );

  return row ? JSON.parse(row.body) : initial();
}

async function save(db, profile, result = null) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      "INSERT OR REPLACE INTO profile(id,body) VALUES(1,?)",
      JSON.stringify(profile)
    );

    if (result) {
      await db.runAsync(
        "INSERT INTO history(level,score,stars) VALUES(?,?,?)",
        result.level,
        result.score,
        result.stars
      );
    }
  });
}

async function recent(db) {
  return await db.getAllAsync(
    "SELECT * FROM history ORDER BY id DESC LIMIT 10"
  );
}

async function bestScore(db, level) {
  const row = await db.getFirstAsync(
    "SELECT MAX(score) AS score FROM history WHERE level=? AND stars>0",
    level
  );

  return row?.score || 0;
}

module.exports = {
  setup,
  load,
  save,
  recent,
  bestScore,
};