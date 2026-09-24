"use client";

import React, { useState, useRef, useEffect } from "react";
import { useKursusContext } from "@/app/component/kursus/KursusContext";

interface ChatMessage {
  id: string;
  sender: "user" | "viona";
  text: string;
  timestamp: Date;
}

export default function VionaChat() {
  const { isVionaCollapsed, toggleViona, currentArticle, courseTitle } = useKursusContext();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = (textToSend?: string) => {
    const query = (textToSend || inputValue).trim();
    if (!query || isTyping) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: "user",
      text: query,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInputValue("");
    setIsTyping(true);

    // Generate intelligent AI response contextually
    setTimeout(() => {
      const responseText = generateVionaResponse(query, currentArticle?.title || "", courseTitle || "");
      const vionaMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: "viona",
        text: responseText,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, vionaMessage]);
      setIsTyping(false);
    }, 700);
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  const handleNewChat = () => {
    setMessages([]);
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // ── Collapsed View ──
  if (isVionaCollapsed) {
    return (
      <aside className="w-14 h-full bg-white rounded-2xl md:rounded-3xl border border-neutral-200/80 shadow-xs flex flex-col items-center py-4 flex-shrink-0 transition-all duration-300 ease-in-out select-none">
        <button
          onClick={toggleViona}
          title="Buka Viona AI Assistant"
          className="p-2 rounded-xl text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="4" />
            <line x1="8" y1="9" x2="16" y2="9" />
            <line x1="8" y1="13" x2="16" y2="13" />
            <line x1="8" y1="17" x2="12" y2="17" />
          </svg>
        </button>
      </aside>
    );
  }

  // ── Expanded View ──
  return (
    <aside className="w-[320px] lg:w-[350px] h-full bg-white rounded-2xl md:rounded-3xl border border-neutral-200/80 shadow-xs flex flex-col overflow-hidden flex-shrink-0 transition-all duration-300 ease-in-out">
      {/* Header */}
      <div className="h-14 px-4 border-b border-neutral-100 flex items-center justify-between flex-shrink-0 select-none">
        {/* Toggle Collapse */}
        <button
          onClick={toggleViona}
          title="Tutup Viona"
          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="4" />
            <line x1="8" y1="9" x2="16" y2="9" />
            <line x1="8" y1="13" x2="16" y2="13" />
            <line x1="8" y1="17" x2="12" y2="17" />
          </svg>
        </button>

        {/* Title */}
        <h2 className="text-base font-bold text-neutral-700 tracking-wide">
          Viona
        </h2>

        {/* Actions: + (New Chat) & Trash (Clear) */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleNewChat}
            title="Percakapan Baru"
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
          <button
            onClick={handleClearChat}
            title="Hapus Chat"
            className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        </div>
      </div>

      {/* Chat Messages Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col justify-center items-center text-center px-2 py-6">
            <div className="w-12 h-12 rounded-2xl bg-[#0A1931] text-white flex items-center justify-center mb-3 shadow-sm">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
              </svg>
            </div>
            <h3 className="text-sm font-bold text-neutral-800 mb-1">
              Halo! Saya Viona
            </h3>
            <p className="text-xs text-neutral-500 max-w-[240px] mb-5 leading-relaxed">
              AI Assistant Bengkel Koding. Ada yang ingin kamu tanyakan mengenai materi{" "}
              <span className="font-semibold text-neutral-700">
                {currentArticle?.title || "kursus ini"}
              </span>
              ?
            </p>

            {/* Quick Suggestions Chips */}
            <div className="w-full space-y-2">
              {[
                `💡 Rangkum materi ${currentArticle?.title || "ini"}`,
                "❓ Mengapa menggunakan framework ini?",
                "💻 Berikan contoh kode dasar",
                "📝 Apa tips penting untuk pemula?",
              ].map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(prompt)}
                  className="w-full text-left text-xs bg-[#F7F9FB] hover:bg-[#EEF2F6] text-neutral-700 border border-neutral-200/60 rounded-xl px-3 py-2 transition-colors flex items-center justify-between group"
                >
                  <span className="truncate pr-1">{prompt}</span>
                  <span className="text-neutral-400 group-hover:text-neutral-700 transition-colors">›</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`text-xs md:text-sm leading-relaxed px-3.5 py-2.5 rounded-2xl shadow-2xs ${
                  msg.sender === "user"
                    ? "bg-[#0A1931] text-white rounded-tr-xs max-w-[85%]"
                    : "bg-[#F1F4F9] text-neutral-800 rounded-tl-xs max-w-[92%]"
                }`}
              >
                <div className="whitespace-pre-line break-words">{msg.text}</div>
              </div>
              <span className="text-[10px] text-neutral-400 mt-1 px-1">
                {msg.timestamp.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          ))
        )}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-center gap-1.5 bg-[#F1F4F9] text-neutral-500 rounded-2xl rounded-tl-xs px-3.5 py-2.5 w-fit">
            <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" />
            <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce [animation-delay:0.2s]" />
            <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce [animation-delay:0.4s]" />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box Footer */}
      <div className="p-3 border-t border-neutral-100 bg-white flex items-center gap-2 flex-shrink-0">
        <div className="flex-1 bg-[#F1F3F5] rounded-xl px-3.5 py-2 flex items-center">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tanya apapun kepada Viona"
            className="w-full bg-transparent text-xs md:text-sm text-neutral-800 placeholder-neutral-400 outline-none"
          />
        </div>
        <button
          onClick={() => handleSendMessage()}
          disabled={!inputValue.trim() || isTyping}
          className="w-9 h-9 rounded-xl bg-[#0A1931] hover:bg-[#06122C] text-white flex items-center justify-center flex-shrink-0 transition-colors shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          title="Kirim pesan"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        </button>
      </div>
    </aside>
  );
}

// ── Viona Intelligent Response Generator ──
function generateVionaResponse(prompt: string, articleTitle: string, courseTitle: string): string {
  const lower = prompt.toLowerCase();

  if (lower.includes("rangkum") || lower.includes("ringkas") || lower.includes("summary")) {
    return `📌 **Rangkuman: ${articleTitle || courseTitle || "Materi"}**\n\n1. **Tujuan Utama**: Memahami konsep dasar dan fondasi yang terstruktur.\n2. **Poin Kunci**:\n   • Struktur kode yang rapi dan terorganisir memudahkan maintenance tim.\n   • Memanfaatkan arsitektur MVC untuk pemisahan logika, data, dan tampilan.\n   • Praktik terbaik dalam pengelolaan dependensi dan lingkungan pengembangan.\n\nAda bagian tertentu yang ingin kamu pelajari lebih dalam?`;
  }

  if (lower.includes("mengapa") || lower.includes("kenapa") || lower.includes("alasan")) {
    return `💡 **Keuntungan Utama**:\n\n• **Efisiensi Pengembangan**: Memiliki banyak fitur bawaan siap pakai (otentikasi, routing, ORM, migration).\n• **Keamanan**: Proteksi bawaan dari serangan umum seperti SQL Injection, CSRF, dan XSS.\n• **Ekosistem & Komunitas Luas**: Banyak dokumentasi, package, dan dukungan industri yang memudahkan karirmu sebagai developer.`;
  }

  if (lower.includes("kode") || lower.includes("contoh") || lower.includes("implementasi")) {
    return `Berikut contoh sederhana implementasi yang sering digunakan:\n\n\`\`\`php\n// Contoh Route & Controller Sederhana\nRoute::get('/kursus', [KursusController::class, 'index']);\n\nclass KursusController extends Controller {\n    public function index() {\n        $data = Kursus::all();\n        return view('kursus.index', compact('data'));\n    }\n}\n\`\`\`\n\nKamu bisa mencoba membuat route dan controller serupa pada project latihanmu!`;
  }

  if (lower.includes("tips") || lower.includes("latihan") || lower.includes("bingung") || lower.includes("pemula")) {
    return `✨ **Tips Belajar untuk Pemula**:\n\n1. Selalu ketik kode sendiri, hindari copy-paste agar melatih memory otot (muscle memory).\n2. Pahami alur kerja *Request -> Route -> Controller -> View/Model*.\n3. Jangan takut dengan pesan error; pesan error adalah petunjuk terbaik untuk memperbaiki kode!`;
  }

  return `Terima kasih pertanyaannya! Terkait **${articleTitle || courseTitle || "materi ini"}**, fokuslah pada pemahaman konsep dasar sebelum beralih ke fitur tingkat lanjut. Jika ada error kode atau bagian penjelasan yang kurang jelas, silakan tanyakan detailnya kepada saya ya! 🚀`;
}
