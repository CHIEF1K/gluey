import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createChatStore } from "./match-chat.ts";
import { cacheDirectory } from "./sportsbite/store.ts";

let store: ReturnType<typeof createChatStore> | undefined;

export function getChatStore() {
  if (store) return store;
  mkdirSync(cacheDirectory, { recursive: true });
  const db = new DatabaseSync(join(cacheDirectory, "chat.sqlite"));
  try {
    db.exec("PRAGMA busy_timeout = 2500; PRAGMA journal_mode = WAL;");
    store = createChatStore(db);
    return store;
  } catch (error) {
    db.close();
    throw error;
  }
}
