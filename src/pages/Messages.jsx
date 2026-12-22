import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/axios";
import { useAuth } from "../context/AuthContext";
import {
  getConversationThreads,
  syncStoredMessages,
} from "../utils/messageStore";
import { getPartnerDisplayName } from "../utils/chatParticipants";
import {
  MessageCircle,
  Search,
  Clock,
  CheckCheck,
  ChevronLeft,
} from "lucide-react";
import { CircularProgress } from "@mui/material";
import { useLanguage } from "../context/LanguageContext";

const Messages = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { direction, language, t } = useLanguage();
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadThreads = async () => {
      if (!user?._id) {
        setLoading(false);
        return;
      }

      try {
        // تم التعديل: إذا كان لديك Endpoint يرجع الـ Inbox بالكامل مثل /messages/inbox
        // استخدمه هنا، أو قم بطلب محادثة مع مستخدم آخر محدد عبر ID الخاص به:
        const res = await api.get(`/messages/inbox`);

        // مزامنة الرسائل الواردة مع الـ Local Store
        if (res.data?.data) {
          syncStoredMessages(res.data.data);
        }

        setThreads(getConversationThreads(user._id));
      } catch (err) {
        console.error("Failed to load messages:", err);
        // في حالة الخطأ، الاعتماد على البيانات المخزنة محلياً
        setThreads(getConversationThreads(user._id));
      } finally {
        setLoading(false);
      }
    };

    loadThreads();
  }, [user?._id]);

  const formattedThreads = useMemo(() => {
    return threads.map((thread) => ({
      ...thread,
      displayName: getPartnerDisplayName(thread, t("user")),
      lastMessage: thread.messages[thread.messages.length - 1],
    }));
  }, [threads, t]);

  const getAvatarColor = (id = "") => {
    const colors = [
      "bg-red-500",
      "bg-purple-500",
      "bg-emerald-500",
      "bg-orange-500",
      "bg-rose-500",
      "bg-indigo-500",
    ];
    const index = id ? id.charCodeAt(id.length - 1) % colors.length : 0;
    return colors[index];
  };

  const formatTime = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;

    if (diff < 86400000) {
      return date.toLocaleTimeString(language === "ar" ? "ar-EG" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    return date.toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", {
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <CircularProgress size={30} sx={{ color: "#dc2626" }} />
        <p className="text-gray-400 text-xs font-bold animate-pulse">
          {t("loadingMessages")}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-0" dir={direction}>
      {/* Header */}
      <div className="flex items-center justify-between mb-8 pt-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">
            {t("chats")}
          </h1>
          <p className="text-gray-400 text-[11px] font-bold mt-1 uppercase tracking-widest">
            {t("inboxWelcome")}
          </p>
        </div>
        <div className="p-3 bg-white rounded-2xl shadow-sm border border-gray-100 text-[#dc2626]">
          <MessageCircle size={24} />
        </div>
      </div>

      {/* Conversations List */}
      <div className="space-y-2">
        {formattedThreads.length === 0 ? (
          <div className="bg-white rounded-[2.5rem] p-20 text-center border border-dashed border-gray-200">
            <p className="text-gray-400 font-bold">{t("noActiveMessages")}</p>
          </div>
        ) : (
          formattedThreads.map((thread) => (
            <div
              key={thread.partnerId}
              onClick={() => {
                const query = new URLSearchParams({ user: thread.partnerId });
                if (thread.partnerName) query.set("name", thread.partnerName);
                navigate(`/chat?${query.toString()}`);
              }}
              className="group relative bg-white hover:bg-red-50/40 p-4 rounded-3xl transition-all duration-300 cursor-pointer flex items-center gap-4 border border-transparent hover:border-red-100 shadow-sm hover:shadow-md"
            >
              {/* Avatar Section */}
              <div
                className={`w-14 h-14 shrink-0 overflow-hidden select-none rounded-2xl ${getAvatarColor(
                  thread.partnerId,
                )} flex items-center justify-center text-white text-xl font-black shadow-lg shadow-gray-200 group-hover:rotate-3 transition-transform`}
              >
                {(thread.partnerName || thread.partnerId || "?")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              {/* Content Section */}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="font-bold text-gray-900 text-sm md:text-base truncate">
                    {thread.displayName}
                  </h3>
                  <span className="text-[10px] font-black text-gray-400">
                    {formatTime(thread.lastMessage?.createdAt)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <p className="text-gray-500 text-xs md:text-sm truncate leading-relaxed">
                    {thread.lastMessage?.message}
                  </p>

                  <div className="flex items-center gap-1">
                    <CheckCheck size={14} className="text-red-500" />
                  </div>
                </div>
              </div>

              {/* Hover Indicator */}
              <div className="text-gray-300 group-hover:text-[#dc2626] transition-colors">
                <ChevronLeft size={18} />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer hint */}
      <p className="text-center text-[10px] text-gray-300 mt-10 font-bold uppercase tracking-widest">
        {t("secureMessages")}
      </p>
    </div>
  );
};

export default Messages;
