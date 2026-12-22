import test from "node:test";
import assert from "node:assert/strict";

const storage = new Map();
globalThis.window = globalThis;
globalThis.localStorage = {
  getItem(key) {
    return storage.has(key) ? storage.get(key) : null;
  },
  setItem(key, value) {
    storage.set(key, String(value));
  },
  removeItem(key) {
    storage.delete(key);
  },
  clear() {
    storage.clear();
  },
};

const { getConversationThreads, syncStoredMessages } = await import(
  "./messageStore.js"
);

test("message threads keep the other participant's populated username", () => {
  localStorage.clear();
  syncStoredMessages([
    {
      _id: "m1",
      message: "hello",
      senderId: { _id: "u-partner", name: "Sara Ali" },
      receiverId: { _id: "u-me", name: "My Name" },
      createdAt: "2026-01-01T10:00:00.000Z",
    },
    {
      _id: "m2",
      message: "hi",
      senderId: { _id: "u-me", name: "My Name" },
      receiverId: { _id: "u-partner", name: "Sara Ali" },
      createdAt: "2026-01-01T10:01:00.000Z",
    },
  ]);

  const threads = getConversationThreads("u-me");
  assert.equal(threads.length, 1);
  assert.equal(threads[0].partnerId, "u-partner");
  assert.equal(threads[0].partnerName, "Sara Ali");
  assert.equal(threads[0].messages.length, 2);
  assert.notEqual(threads[0].partnerName, "My Name");
});

test("messages without participant names still group by partner id", () => {
  localStorage.clear();
  syncStoredMessages([
    {
      _id: "m3",
      message: "hey",
      senderId: "u-partner",
      receiverId: "u-me",
      createdAt: "2026-01-01T10:02:00.000Z",
    },
  ]);

  const threads = getConversationThreads("u-me");
  assert.equal(threads.length, 1);
  assert.equal(threads[0].partnerId, "u-partner");
  assert.equal(threads[0].partnerName, "");
});
