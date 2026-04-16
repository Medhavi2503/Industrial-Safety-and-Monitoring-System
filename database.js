const Database = require('better-sqlite3');
const db = new Database('safeguard.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS sensors (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    zone      TEXT    NOT NULL,
    type      TEXT    NOT NULL,
    value     REAL    NOT NULL,
    unit      TEXT,
    timestamp TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS alerts (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    zone       TEXT    NOT NULL,
    sensor     TEXT    NOT NULL,
    value      REAL    NOT NULL,
    severity   TEXT    NOT NULL,
    message    TEXT,
    resolved   INTEGER DEFAULT 0,
    timestamp  TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS workers (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    zone        TEXT    NOT NULL,
    ppe_helmet  INTEGER DEFAULT 1,
    ppe_vest    INTEGER DEFAULT 1,
    ppe_gloves  INTEGER DEFAULT 1,
    status      TEXT    DEFAULT 'SAFE'
  );
`);

const count = db.prepare('SELECT COUNT(*) as c FROM workers').get().c;
if (count === 0) {
  const add = db.prepare(`
    INSERT INTO workers (name, zone, ppe_helmet, ppe_vest, ppe_gloves, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  add.run('Rajan M.',  'Zone A', 1, 1, 1, 'SAFE');
  add.run('Priya K.',  'Zone B', 1, 0, 1, 'AT RISK');
  add.run('Arjun S.',  'Zone C', 1, 1, 0, 'CAUTION');
  add.run('Neha R.',   'Zone D', 1, 1, 1, 'SAFE');
  add.run('Vikram T.', 'Zone A', 1, 1, 1, 'SAFE');
  console.log('[DB] Workers seeded.');
}

console.log('[DB] Database ready.');
module.exports = db;