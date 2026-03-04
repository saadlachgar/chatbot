import React, { useState, useRef, useEffect  } from "react";
import type { KeyboardEvent } from "react";
import TypingDots from "./component/TypingDots";
import MessageBubble from "./component/MessageBubble";
import SidebarItem from "./component/SidebarItem";
import type { ChatSession, Message  } from "./types";
import { delay, getResponse, uid } from "./engine";

export default function AppSaad() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeSession = sessions.find((s) => s.id === activeId) ?? null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSession?.messages, isTyping]);

  function newChat() {
    const session: ChatSession = {
      id: uid(),
      title: "New Chat",
      messages: [],
      createdAt: new Date(),
    };
    setSessions((prev) => [session, ...prev]);
    setActiveId(session.id);
  }

  function deleteSession(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeId === id)
      setActiveId(sessions.find((s) => s.id !== id)?.id ?? null);
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || isTyping) return;

    let currentId = activeId;

    if (!currentId) {
      const session: ChatSession = {
        id: uid(),
        title: text.slice(0, 28) + (text.length > 28 ? "…" : ""),
        messages: [],
        createdAt: new Date(),
      };
      setSessions((prev) => [session, ...prev]);
      setActiveId(session.id);
      currentId = session.id;
    }

    const userMsg: Message = {
      id: uid(),
      role: "user",
      text,
      timestamp: new Date(),
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === currentId
          ? {
              ...s,
              messages: [...s.messages, userMsg],
              title:
                s.messages.length === 0
                  ? text.slice(0, 28) + (text.length > 28 ? "…" : "")
                  : s.title,
            }
          : s
      )
    );
    setInput("");
    setIsTyping(true);

    const responseText = getResponse(text);
    await delay(Math.min(600 + responseText.length * 6, 1800));

    const botMsg: Message = {
      id: uid(),
      role: "bot",
      text: responseText,
      timestamp: new Date(),
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === currentId
          ? { ...s, messages: [...s.messages, botMsg] }
          : s
      )
    );
    setIsTyping(false);
    textareaRef.current?.focus();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div style={{ display: "flex", height: "100vh", background: "#0f0f17", color: "#e2e2f0", fontFamily: "'Outfit', sans-serif", overflow: "hidden" }}>

      {/* Sidebar */}
      <aside style={{ width: sidebarOpen ? 260 : 0, minWidth: sidebarOpen ? 260 : 0, overflow: "hidden", background: "#0a0a12", borderRight: "1px solid #1e1e2e", display: "flex", flexDirection: "column", transition: "width 0.25s ease, min-width 0.25s ease" }}>
        <div style={{ padding: "20px 16px 14px", borderBottom: "1px solid #1e1e2e" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <span style={{ fontSize: 22, color: "#818cf8" }}>⬡</span>
            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600, fontSize: 15, color: "#c7d2fe" }}>ChatBot</span>
          </div>
          <button onClick={newChat} style={{ width: "100%", background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.35)", color: "#a5b4fc", borderRadius: 8, padding: "9px 12px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'Outfit', sans-serif" }}>
            + New Chat
          </button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "10px 8px" }}>
          {sessions.length === 0 && <p style={{ color: "#3d3d60", fontSize: 12, fontStyle: "italic", padding: "12px 8px", fontFamily: "'IBM Plex Mono', monospace" }}>No chats yet. Start one!</p>}
          {sessions.map((s) => (
            <SidebarItem key={s.id} session={s} active={s.id === activeId} onClick={() => setActiveId(s.id)} onDelete={(e) => deleteSession(s.id, e)} />
          ))}
        </div>
        <div style={{ padding: "12px 14px", borderTop: "1px solid #1e1e2e" }}>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#3d3d60", letterSpacing: 1 }}>Rule-Based · No AI · TypeScript</span>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 20px", borderBottom: "1px solid #1e1e2e", background: "#0d0d15" }}>
          <button onClick={() => setSidebarOpen((v) => !v)} style={{ background: "none", border: "1px solid #2a2a3e", color: "#6b6b99", borderRadius: 6, padding: "4px 9px", cursor: "pointer", fontSize: 11, fontFamily: "monospace" }}>
            {sidebarOpen ? "◀" : "▶"}
          </button>
          <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: "#c0c0dc", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {activeSession ? activeSession.title : "ChatBot"}
          </span>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, background: "rgba(129,140,248,0.12)", color: "#818cf8", border: "1px solid rgba(129,140,248,0.25)", borderRadius: 20, padding: "2px 10px" }}>TypeScript</span>
        </header>

        <div style={{ flex: 1, overflowY: "auto", padding: "28px 20px", display: "flex", flexDirection: "column", gap: 6 }}>
          {!activeSession && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: "40px 20px" }}>
              <span style={{ fontSize: 48, color: "#6366f1" }}>⬡</span>
              <h2 style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.5 }}>ChatBot</h2>
              <p style={{ color: "#5a5a80", fontSize: 14, textAlign: "center", lineHeight: 1.7, fontFamily: "'IBM Plex Mono', monospace" }}>
                React + TypeScript · No AI · Rule-based engine
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginTop: 10 }}>
                {["Tell me a joke 😄", "What time is it?", "What is TypeScript?", "Meaning of life?"].map((s) => (
                  <button key={s} onClick={() => { setInput(s); textareaRef.current?.focus(); }}
                    style={{ background: "#18182a", border: "1px solid #252538", color: "#9090b8", borderRadius: 20, padding: "8px 16px", fontSize: 13, cursor: "pointer", fontFamily: "'Outfit', sans-serif" }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeSession?.messages.map((msg) => (
            <MessageBubble key={msg.id} msg={msg} />
          ))}

          {isTyping && (
            <div style={{ display: "flex", alignItems: "flex-end", gap: 10, marginBottom: 6 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#1e1e30", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #2a2a3e" }}>
                <span style={{ fontSize: 14 }}>🤖</span>
              </div>
              <div style={{ background: "#18182a", border: "1px solid #252538", borderRadius: 16, borderBottomLeftRadius: 4, padding: "12px 16px" }}>
                <TypingDots />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div style={{ padding: "16px 20px 20px", borderTop: "1px solid #1e1e2e", background: "#0d0d15" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, background: "#18182a", border: "1px solid #2a2a3e", borderRadius: 12, padding: "10px 14px" }}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message ChatBot… (Enter to send)"
              rows={1}
              disabled={isTyping}
              style={{ flex: 1, background: "transparent", border: "none", color: "#e2e2f0", fontSize: 14, lineHeight: 1.6, fontFamily: "'Outfit', sans-serif", maxHeight: 140, overflowY: "auto", outline: "none", resize: "none" }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || isTyping}
              style={{ background: "linear-gradient(135deg, #4f46e5, #6366f1)", border: "none", color: "#fff", width: 36, height: 36, borderRadius: 8, fontSize: 14, cursor: input.trim() && !isTyping ? "pointer" : "not-allowed", opacity: input.trim() && !isTyping ? 1 : 0.4, flexShrink: 0 }}>
              ➤
            </button>
          </div>
          <p style={{ marginTop: 8, fontSize: 11, color: "#2d2d48", fontFamily: "'IBM Plex Mono', monospace", textAlign: "center" }}>
            Shift+Enter for new line · Enter to send
          </p>
        </div>
      </main>
    </div>
  );
}

