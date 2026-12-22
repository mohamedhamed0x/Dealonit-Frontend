export const getParticipantId = (participant) => {
  if (participant === null || participant === undefined) return null;
  if (typeof participant === "object") {
    const rawId = participant._id ?? participant.id;
    if (rawId === null || rawId === undefined) return null;
    const id = String(rawId).trim();
    return id || null;
  }
  const id = String(participant).trim();
  return id || null;
};

export const getParticipantName = (participant) => {
  if (!participant || typeof participant !== "object") return "";
  const rawName =
    participant.name ?? participant.username ?? participant.fullName ?? "";
  return typeof rawName === "string" ? rawName.trim() : "";
};

/**
 * Resolve the other participant (id + display name) for a message relative to
 * the logged-in user. Never returns the logged-in user as the other side.
 */
export const resolveConversationPartner = (message, currentUserId) => {
  if (!message) return { partnerId: null, partnerName: "" };

  const senderId = getParticipantId(message.senderId);
  const receiverId = getParticipantId(message.receiverId);
  const current = currentUserId ? String(currentUserId) : null;

  let partnerId = null;
  let partnerName = "";

  if (current) {
    if (senderId && senderId === current) {
      partnerId = receiverId;
      partnerName = getParticipantName(message.receiverId);
    } else if (receiverId && receiverId === current) {
      partnerId = senderId;
      partnerName = getParticipantName(message.senderId);
    } else if (senderId) {
      // Message history belongs to the current user; if neither id matched,
      // use the sender only when it is clearly not the current user.
      partnerId = senderId;
      partnerName = getParticipantName(message.senderId);
    } else if (receiverId && receiverId !== current) {
      partnerId = receiverId;
      partnerName = getParticipantName(message.receiverId);
    }
  } else if (senderId) {
    partnerId = senderId;
    partnerName = getParticipantName(message.senderId);
  } else if (receiverId) {
    partnerId = receiverId;
    partnerName = getParticipantName(message.receiverId);
  }

  if (current && partnerId && partnerId === current) {
    return { partnerId: null, partnerName: "" };
  }

  return { partnerId: partnerId || null, partnerName };
};

export const getMessageSenderId = (message) =>
  getParticipantId(message?.senderId);

export const getConversationPartner = (
  messages = [],
  currentUserId,
  fallbackId = null,
) => {
  const current = currentUserId ? String(currentUserId) : null;
  let partnerId =
    fallbackId && (!current || String(fallbackId) !== current)
      ? String(fallbackId)
      : null;
  let partnerName = "";

  const ordered = Array.isArray(messages) ? [...messages].reverse() : [];
  for (const message of ordered) {
    const resolved = resolveConversationPartner(message, current);
    if (!partnerId && resolved.partnerId) {
      partnerId = resolved.partnerId;
    }
    if (
      resolved.partnerName &&
      (!partnerId || !resolved.partnerId || resolved.partnerId === partnerId)
    ) {
      partnerName = resolved.partnerName;
      if (!partnerId && resolved.partnerId) partnerId = resolved.partnerId;
      break;
    }
  }

  if (current && partnerId && partnerId === current) {
    partnerId = null;
  }

  return { partnerId, partnerName };
};

export const getPartnerDisplayName = (
  partner,
  fallbackLabel = "User",
) => {
  const name =
    typeof partner?.partnerName === "string"
      ? partner.partnerName.trim()
      : "";
  if (name) return name;
  const label = String(fallbackLabel || "User").trim() || "User";
  const id = partner?.partnerId ? String(partner.partnerId) : "";
  return id ? `${label} #${id.slice(-6)}` : label;
};
