import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { 
  Send, Sparkles, MessageSquare, Trash2, ArrowRight, Brain, AlertCircle, RefreshCw
} from "lucide-react";
import api from "../utils/api";

interface Message {
  role: "user" | "model";
  content: string;
  timestamp: string;
}

interface AIAssistantProps {
  currentUser: any;
}

export default function AIAssistant({ currentUser }: AIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessageText, setNewMessageText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const sampleQuestions = currentUser.role === "client" ? [
    "Draft a job description for a Senior React Engineer",
    "How does WorkHub's Milestone Escrow system protect my funds?",
    "What criteria should I use to select the best freelance proposal?",
    "Suggest budget guidelines for a standard Figma UI/UX redesign project"
  ] : [
    "Help me draft a competitive bid proposal for a Node.js API development",
    "What are some key skills to highlight for a Full-Stack Engineer profile?",
    "Explain how I submit a milestone and get paid",
    "What is the best way to handle a client requesting scope creep?"
  ];

  useEffect(() => {
    // Initial welcome message from HubBot
    setMessages([
      {
        role: "model",
        content: `Greetings, **${currentUser.name}**. I am **HubBot**, your dedicated WorkHub Intelligence Assistant. 

I am fine-tuned to help you succeed on the WorkHub platform. How can I assist you today? Feel free to ask me to draft professional job listings, write winning proposals, explain escrows, or suggest platform optimizations.`,
        timestamp: new Date().toISOString()
      }
    ]);
  }, [currentUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = {
      role: "user",
      content: text,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setNewMessageText("");
    setLoading(true);
    setError(null);

    try {
      // API call to the server using the recommended endpoints format
      const res = await api.post("/api/ai/chat", {
        message: text,
        history: messages.slice(1) // omit the initial welcome message to avoid redundant instructions
      });

      const modelMsg: Message = {
        role: "model",
        content: res.data.reply,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, modelMsg]);
    } catch (err: any) {
      console.error("AI assistant API error", err);
      setError(
        err.response?.data?.error || 
        "An unexpected error occurred while communicating with HubBot. Please verify that the GEMINI_API_KEY secret is configured."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(newMessageText);
  };

  const clearHistory = () => {
    setMessages([
      {
        role: "model",
        content: `Greetings, **${currentUser.name}**. I am **HubBot**, your dedicated WorkHub Intelligence Assistant. How can I help you in this new session?`,
        timestamp: new Date().toISOString()
      }
    ]);
    setError(null);
  };

  return (
    <div id="ai-assistant-workspace" className="h-[calc(100vh-160px)] flex flex-col md:flex-row bg-white dark:bg-slate-900 rounded-none border border-[#e5e1da] dark:border-[#2e2d2a] overflow-hidden shadow-sm font-sans text-slate-800 dark:text-slate-100">
      
      {/* LEFT: Chat pane */}
      <div className="flex-1 flex flex-col h-full bg-[#fcfbfa] dark:bg-slate-950/40 border-r border-[#e5e1da] dark:border-[#2e2d2a]">
        
        {/* Assistant Header */}
        <div className="p-5 border-b border-[#e5e1da] dark:border-[#2e2d2a] flex items-center justify-between bg-white dark:bg-slate-950">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-none bg-[#f0eee9] dark:bg-[#22211f] border border-[#e5e1da] dark:border-[#2e2d2a] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-serif italic text-base font-bold text-slate-900 dark:text-white">HubBot Assistant</h3>
                <span className="text-[9px] bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-mono uppercase tracking-widest px-2 py-0.5 border border-indigo-100 dark:border-indigo-900">Gemini 3.5</span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase mt-0.5">Platform Copilot Node</p>
            </div>
          </div>

          <button
            id="clear-ai-chat-btn"
            onClick={clearHistory}
            title="Reset Session"
            className="p-2.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-900 transition border border-transparent hover:border-[#e5e1da] dark:hover:border-[#2e2d2a]"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, idx) => {
            const isBot = msg.role === "model";
            return (
              <div key={idx} className={`flex ${isBot ? "justify-start" : "justify-end"}`}>
                <div className={`max-w-[85%] md:max-w-[75%] space-y-1.5 ${isBot ? "" : "text-right"}`}>
                  
                  {/* Speaker Label */}
                  <div className="text-[9px] text-slate-400 font-mono uppercase tracking-widest">
                    {isBot ? "● HUBBOT" : `● ${(currentUser.name || "USER").toUpperCase()}`}
                  </div>

                  {/* Bubble */}
                  <div className={`p-5 rounded-none shadow-sm text-xs leading-relaxed inline-block text-left border ${
                    isBot 
                      ? "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-[#e5e1da] dark:border-[#2e2d2a]" 
                      : "bg-[#1a1a1a] text-white border-[#1a1a1a] dark:bg-white dark:text-slate-900 dark:border-white"
                  }`}>
                    <div className="whitespace-pre-line prose dark:prose-invert max-w-none text-xs">
                      {/* Simple custom markdown parser for bold/italic to bypass big libraries for simplicity and high performance */}
                      {msg.content.split("\n").map((line, lIdx) => {
                        let parsed = line;
                        // Replace **text** with bold
                        parsed = parsed.replace(/\*\*(.*?)\*\*/g, "$1");
                        return <p key={lIdx} className="mb-2 last:mb-0">{line}</p>;
                      })}
                    </div>
                  </div>

                  {/* Timestamp */}
                  <div className="text-[9px] text-slate-400 font-mono">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Loading status */}
          {loading && (
            <div className="flex justify-start">
              <div className="space-y-1.5">
                <div className="text-[9px] text-slate-400 font-mono uppercase tracking-widest">
                  ● HUBBOT IS THINKING
                </div>
                <div className="bg-white dark:bg-slate-900 px-5 py-4 border border-[#e5e1da] dark:border-[#2e2d2a] flex items-center space-x-2.5 shadow-sm">
                  <RefreshCw className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 animate-spin" />
                  <span className="text-xs text-slate-400 font-mono tracking-widest uppercase">Processing Request...</span>
                </div>
              </div>
            </div>
          )}

          {/* Error Notification */}
          {error && (
            <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 rounded-none flex items-start space-x-3 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">Communication Failure</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          <div ref={messagesEndRef}></div>
        </div>

        {/* Input box form */}
        <div className="p-5 border-t border-[#e5e1da] dark:border-[#2e2d2a] bg-white dark:bg-slate-950">
          <form onSubmit={handleFormSubmit} className="flex items-center space-x-3">
            <input
              type="text"
              id="ai-message-input"
              value={newMessageText}
              onChange={(e) => setNewMessageText(e.target.value)}
              placeholder="Ask HubBot a question..."
              className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-[#e5e1da] dark:border-[#2e2d2a] text-xs text-slate-900 dark:text-white rounded-none focus:outline-none focus:border-slate-900 dark:focus:border-white font-mono"
            />
            <button
              type="submit"
              id="ai-send-btn"
              disabled={loading || !newMessageText.trim()}
              className="px-5 py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold uppercase tracking-widest transition border border-slate-900 dark:border-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <div className="flex items-center space-x-2">
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </div>
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT: Guidelines / Suggestions pane */}
      <div className="w-full md:w-80 p-6 h-full bg-white dark:bg-slate-900 flex flex-col justify-between shrink-0 overflow-y-auto">
        <div className="space-y-6">
          <div className="space-y-1.5">
            <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400">
              <Brain className="w-4 h-4" />
              <h4 className="font-serif italic font-bold text-sm text-slate-900 dark:text-white">Suggested Prompts</h4>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed uppercase tracking-wider font-mono">Select a preset to query HubBot</p>
          </div>

          <div className="space-y-3">
            {sampleQuestions.map((q, qIdx) => (
              <button
                key={qIdx}
                onClick={() => handleSendMessage(q)}
                disabled={loading}
                className="w-full text-left p-3 border border-[#e5e1da] dark:border-[#2e2d2a] hover:border-slate-900 dark:hover:border-white transition bg-slate-50/50 dark:bg-slate-900/50 text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white group flex items-start space-x-2.5"
              >
                <ArrowRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-all transform group-hover:translate-x-0.5" />
                <span className="leading-snug">{q}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#e5e1da] dark:border-[#2e2d2a] space-y-2">
          <h5 className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono">WorkHub Security Protocol</h5>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed font-sans">
            HubBot interactions are governed by secure server nodes. Personal user secrets are completely masked, ensuring maximum privacy and compliance with our secure escrow protocols.
          </p>
        </div>
      </div>

    </div>
  );
}
