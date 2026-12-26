// import React, { useEffect, useRef, useState } from "react";
// import { useSearchParams } from "react-router-dom";
// import {
//   Box,
//   Typography,
//   TextField,
//   Button,
//   Paper,
//   CircularProgress,
//   Stack,
// } from "@mui/material";
// import { io } from "socket.io-client";
// import api from "../services/axios";

// const socket = io("http://localhost:5000", { autoConnect: false });

// const Chat = () => {
//   const [searchParams] = useSearchParams();
//   const receiverId = searchParams.get("user");
//   const receiverName = searchParams.get("name") || "المستخدم";
//   const [messages, setMessages] = useState([]);
//   const [input, setInput] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [sending, setSending] = useState(false);
//   const messagesEndRef = useRef(null);

//   useEffect(() => {
//     socket.connect();
//     return () => {
//       socket.disconnect();
//     };
//   }, []);

//   useEffect(() => {
//     if (!receiverId) {
//       setMessages([]);
//       return;
//     }

//     const fetchHistory = async () => {
//       setLoading(true);
//       try {
//         const res = await api.get(`/messages/${receiverId}`);
//         setMessages(res.data.data || []);
//       } catch (err) {
//         console.error(err);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchHistory();
//     socket.emit("join", receiverId);

//     const handleIncomingMessage = (msg) => {
//       if (
//         String(msg.senderId) === String(receiverId) ||
//         String(msg.receiverId) === String(receiverId)
//       ) {
//         setMessages((prev) => [...prev, msg]);
//       }
//     };

//     socket.on("newMessage", handleIncomingMessage);

//     return () => {
//       socket.off("newMessage", handleIncomingMessage);
//     };
//   }, [receiverId]);

//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages]);

//   const sendMessage = async () => {
//     if (!input.trim() || !receiverId) return;

//     setSending(true);
//     try {
//       const res = await api.post("/messages", {
//         receiverId,
//         message: input.trim(),
//       });
//       const newMessage = res.data.data;
//       setMessages((prev) => [...prev, newMessage]);
//       socket.emit("sendMessage", { receiverId, message: input.trim() });
//       setInput("");
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setSending(false);
//     }
//   };

//   return (
//     <Box
//       sx={{ maxWidth: 700, mx: "auto", py: 3, px: { xs: 2, md: 3 } }}
//       dir="rtl"
//     >
//       <Typography
//         variant="h4"
//         mb={1}
//         fontWeight={900}
//         sx={{ color: "#111827" }}
//       >
//         الدردشة
//       </Typography>
//       <Typography
//         variant="body2"
//         color="text.secondary"
//         mb={2}
//         fontWeight={500}
//       >
//         {receiverId
//           ? `أنت تتحدث مع ${receiverName}`
//           : "اختر مستخدمًا لبدء محادثة"}
//       </Typography>

//       <Paper
//         elevation={0}
//         sx={{
//           border: "1px solid #e5e7eb",
//           borderRadius: 6, // زيادة الاستدارة لتناسب الستايل الجديد
//           p: 2,
//           mb: 2,
//           minHeight: 420,
//           maxHeight: 520,
//           overflowY: "auto",
//           bgcolor: "#fafafa",
//         }}
//       >
//         {!receiverId ? (
//           <Box
//             sx={{
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//               height: "100%",
//             }}
//           >
//             <Typography color="text.secondary" fontWeight={700}>
//               ابدأ محادثة من صفحة الإعلان
//             </Typography>
//           </Box>
//         ) : loading ? (
//           <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
//             {/* تم تغيير لون التحميل للأحمر */}
//             <CircularProgress size={28} sx={{ color: "#dc2626" }} />
//           </Box>
//         ) : (
//           <Stack spacing={1.5}>
//             {messages.length === 0 ? (
//               <Typography
//                 color="text.secondary"
//                 textAlign="center"
//                 py={4}
//                 fontWeight={700}
//               >
//                 لا توجد رسائل بعد. ابدأ المحادثة الآن.
//               </Typography>
//             ) : (
//               messages.map((msg, idx) => {
//                 const isMine = String(msg.senderId) !== String(receiverId);
//                 return (
//                   <Box
//                     key={msg._id || idx}
//                     sx={{
//                       display: "flex",
//                       justifyContent: isMine ? "flex-end" : "flex-start",
//                     }}
//                   >
//                     <Box
//                       sx={{
//                         maxWidth: "75%",
//                         px: 2,
//                         py: 1.2,
//                         borderRadius: isMine
//                           ? "20px 20px 4px 20px"
//                           : "20px 20px 20px 4px",
//                         /* تم تغيير خلفية رسائلي للأحمر #dc2626 */
//                         bgcolor: isMine ? "#dc2626" : "#ffffff",
//                         color: isMine ? "white" : "#111827",
//                         boxShadow: isMine
//                           ? "0 4px 12px rgba(220, 38, 38, 0.15)"
//                           : "0 2px 4px rgba(0,0,0,0.05)",
//                       }}
//                     >
//                       <Typography
//                         variant="body1"
//                         fontWeight={500}
//                         sx={{ fontSize: "0.95rem" }}
//                       >
//                         {msg.message}
//                       </Typography>
//                       <Typography
//                         variant="caption"
//                         sx={{
//                           display: "block",
//                           mt: 0.5,
//                           opacity: 0.8,
//                           fontSize: "0.7rem",
//                           textAlign: isMine ? "left" : "right",
//                         }}
//                       >
//                         {msg.createdAt
//                           ? new Date(msg.createdAt).toLocaleTimeString(
//                               "ar-EG",
//                               {
//                                 hour: "2-digit",
//                                 minute: "2-digit",
//                               },
//                             )
//                           : ""}
//                       </Typography>
//                     </Box>
//                   </Box>
//                 );
//               })
//             )}
//             <div ref={messagesEndRef} />
//           </Stack>
//         )}
//       </Paper>

//       <Box display="flex" gap={1.5}>
//         <TextField
//           value={input}
//           onChange={(e) => setInput(e.target.value)}
//           fullWidth
//           placeholder="اكتب رسالتك..."
//           disabled={!receiverId || sending}
//           onKeyDown={(e) => {
//             if (e.key === "Enter" && !e.shiftKey) {
//               e.preventDefault();
//               sendMessage();
//             }
//           }}
//           sx={{
//             "& .MuiOutlinedInput-root": {
//               borderRadius: 4,
//               bgcolor: "white",
//               "&.Mui-focused fieldset": {
//                 borderColor: "#dc2626", // لون الحدود عند الكتابة
//               },
//             },
//           }}
//         />
//         <Button
//           variant="contained"
//           onClick={sendMessage}
//           disabled={!receiverId || sending || !input.trim()}
//           sx={{
//             borderRadius: 4,
//             px: 4,
//             fontWeight: 800,
//             bgcolor: "#dc2626",
//             boxShadow: "0 4px 12px rgba(220, 38, 38, 0.2)",
//             "&:hover": {
//               bgcolor: "#b91c1c",
//             },
//             "&:disabled": {
//               bgcolor: "#fca5a5",
//               color: "white",
//             },
//           }}
//         >
//           {sending ? "جارٍ..." : "إرسال"}
//         </Button>
//       </Box>
//     </Box>
// comment
//   );
// };

// export default Chat;
import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Send, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { io } from "socket.io-client";
import api from "../services/axios";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { getSocketBaseUrl } from "../utils/apiConfig";
import { getApiErrorMessage } from "../utils/apiError";
import {
  getConversationPartner,
  getMessageSenderId,
  getPartnerDisplayName,
  getParticipantId,
  resolveConversationPartner,
} from "../utils/chatParticipants";

const socket = io(getSocketBaseUrl(), { autoConnect: false });

const Chat = () => {
  const [searchParams] = useSearchParams();
  const receiverId = searchParams.get("user");
  const { user } = useAuth();
  const currentUserId = user?._id || user?.id || null;
  const { direction, language, t } = useLanguage();
  const queryName = (searchParams.get("name") || "").trim();
  const currentUserName = String(user?.name || "").trim();
  const safeQueryName =
    queryName && queryName !== currentUserName ? queryName : "";

  const [messages, setMessages] = useState([]);
  const [partnerName, setPartnerName] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const receiverName = getPartnerDisplayName(
    { partnerName, partnerId: receiverId },
    t("user"),
  );

  useEffect(() => {
    socket.connect();
    return () => socket.disconnect();
  }, []);

  useEffect(() => {
    if (!receiverId) return undefined;
    let active = true;

    const applyPartnerFromMessage = (msg) => {
      const resolved = resolveConversationPartner(msg, currentUserId);
      if (
        resolved.partnerName &&
        (!receiverId || String(resolved.partnerId) === String(receiverId))
      ) {
        setPartnerName(resolved.partnerName);
      }
    };

    const fetchHistory = async () => {
      setLoading(true);
      setMessages([]);
      setPartnerName(safeQueryName);
      try {
        const res = await api.get(`/messages/${receiverId}`);
        if (!active) return;
        const history = res.data.data || [];
        setMessages(history);
        const partner = getConversationPartner(
          history,
          currentUserId,
          receiverId,
        );
        if (partner.partnerName) setPartnerName(partner.partnerName);
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    };

    const handleNewMessage = (msg) => {
      const senderId = getParticipantId(msg?.senderId);
      const msgReceiverId = getParticipantId(msg?.receiverId);
      if (
        senderId === String(receiverId) ||
        msgReceiverId === String(receiverId)
      ) {
        setMessages((prev) => [...prev, msg]);
        applyPartnerFromMessage(msg);
      }
    };

    fetchHistory();
    socket.emit("join", receiverId);
    socket.on("newMessage", handleNewMessage);
    return () => {
      active = false;
      socket.off("newMessage", handleNewMessage);
    };
  }, [receiverId, currentUserId, safeQueryName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !receiverId) return;
    const text = input.trim();
    setInput("");
    try {
      const res = await api.post("/messages", { receiverId, message: text });
      const created = res.data.data;
      setMessages((prev) => [...prev, created]);
      const partner = resolveConversationPartner(created, currentUserId);
      if (partner.partnerName) setPartnerName(partner.partnerName);
      socket.emit("sendMessage", { receiverId, message: text });
    } catch (err) {
      console.error(getApiErrorMessage(err, t, "messageSendError"));
    }
  };

  return (
    // الارتفاع h-full هنا هيملأ الـ main بتاع الـ Layout بالظبط
    <div
      className="flex flex-col h-full bg-white font-['Cairo'] relative overflow-hidden"
      dir={direction}
    >
      {/* هيدر بسيط داخل الشات يوضح الشخص */}
      <div className="px-4 py-2 border-b bg-gray-50/50 flex items-center gap-3">
        <div className="h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-red-100 text-[#dc2626] select-none flex">
          <User size={16} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold text-gray-800 leading-none">
            {receiverName}
          </h3>
          <span className="text-[10px] text-green-500 font-bold">
            {t("activeNow")}
          </span>
        </div>
      </div>

      {/* منطقة الرسائل */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white custom-scrollbar">
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="w-6 h-6 border-2 border-[#dc2626] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((msg, idx) => {
              const senderId = getMessageSenderId(msg);
              const isMine = currentUserId
                ? senderId === String(currentUserId)
                : senderId !== String(receiverId);
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${isMine ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-2 rounded-2xl text-[14px] shadow-sm leading-relaxed ${isMine ? "bg-[#dc2626] text-white rounded-tr-none" : "bg-gray-100 text-gray-800 rounded-tl-none border border-gray-200"}`}
                  >
                    {msg.message}
                    <div
                      className={`text-[9px] mt-1 opacity-50 font-bold ${isMine ? "text-left" : "text-right"}`}
                    >
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleTimeString(
                            language === "ar" ? "ar-EG" : "en-US",
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                            },
                          )
                        : ""}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 bg-white border-t sticky bottom-0">
        <form
          onSubmit={sendMessage}
          className="flex items-center gap-2 max-w-4xl mx-auto"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("messagePlaceholder")}
            // الحجم 16px يمنع المتصفح من عمل Auto-Zoom في الموبايل
            className="flex-1 bg-gray-100 border border-gray-200 rounded-xl px-4 py-3 text-[16px] outline-none focus:border-[#dc2626] transition-all"
          />
          <button
            type="submit"
            className="w-12 h-12 bg-[#dc2626] text-white rounded-xl flex items-center justify-center shadow-lg active:scale-90 transition-transform"
          >
            <Send size={20} className="rotate-180" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;
