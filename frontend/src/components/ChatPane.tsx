import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import type { ChatMessage } from "../types";

type ChatPaneProps = {
  messages: ChatMessage[];
  onSend: (content: string) => void;
  loading: boolean;
};

export const ChatPane: React.FC<ChatPaneProps> = ({ messages, onSend, loading }) => {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSend(input);
    setInput("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: "10px", boxSizing: "border-box" }}>
      <h2>Chat Assistant</h2>
      <div style={{ flex: 1, overflowY: "auto", border: "1px solid #ccc", marginBottom: "10px", padding: "10px", borderRadius: "5px" }}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              marginBottom: "10px",
              textAlign: msg.role === "user" ? "right" : "left",
            }}
          >
            <div
              style={{
                display: "inline-block",
                padding: "8px 12px",
                borderRadius: "10px",
                backgroundColor: msg.role === "user" ? "#d1e7dd" : "#E3F2FD",
                color: "#333",
                maxWidth: "70%"
              }}
            >
              <strong>{msg.role === "user" ? "You" : "Assistant"}:</strong>
              <div style={{ whiteSpace: "normal" }}>
                {msg.role === "assistant" ? (
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                ) : (
                  <div style={{ whiteSpace: "pre-wrap" }}>{msg.content}</div>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSubmit} style={{ display: "flex" }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your request..."
          disabled={loading}
          style={{ flex: 1, padding: "8px", borderRadius: "5px", border: "1px solid #ccc", marginRight: "5px" }}
        />
        <button type="submit" disabled={loading || !input.trim()} style={{ padding: "8px 16px", borderRadius: "5px", backgroundColor: "#007bff", color: "white", border: "none", cursor: "pointer" }}>
          {loading ? "..." : "Send"}
        </button>
      </form>
    </div>
  );
};

