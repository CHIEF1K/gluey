import assert from "node:assert/strict";
import { test } from "node:test";
import { DatabaseSync } from "node:sqlite";
import { createChatStore, parseChatPost } from "../src/lib/match-chat.ts";

test("chat messages are isolated by match and expire after 24 hours", () => {
  const db = new DatabaseSync(":memory:");
  try {
    const store = createChatStore(db);
    const post = store.send("match-a", "guest-1", { name: "Jamie", text: "Game on!" }, 0);
    assert.ok(post);
    assert.deepEqual(store.list("match-a", 0, "guest-1"), [post]);
    assert.deepEqual(store.list("match-a", 0, "guest-2"), [{ ...post, own: false }]);
    assert.deepEqual(store.list("match-b", 0, "guest-1"), []);
    assert.deepEqual(store.list("match-a", 24 * 60 * 60 * 1000, "guest-1"), []);
  } finally {
    db.close();
  }
});

test("the same guest must wait between posts across rooms", () => {
  const db = new DatabaseSync(":memory:");
  try {
    const store = createChatStore(db);
    const payload = { name: "Jamie", text: "Game on!" };
    assert.ok(store.send("a", "guest-1", payload, 10_000));
    assert.equal(store.send("b", "guest-1", payload, 11_000), null);
    assert.ok(store.send("b", "guest-2", payload, 11_000));
    assert.ok(store.send("b", "guest-1", payload, 13_000));
  } finally {
    db.close();
  }
});

test("chat input trims plain text and rejects empty or overlong messages", () => {
  assert.deepEqual(parseChatPost({ name: "  Jamie ", text: "  Nice save! " }), { name: "Jamie", text: "Nice save!" });
  assert.equal(parseChatPost({ name: "Jamie", text: " " }), null);
  assert.equal(parseChatPost({ name: "Jamie", text: "x".repeat(281) }), null);
});

test("message sounds ignore chat history and the viewer's own posts", async () => {
  const { chatUpdate } = await import("../src/lib/chat-controls.ts");
  const other = { id: 1, name: "Jamie", text: "Hi", createdAt: 0, own: false };
  const mine = { ...other, id: 2, own: true };
  const next = { ...other, id: 3 };
  assert.deepEqual(chatUpdate(null, [other]), { cursor: 1, incoming: false });
  assert.deepEqual(chatUpdate(1, [other, mine]), { cursor: 2, incoming: false });
  assert.deepEqual(chatUpdate(2, [mine, next]), { cursor: 3, incoming: true });
  assert.deepEqual(chatUpdate(3, [mine, next]), { cursor: 3, incoming: false });
});

test("emoji insertion replaces the selection and respects the message limit", async () => {
  const { insertChatEmoji } = await import("../src/lib/chat-controls.ts");
  assert.deepEqual(insertChatEmoji("Great shot", "🔥", 6, 10), { text: "Great 🔥", cursor: 8 });
  assert.equal(insertChatEmoji("x".repeat(279), "🔥", 279, 279), null);
});
