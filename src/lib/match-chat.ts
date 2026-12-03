import type { DatabaseSync } from "node:sqlite";

export const CHAT_NAME_MAX = 24;
export const CHAT_MESSAGE_MAX = 280;
const RETENTION_MS = 24 * 60 * 60 * 1000;
const CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

export interface ChatPost {
  name: string;
  text: string;
}

export interface ChatMessage extends ChatPost {
  id: number;
  createdAt: number;
  own: boolean;
}

export function parseChatPost(value: unknown): ChatPost | null {
  if (typeof value !== "object" || value === null || !("name" in value) || !("text" in value)) return null;
  if (typeof value.name !== "string" || typeof value.text !== "string") return null;
  const name = value.name.trim().normalize("NFC");
  const text = value.text.trim().normalize("NFC");
  const control = /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u;
  if (!name || !text || name.length > CHAT_NAME_MAX || text.length > CHAT_MESSAGE_MAX
    || control.test(name) || control.test(text)) return null;
  return { name, text };
}

export function createChatStore(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS match_chat (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room TEXT NOT NULL,
      guest TEXT NOT NULL,
      name TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS match_chat_room_time ON match_chat(room, created_at, id);
    CREATE INDEX IF NOT EXISTS match_chat_guest_time ON match_chat(guest, created_at);
    CREATE INDEX IF NOT EXISTS match_chat_time ON match_chat(created_at);
  `);
  const latest = db.prepare(`
    SELECT id, name, text, created_at AS createdAt, (guest = ?) AS own
    FROM match_chat WHERE room = ? AND created_at > ?
    ORDER BY created_at DESC, id DESC LIMIT 50
  `);
  const insert = db.prepare(`
    INSERT INTO match_chat (room, guest, name, text, created_at)
    SELECT ?, ?, ?, ?, ?
    WHERE NOT EXISTS (SELECT 1 FROM match_chat WHERE guest = ? AND created_at > ?)
    AND (SELECT COUNT(*) FROM match_chat WHERE room = ? AND created_at > ?) < 30
    RETURNING id, name, text, created_at AS createdAt
  `);
  const purge = db.prepare("DELETE FROM match_chat WHERE created_at <= ?");
  let lastCleanup = -Infinity;

  return {
    list(room: string, now: number, guest: string): ChatMessage[] {
      const rows = latest.all(guest, room, now - RETENTION_MS) as unknown as (ChatPost & {
        id: number;
        createdAt: number;
        own: number;
      })[];
      return rows.reverse().map((row) => ({ ...row, own: row.own === 1 }));
    },
    send(room: string, guest: string, post: ChatPost, now: number): ChatMessage | null {
      if (now - lastCleanup >= CLEANUP_INTERVAL_MS) {
        purge.run(now - RETENTION_MS);
        lastCleanup = now;
      }
      const row = insert.get(room, guest, post.name, post.text, now,
        guest, now - 3000, room, now - 10_000) as unknown as Omit<ChatMessage, "own"> | undefined;
      return row ? { ...row, own: true } : null;
    },
  };
}
