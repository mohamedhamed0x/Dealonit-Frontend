import { resolveConversationPartner } from "./chatParticipants.js";

const STORAGE_KEY = "chat_messages_store";

const getMessageId = (message) => {
  if (!message) return null;
  if (typeof message === "object" && message._id) return String(message._id);
  return String(message);
};

export const readStoredMessages = () => {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error(err);
    return [];
  }
};

export const saveStoredMessage = (message) => {
  if (!message || typeof window === "undefined") return [];

  const messages = readStoredMessages();
  const exists = messages.some(
    (item) => getMessageId(item) === getMessageId(message),
  );

  if (!exists) {
    const next = [...messages, message];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
  }

  return messages;
};

export const syncStoredMessages = (messages = []) => {
  if (typeof window === "undefined") return [];

  const existing = readStoredMessages();
  const merged = [...existing];

  messages.forEach((message) => {
    const exists = merged.some(
      (item) => getMessageId(item) === getMessageId(message),
    );
    if (!exists) {
      merged.push(message);
    }
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  return merged;
};

export const getConversationThreads = (currentUserId) => {
  const messages = readStoredMessages();
  const threads = new Map();

  messages.forEach((message) => {
    const { partnerId, partnerName } = resolveConversationPartner(
      message,
      currentUserId,
    );

    if (!partnerId) return;

    const existing = threads.get(partnerId) || {
      partnerId,
      partnerName: "",
      messages: [],
    };
    if (partnerName) {
      existing.partnerName = partnerName;
    }
    existing.messages.push(message);
    threads.set(partnerId, existing);
  });

  return Array.from(threads.values())
    .map((thread) => ({
      ...thread,
      messages: thread.messages.sort(
        (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0),
      ),
    }))
    .sort(
      (a, b) =>
        new Date(b.messages[b.messages.length - 1]?.createdAt || 0) -
        new Date(a.messages[a.messages.length - 1]?.createdAt || 0),
    );
};
