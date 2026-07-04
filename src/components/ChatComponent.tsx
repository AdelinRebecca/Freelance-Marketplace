import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { 
  Send, Paperclip, Search, MessageSquare, MoreVertical, CheckCheck, Smile, Image, FileText, X 
} from "lucide-react";
import api from "../utils/api";
import { ChatRoom, Message } from "../types";

interface ChatComponentProps {
  currentUser: any;
  initialRoomId?: string | null;
}

export default function ChatComponent({ currentUser, initialRoomId }: ChatComponentProps) {
  console.log("CURRENT USER:", currentUser);
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoom, setActiveRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessageText, setNewMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [messageSearchQuery, setMessageSearchQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingFile, setUploadingFile] = useState<any>(null);
  
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Poll for messages periodically for MVP "live" feel
  useEffect(() => {
    fetchRooms();
    const interval = setInterval(() => {
      fetchRooms(false);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeRoom) {
      fetchMessages(activeRoom.id);
    }
  }, [activeRoom]);

  // Set initial room if passed
  useEffect(() => {
    if (initialRoomId && rooms.length > 0) {
      const match = rooms.find(r => r.id === initialRoomId);
      if (match) {
        setActiveRoom(match);
      }
    }
  }, [initialRoomId, rooms]);

  const fetchRooms = async (setLoadingState = true) => {
    if (setLoadingState) setLoading(true);
    try {
      const res = await api.get("/api/chats");
      setRooms(res.data);
      
      // Keep active room in sync if one is selected
      if (activeRoom) {
        const updatedActive = res.data.find((r: ChatRoom) => r.id === activeRoom.id);
        if (updatedActive) {
          // If message counts differ, reload messages
          if (updatedActive.messages.length !== activeRoom.messages.length) {
            fetchMessages(activeRoom.id, false);
          }
        }
      } else if (res.data.length > 0 && !initialRoomId) {
        // Default to first room
        setActiveRoom(res.data[0]);
      }
    } catch (err) {
      console.error("Error fetching rooms", err);
    } finally {
      if (setLoadingState) setLoading(false);
    }
  };

  const fetchMessages = async (roomId: string, scroll = true) => {
    try {
      const res = await api.get(`/api/chats/${roomId}/messages`);
      setMessages(res.data);
      
      if (scroll) {
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }

      // Simulate typing indicator after 1.5 seconds if opening a newly loaded room
      if (scroll && res.data.length > 0 && Math.random() > 0.4) {
        setIsTyping(true);
        const timer = setTimeout(() => {
          setIsTyping(false);
        }, 3000);
        return () => clearTimeout(timer);
      }
    } catch (err) {
      console.error("Error loading chat messages", err);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || (!newMessageText.trim() && !uploadingFile)) return;
    const payload: any = {
  senderId: currentUser._id,
  content: newMessageText.trim(),
};
    


    if (uploadingFile) {
      payload.fileAttachment = {
        name: uploadingFile.name,
        url: uploadingFile.url
      };
    }

    setNewMessageText("");
    setUploadingFile(null);

    try {
      const res = await api.post(`/api/chats/${activeRoom.id}/messages`, payload);
      setMessages(prev => [...prev, res.data]);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);

      // Instantly trigger simulated reply from counterpart to create a live conversational feeling
      setTimeout(() => {
        setIsTyping(true);
        setTimeout(async () => {
          setIsTyping(false);
          // Fetch updated messages
          await fetchMessages(activeRoom.id, true);
        }, 2500);
      }, 1000);

    } catch (err) {
      console.error("Failed to send message", err);
    }
  };

  // Simulated File Upload
  const handleSimulateFileUpload = () => {
    const fileTypes = [
      { name: "wireframes_final_approved.fig", url: "#figma" },
      { name: "dashboard_api_specs.pdf", url: "#pdf" },
      { name: "v1_marketing_assets.zip", url: "#zip" },
      { name: "custom_logo_transp.png", url: "#png" }
    ];
    const picked = fileTypes[Math.floor(Math.random() * fileTypes.length)];
    setUploadingFile(picked);
  };

  const handleEmojiSelect = (emoji: string) => {
    setNewMessageText(prev => prev + " " + emoji);
  };

  // Filters
  // Filters
const filteredRooms = rooms.filter((r) => {
  const title = (r.projectTitle || "").toLowerCase();

  const person =
    currentUser.role === "client"
      ? (r.freelancerName || "")
      : (r.clientName || "");

  return (
    title.includes(searchQuery.toLowerCase()) ||
    person.toLowerCase().includes(searchQuery.toLowerCase())
  );
});

const filteredMessages = messages.filter((m) =>
  (m.content || "").toLowerCase().includes(messageSearchQuery.toLowerCase())
);

  return (
    <div id="chat-workspace" className="h-[calc(100vh-140px)] flex bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm font-sans text-slate-800 dark:text-slate-100">
      
      {/* LEFT SIDEBAR: Chat List */}
      <div className="w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col h-full bg-slate-50 dark:bg-slate-900/50 shrink-0">
        
        {/* Search header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <h2 className="font-display font-bold text-lg">Inbox Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              id="room-search-input"
              placeholder="Search chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
        </div>

        {/* Room Items */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
          {filteredRooms.length === 0 ? (
            <div id="no-rooms-state" className="p-8 text-center text-slate-400 text-xs">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p>No active message threads.</p>
            </div>
          ) : (
            filteredRooms.map((room) => {
              const active = activeRoom?.id === room.id;
              const remoteName = currentUser.role === "client" ? room.freelancerName : room.clientName;
              const lastMsg = room.messages[room.messages.length - 1];
              const unread = room.messages.filter(m => m.senderId !== currentUser._id && !m.isRead).length;

              return (
                <div
                  key={room.id}
                  onClick={() => setActiveRoom(room)}
                  className={`p-4 cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-800/30 transition flex items-start space-x-3 ${active ? "bg-white dark:bg-slate-800/70 border-l-4 border-brand-600" : ""}`}
                >
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <div className="w-10 h-10 rounded-full bg-brand-500/10 text-brand-700 dark:text-brand-300 font-bold text-sm flex items-center justify-center uppercase shadow-sm">
                      {remoteName.substring(0, 2)}
                    </div>
                    {/* Simulated online status */}
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" title="Online"></div>
                  </div>

                  {/* Room metadata */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-xs truncate text-slate-900 dark:text-white">{remoteName}</h4>
                      <span className="text-[10px] text-slate-400">
                        {lastMsg ? new Date(lastMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                      </span>
                    </div>
                    <p className="text-[11px] font-medium text-brand-600 truncate mt-0.5">{room.projectTitle}</p>
                    <p className="text-xs text-slate-400 truncate mt-1">
                      {lastMsg ? lastMsg.content : "No messages yet."}
                    </p>
                  </div>

                  {/* Unread dot */}
                  {unread > 0 && (
                    <span className="bg-brand-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0">
                      {unread}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT WORKSPACE: Messages Area */}
      {activeRoom ? (
        <div className="flex-1 flex flex-col h-full bg-white dark:bg-slate-900 relative">
          
          {/* Active room header */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/30">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-brand-500/10 text-brand-700 dark:text-brand-300 font-bold text-sm flex items-center justify-center uppercase shadow-sm">
                {(currentUser.role === "client" ? activeRoom.freelancerName : activeRoom.clientName).substring(0, 2)}
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  {currentUser.role === "client" ? activeRoom.freelancerName : activeRoom.clientName}
                </h3>
                <p className="text-xs text-slate-500 truncate max-w-[300px]">
                  Project: <span className="font-medium text-brand-600">{activeRoom.projectTitle}</span>
                </p>
              </div>
            </div>

            {/* In-chat searching */}
            <div className="flex items-center space-x-4">
              <div className="relative hidden md:block">
                <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  id="message-search-input"
                  placeholder="Search in chat..."
                  value={messageSearchQuery}
                  onChange={(e) => setMessageSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1 bg-slate-100 dark:bg-slate-800 border-none rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>
              <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30 dark:bg-slate-900/10">
            {filteredMessages.length === 0 ? (
              <div className="text-center p-12 text-slate-400 text-xs font-light">
                No matching messages found.
              </div>
            ) : (
              filteredMessages.map((msg) => {
                console.log("currentUser.id:", currentUser.id);
                console.log("MESSAGE:", msg);
                const isMe = msg.senderId === currentUser._id;
                return (
                  <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[70%] space-y-1 ${isMe ? "text-right" : "text-left"}`}>
                      {/* Message bubble */}
                      <div className={`px-4 py-2.5 rounded-2xl text-xs leading-relaxed shadow-sm inline-block text-left ${isMe ? "bg-brand-600 text-white rounded-tr-none" : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-200/50 dark:border-slate-800/60"}`}>
                        <p>{msg.content}</p>

                        {/* File Attachment Layout */}
                        {msg.fileAttachment && (
                          <div className={`mt-2.5 p-2 rounded-lg flex items-center space-x-2 text-xs border ${isMe ? "bg-brand-700/50 border-brand-500 text-brand-100" : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"}`}>
                            {(msg.fileAttachment?.name || "").endsWith(".zip") ? (
  <FileText className="w-4 h-4 text-amber-500" />
) : (
  <Image className="w-4 h-4 text-blue-500" />
)}

<span className="font-semibold truncate max-w-[140px]">
  {msg.fileAttachment?.name || "Attachment"}
</span>
                            <span className="text-[10px] opacity-75">Simulated</span>
                          </div>
                        )}
                      </div>

                      {/* Timestamp and receipts */}
                      <div className="flex items-center justify-end space-x-1 text-[10px] text-slate-400 pt-0.5">
                        <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        {isMe && (
                          <CheckCheck className="w-3.5 h-3.5 text-blue-500"  />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-slate-800 px-4 py-3 rounded-2xl rounded-tl-none border border-slate-200/50 dark:border-slate-800/60 flex items-center space-x-1.5 shadow-sm">
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef}></div>
          </div>

          {/* Chat input box */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            {uploadingFile && (
              <div className="bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl mb-3 flex items-center justify-between border border-slate-200 dark:border-slate-700 text-xs">
                <div className="flex items-center space-x-2">
                  <Paperclip className="w-4 h-4 text-brand-600" />
                  <span className="font-semibold">{uploadingFile.name}</span>
                </div>
                <button onClick={() => setUploadingFile(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <form onSubmit={sendMessage} className="flex items-center space-x-2.5">
              
              {/* Attach File Button */}
              <button
                type="button"
                id="chat-attach-btn"
                onClick={handleSimulateFileUpload}
                title="Attach Simulated Portfolio File"
                className="p-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 rounded-xl transition shrink-0"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              {/* Emoji quick insertion */}
              <div className="hidden sm:flex space-x-1">
                {["👍", "🙌", "🔥", "🚀", "💡"].map((emo) => (
                  <button
                    key={emo}
                    type="button"
                    onClick={() => handleEmojiSelect(emo)}
                    className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition text-sm"
                  >
                    {emo}
                  </button>
                ))}
              </div>

              {/* Text Input */}
              <input
                type="text"
                id="message-input"
                placeholder="Type your message..."
                value={newMessageText}
                onChange={(e) => setNewMessageText(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
              />

              {/* Send Button */}
              <button
                type="submit"
                id="message-send-btn"
                className="p-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl transition shrink-0 shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>
      ) : (
        <div id="chat-empty-state" className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8">
          <MessageSquare className="w-12 h-12 mb-3 opacity-20" />
          <h3 className="font-semibold text-sm">Select a message room</h3>
          <p className="text-xs mt-1">Discuss budgets, deliver details, or organize milestones in an active thread.</p>
        </div>
      )}

    </div>
  );
}
