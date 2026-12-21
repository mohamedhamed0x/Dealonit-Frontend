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
    const senderId =
      message.senderId && typeof message.senderId === "object"
        ? message.senderId._id
        : message.senderId;
    const receiverId =
      message.receiverId && typeof message.receiverId === "object"
        ? message.receiverId._id
        : message.receiverId;
    const partnerId =
      String(senderId) === String(currentUserId)
        ? String(receiverId)
        : String(senderId);

    if (!partnerId) return;

    const existing = threads.get(partnerId) || [];
    existing.push(message);
    threads.set(partnerId, existing);
  });

  return Array.from(threads.entries())
    .map(([partnerId, threadMessages]) => ({
      partnerId,
      messages: threadMessages.sort(
        (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0),
      ),
    }))
    .sort(
      (a, b) =>
        new Date(b.messages[b.messages.length - 1]?.createdAt || 0) -
        new Date(a.messages[a.messages.length - 1]?.createdAt || 0),
    );
};
