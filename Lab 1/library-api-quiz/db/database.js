const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const deasync = require('deasync');

const dbFile = path.join(__dirname, 'library.db');
const database = new sqlite3.Database(dbFile);

database.serialize(() => {
  database.run('PRAGMA foreign_keys = ON');
});

const db = {
  prepare: (sql) => {
    return {
      all: (params = []) => {
        const p = Array.isArray(params) ? params : [params];
        let res, done = false;
        database.all(sql, p, (err, rows) => { res = rows; done = true; });
        while(!done) deasync.runLoopOnce();
        return res || [];
      },
      get: (params = []) => {
        const p = Array.isArray(params) ? params : [params];
        let res, done = false;
        database.get(sql, p, (err, row) => { res = row; done = true; });
        while(!done) deasync.runLoopOnce();
        return res;
      },
      run: (...params) => {
        let info = {}, done = false;
        database.run(sql, params, function(err) {
          if (!err) {
            info.lastInsertRowid = this.lastID;
            info.changes = this.changes;
          }
          done = true;
        });
        while(!done) deasync.runLoopOnce();
        return info;
      }
    };
  },
  exec: (sql) => {
    let done = false;
    database.exec(sql, () => { done = true; });
    while(!done) deasync.runLoopOnce();
  }
};

module.exports = db;