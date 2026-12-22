import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  getConversationPartner,
  getMessageSenderId,
  getPartnerDisplayName,
  getParticipantId,
  resolveConversationPartner,
} from "./chatParticipants.js";

test("populated participant objects expose the actual username and id", () => {
  const fromMe = {
    senderId: { _id: "me-1", name: "My Name" },
    receiverId: { _id: "partner-9", name: "Sara Ali" },
  };
  const toMe = {
    senderId: { _id: "partner-9", name: "Sara Ali" },
    receiverId: { _id: "me-1", name: "My Name" },
  };

  assert.deepEqual(resolveConversationPartner(fromMe, "me-1"), {
    partnerId: "partner-9",
    partnerName: "Sara Ali",
  });
  assert.deepEqual(resolveConversationPartner(toMe, "me-1"), {
    partnerId: "partner-9",
    partnerName: "Sara Ali",
  });
  assert.equal(getParticipantId({ _id: "partner-9" }), "partner-9");
  assert.equal(getParticipantId(" plain-id "), "plain-id");
  assert.equal(getMessageSenderId(toMe), "partner-9");
});

test("the logged-in user is never returned as the other participant", () => {
  const selfOnly = {
    senderId: { _id: "me-1", name: "My Name" },
    receiverId: { _id: "me-1", name: "My Name" },
  };
  assert.deepEqual(resolveConversationPartner(selfOnly, "me-1"), {
    partnerId: null,
    partnerName: "",
  });

  const mixed = {
    senderId: "me-1",
    receiverId: { _id: "partner-9", name: "Omar" },
  };
  const result = resolveConversationPartner(mixed, "me-1");
  assert.equal(result.partnerName, "Omar");
  assert.notEqual(result.partnerName, "My Name");
  assert.notEqual(result.partnerId, "me-1");

  const fallbackSelf = getConversationPartner([mixed], "me-1", "me-1");
  assert.equal(fallbackSelf.partnerId, "partner-9");
});

test("missing names degrade gracefully to empty names instead of crashing", () => {
  assert.deepEqual(
    resolveConversationPartner(
      { senderId: { _id: "me-1" }, receiverId: "partner-9" },
      "me-1",
    ),
    { partnerId: "partner-9", partnerName: "" },
  );
  assert.deepEqual(resolveConversationPartner(null, "me-1"), {
    partnerId: null,
    partnerName: "",
  });
  assert.deepEqual(
    getConversationPartner(
      [
        {
          senderId: { _id: "me-1", name: "Me" },
          receiverId: { _id: "partner-9", name: "  " },
        },
      ],
      "me-1",
      "partner-9",
    ),
    { partnerId: "partner-9", partnerName: "" },
  );
});

test("display name falls back gracefully when partner name is missing", () => {
  assert.equal(
    getPartnerDisplayName(
      { partnerId: "abc123456", partnerName: "Sara Ali" },
      "User",
    ),
    "Sara Ali",
  );
  assert.equal(
    getPartnerDisplayName(
      { partnerId: "abc123456", partnerName: "" },
      "User",
    ),
    "User #123456",
  );
  assert.equal(getPartnerDisplayName({}, "User"), "User");
});

test("thread partner name comes from the newest populated participant", () => {
  const messages = [
    {
      senderId: { _id: "partner-9", name: "Old Name" },
      receiverId: { _id: "me-1", name: "Me" },
    },
    {
      senderId: { _id: "me-1", name: "Me" },
      receiverId: { _id: "partner-9", name: "Latest Name" },
    },
  ];
  assert.deepEqual(getConversationPartner(messages, "me-1", "partner-9"), {
    partnerId: "partner-9",
    partnerName: "Latest Name",
  });
});

const readSource = (relativePath) =>
  readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), "utf8");

test("chat screens render the partner display name and populated-object-safe sender ids", () => {
  const chat = readSource("../pages/Chat.jsx");
  assert.match(chat, /getPartnerDisplayName\(/);
  assert.match(chat, /getMessageSenderId\(msg\)/);
  assert.match(chat, /\{receiverName\}/);
  assert.match(chat, /const isMine = currentUserId/);

  const messages = readSource("../pages/Messages.jsx");
  assert.match(messages, /getPartnerDisplayName\(thread, t\("user"\)\)/);
  assert.match(messages, /\{thread\.displayName\}/);
  assert.doesNotMatch(messages, /\{t\("user"\)\} #\{thread\.partnerId/);
});
