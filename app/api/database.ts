import path from 'path';

let _db: any = undefined;

export function db() {
    if (_db) {
        console.log('[db] reusing existing connection');
        return _db;
    }
    try {
        // lazy require to avoid bundler/build-time native module load
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const Database = require('better-sqlite3');
        const dbPath = path.join(process.cwd(), 'database.db');
        _db = new Database(dbPath);
        _db.exec('PRAGMA foreign_keys = ON;');
        console.log('[db] opened', dbPath);
        return _db;
    } catch (err) {
        console.error('[db] failed to open:', err);
        throw err;
    }
}

export function isDbConnected() {
    return !!_db;
}

export function closeDb() {
    if (_db) {
        _db.close();
        _db = undefined;
    }
}