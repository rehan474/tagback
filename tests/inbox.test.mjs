import assert from "node:assert/strict";
import { test } from "node:test";
import { summarizeInbox } from "../src/app/workspace/summarize-inbox.ts";

test("folder selection preserves order and counts only active unread messages per tag", () => {
  const messages = [
    { tagId: "a", archived: 0, isRead: 0 },
    { tagId: "b", archived: 1, isRead: 0 },
    { tagId: "b", archived: 0, isRead: 1 },
    { tagId: "a", archived: 0, isRead: 0 },
    { tagId: "b", archived: 0, isRead: 0 },
  ];
  for (const archived of [true, false]) {
    const result = summarizeInbox(messages, archived);
    assert.deepEqual(result.inbox, archived ? [messages[1]] : [messages[0], ...messages.slice(2)]);
    assert.equal(result.unreadCount, 3);
    assert.deepEqual([...result.unreadByTag], [["a", 2], ["b", 1]]);
  }
  assert.deepEqual(summarizeInbox([], false), { inbox: [], unreadCount: 0, unreadByTag: new Map() });
});
