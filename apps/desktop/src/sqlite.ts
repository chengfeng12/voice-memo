import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

/**
 * 桌面端本地 SQLite 数据库
 * 用于离线缓存会话数据
 */
class LocalDB {
  private db: Database.Database

  constructor() {
    const dbPath = path.join(app.getPath('userData'), 'voice-memo-local.db')
    this.db = new Database(dbPath)
    this.init()
  }

  private init() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS cached_sessions (
        id TEXT PRIMARY KEY,
        title TEXT DEFAULT '',
        sentence_count INTEGER DEFAULT 0,
        duration_ms INTEGER DEFAULT 0,
        status TEXT DEFAULT 'ended',
        data TEXT NOT NULL,
        synced_at TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      )
    `)
  }

  saveSession(id: string, data: string) {
    const stmt = this.db.prepare(`
      INSERT INTO cached_sessions (id, data)
      VALUES (?, ?)
      ON CONFLICT(id) DO UPDATE SET data = excluded.data, synced_at = datetime('now')
    `)
    stmt.run(id, data)
  }

  getSession(id: string): string | null {
    const row = this.db.prepare('SELECT data FROM cached_sessions WHERE id = ?').get(id) as { data: string } | undefined
    return row?.data || null
  }

  getAllSessions(): Array<{ id: string; title: string; sentence_count: number; duration_ms: number; status: string; created_at: string }> {
    return this.db.prepare(`
      SELECT id, title, sentence_count, duration_ms, status, created_at
      FROM cached_sessions
      ORDER BY created_at DESC
    `).all() as Array<{ id: string; title: string; sentence_count: number; duration_ms: number; status: string; created_at: string }>
  }

  deleteSession(id: string) {
    this.db.prepare('DELETE FROM cached_sessions WHERE id = ?').run(id)
  }

  close() {
    this.db.close()
  }
}

export const localDB = new LocalDB()
