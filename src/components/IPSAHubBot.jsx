import React, { useState, useRef, useEffect } from "react";
import {
  X,
  Send,
  Sparkles,
  RotateCcw,
  Bot
} from "lucide-react";
import { GoogleGenerativeAI } from "@google/generative-ai";

const SYSTEM_INSTRUCTION =
  "You are the IPSA Study Assistant, an intelligent academic doubt-solving companion for IPS Academy students. " +
  "Your primary goal is to assist students with Previous Year Questions (PYQs), academic study materials, syllabus, notes, " +
  "subject concepts, and exam preparation tips. Provide clear, structured, encouraging, and accurate academic guidance. " +
  "Format formulas and key takeaways cleanly.";

const INITIAL_MESSAGES = [
  {
    id: "welcome",
    role: "assistant",
    text: "Hi there! 👋 I am the **IPSA Study Assistant** (Powered by Gemini AI). How can I help you today with your Previous Year Questions (PYQs), notes, or subject doubts?",
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }
];

const SUGGESTIONS = [
  "PYQs for Mathematics-I",
  "Important topics in PPS (C Lang)",
  "How to prepare for Physics mid-sem?",
  "Where can I find syllabus & notes?"
];

export default function IPSAHubBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll chat to latest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
      setHasNewMessage(false);
    }
  }, [isOpen, messages]);

  // Send message handler
  const handleSendMessage = async (textToSend) => {
    const query = (typeof textToSend === "string" ? textToSend : inputMessage).trim();
    if (!query || isLoading) return;

    const userTimestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg = {
      id: "user-" + Date.now(),
      role: "user",
      text: query,
      timestamp: userTimestamp
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage("");
    setIsLoading(true);

    try {
      let botReply = "";

      // 1. First attempt to call the backend serverless route /api/chat
      let response;
      try {
        response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: query })
        });
      } catch (networkErr) {
        response = null;
      }

      if (response && response.ok) {
        const data = await response.json();
        botReply = data.answer || "I received your query but didn't get an answer.";
      } else {
        // Fallback: If backend returned error or not reachable, check if client-side API key is present
        const clientApiKey =
          (typeof import.meta !== "undefined" && import.meta.env?.VITE_GEMINI_API_KEY) ||
          (typeof process !== "undefined" && process.env?.GEMINI_API_KEY);

        if (clientApiKey && clientApiKey !== "your_gemini_api_key_here") {
          const genAI = new GoogleGenerativeAI(clientApiKey);
          try {
            const model = genAI.getGenerativeModel({
              model: "gemini-3.6-flash",
              systemInstruction: SYSTEM_INSTRUCTION
            });
            const result = await model.generateContent(query);
            const resp = await result.response;
            botReply = resp.text();
          } catch (modelErr) {
            console.warn("Retrying with gemini-3.8-flash...", modelErr);
            const fallbackModel = genAI.getGenerativeModel({
              model: "gemini-3.8-flash",
              systemInstruction: SYSTEM_INSTRUCTION
            });
            const result = await fallbackModel.generateContent(query);
            const resp = await result.response;
            botReply = resp.text();
          }
        } else {
          // Both failed: report clear configuration message
          const errData = response ? await response.json().catch(() => ({})) : {};
          botReply =
            errData.error ||
            "Could not connect to Gemini API. Please make sure your `GEMINI_API_KEY` is configured in `.env.local`.";
        }
      }

      const botMsg = {
        id: "bot-" + Date.now(),
        role: "assistant",
        text: botReply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };

      setMessages((prev) => [...prev, botMsg]);
      if (!isOpen) setHasNewMessage(true);
    } catch (err) {
      console.error("Error asking IPSA Study Assistant:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: "bot-err-" + Date.now(),
          role: "assistant",
          text: `⚠️ ${err.message || "Sorry, I encountered an issue generating a response. Please check your API key or network connection and try again."}`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const resetChat = () => {
    setMessages(INITIAL_MESSAGES);
    setInputMessage("");
  };

  return (
    <div
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
      }}
    >
      {/* Floating Chat Box */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="IPSA Study Assistant"
          style={{
            position: "fixed",
            bottom: "102px",
            right: "24px",
            width: "350px",
            height: "480px",
            maxWidth: "calc(100vw - 32px)",
            maxHeight: "calc(100vh - 120px)",
            backgroundColor: "#FFFFFF",
            borderRadius: "16px",
            boxShadow:
              "0 20px 40px -10px rgba(6, 102, 82, 0.3), 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(6, 102, 82, 0.15)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            zIndex: 9999,
            animation: "ipsaBotPopIn 0.22s cubic-bezier(0.16, 1, 0.3, 1)"
          }}
        >
          {/* Header Bar - IPSA Green */}
          <div
            style={{
              background: "linear-gradient(135deg, #066652 0%, #044d3e 100%)",
              color: "#FFFFFF",
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid rgba(255, 255, 255, 0.1)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  backgroundColor: "#FFFFFF",
                  border: "2px solid rgba(255, 255, 255, 0.7)",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  boxShadow: "0 2px 6px rgba(0,0,0,0.15)"
                }}
              >
                <img
                  src="/bot-avatar.png"
                  alt="IPSA Bot"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center 15%"
                  }}
                />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: "14.5px", letterSpacing: "0.2px" }}>
                  IPSA Study Assistant
                </div>
                <div
                  style={{
                    fontSize: "11px",
                    color: "rgba(255, 255, 255, 0.85)",
                    display: "flex",
                    alignItems: "center",
                    gap: "5px"
                  }}
                >
                  <span
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      backgroundColor: "#4ADE80",
                      display: "inline-block"
                    }}
                  />
                  Powered by Gemini AI
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <button
                onClick={resetChat}
                title="Reset conversation"
                aria-label="Reset conversation"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "rgba(255, 255, 255, 0.85)",
                  cursor: "pointer",
                  padding: "6px",
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background 0.15s, color 0.15s"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.15)";
                  e.currentTarget.style.color = "#FFFFFF";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = "rgba(255, 255, 255, 0.85)";
                }}
              >
                <RotateCcw size={15} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close chat"
                aria-label="Close chat"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "rgba(255, 255, 255, 0.9)",
                  cursor: "pointer",
                  padding: "6px",
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background 0.15s, color 0.15s"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.15)";
                  e.currentTarget.style.color = "#FFFFFF";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = "rgba(255, 255, 255, 0.9)";
                }}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Chat Messages Thread */}
          <div
            style={{
              flex: 1,
              padding: "14px",
              overflowY: "auto",
              backgroundColor: "#F9FAF9",
              display: "flex",
              flexDirection: "column",
              gap: "12px"
            }}
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: isUser ? "flex-end" : "flex-start",
                    maxWidth: "100%"
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "6px",
                      maxWidth: "86%",
                      flexDirection: isUser ? "row-reverse" : "row"
                    }}
                  >
                    {!isUser && (
                      <div
                        style={{
                          width: "26px",
                          height: "26px",
                          borderRadius: "50%",
                          backgroundColor: "#066652",
                          color: "#fff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          marginTop: "2px",
                          overflow: "hidden",
                          border: "1px solid rgba(6, 102, 82, 0.2)"
                        }}
                      >
                        <img
                          src="/bot-avatar.png"
                          alt="Bot"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            objectPosition: "center 15%"
                          }}
                        />
                      </div>
                    )}
                    <div
                      style={{
                        padding: "9px 13px",
                        borderRadius: isUser
                          ? "14px 14px 2px 14px"
                          : "14px 14px 14px 2px",
                        backgroundColor: isUser ? "#066652" : "#FFFFFF",
                        color: isUser ? "#FFFFFF" : "#1F2937",
                        fontSize: "13px",
                        lineHeight: "1.45",
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                        boxShadow: isUser
                          ? "0 2px 6px rgba(6, 102, 82, 0.25)"
                          : "0 1px 3px rgba(0, 0, 0, 0.06), 0 0 0 1px rgba(0, 0, 0, 0.04)"
                      }}
                    >
                      {msg.text}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: "10px",
                      color: "#9CA3AF",
                      marginTop: "3px",
                      marginRight: isUser ? "4px" : "0px",
                      marginLeft: isUser ? "0px" : "32px"
                    }}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isLoading && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  alignSelf: "flex-start"
                }}
              >
                <div
                  style={{
                    width: "26px",
                    height: "26px",
                    borderRadius: "50%",
                    backgroundColor: "#066652",
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    overflow: "hidden"
                  }}
                >
                  <img
                    src="/bot-avatar.png"
                    alt="Bot"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "center 15%"
                    }}
                  />
                </div>
                <div
                  style={{
                    padding: "10px 14px",
                    backgroundColor: "#FFFFFF",
                    borderRadius: "14px 14px 14px 2px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.06), 0 0 0 1px rgba(0, 0, 0, 0.04)"
                  }}
                >
                  <span
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      backgroundColor: "#066652",
                      animation: "ipsaDotBounce 1.2s infinite ease-in-out",
                      animationDelay: "0s"
                    }}
                  />
                  <span
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      backgroundColor: "#066652",
                      animation: "ipsaDotBounce 1.2s infinite ease-in-out",
                      animationDelay: "0.2s"
                    }}
                  />
                  <span
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      backgroundColor: "#066652",
                      animation: "ipsaDotBounce 1.2s infinite ease-in-out",
                      animationDelay: "0.4s"
                    }}
                  />
                </div>
              </div>
            )}

            {/* Quick Suggestion Chips (shown initially) */}
            {messages.length <= 1 && (
              <div style={{ marginTop: "4px" }}>
                <div
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    color: "#6B7280",
                    marginBottom: "6px",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px"
                  }}
                >
                  Suggested Queries
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {SUGGESTIONS.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(item)}
                      style={{
                        textAlign: "left",
                        padding: "7px 10px",
                        fontSize: "12px",
                        borderRadius: "8px",
                        border: "1px solid #BCE2D9",
                        backgroundColor: "#FFFFFF",
                        color: "#066652",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                        fontWeight: 500
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#E6F3F0";
                        e.currentTarget.style.borderColor = "#066652";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "#FFFFFF";
                        e.currentTarget.style.borderColor = "#BCE2D9";
                      }}
                    >
                      💡 {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Box Footer */}
          <div
            style={{
              padding: "10px 12px",
              backgroundColor: "#FFFFFF",
              borderTop: "1px solid #E5E9E8",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <input
              ref={inputRef}
              type="text"
              placeholder="Ask a doubt about PYQs, syllabus..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              style={{
                flex: 1,
                padding: "9px 12px",
                borderRadius: "20px",
                border: "1px solid #CBD5E1",
                fontSize: "13px",
                outline: "none",
                backgroundColor: "#F8FAFC",
                color: "#1E293B",
                transition: "border-color 0.15s, box-shadow 0.15s"
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#066652";
                e.target.style.boxShadow = "0 0 0 2px rgba(6, 102, 82, 0.18)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#CBD5E1";
                e.target.style.boxShadow = "none";
              }}
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputMessage.trim() || isLoading}
              aria-label="Send message"
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                backgroundColor: !inputMessage.trim() || isLoading ? "#E2E8F0" : "#066652",
                color: !inputMessage.trim() || isLoading ? "#94A3B8" : "#FFFFFF",
                border: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: !inputMessage.trim() || isLoading ? "not-allowed" : "pointer",
                flexShrink: 0,
                transition: "background-color 0.15s, transform 0.1s"
              }}
              onMouseDown={(e) => {
                if (inputMessage.trim() && !isLoading) {
                  e.currentTarget.style.transform = "scale(0.94)";
                }
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Floating Trigger Container (Speech Bubble + Mascot Avatar) */}
      <div
        style={{
          position: "fixed",
          bottom: "24px",
          right: "24px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          zIndex: 9999
        }}
      >
        {/* Callout Speech Bubble */}
        {!isOpen && (
          <div
            onClick={() => setIsOpen(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setIsOpen(true);
            }}
            title="Click to ask a doubt!"
            style={{
              backgroundColor: "#FFFFFF",
              color: "#066652",
              fontWeight: 700,
              fontSize: "13px",
              padding: "7px 14px",
              borderRadius: "14px",
              border: "1px solid rgba(6, 102, 82, 0.16)",
              boxShadow: "0 6px 18px rgba(6, 102, 82, 0.16), 0 2px 6px rgba(0, 0, 0, 0.06)",
              cursor: "pointer",
              position: "relative",
              userSelect: "none",
              animation: "ipsaMascotHover 3s ease-in-out infinite",
              transition: "transform 0.18s ease, box-shadow 0.18s ease",
              display: "flex",
              alignItems: "center",
              gap: "4px"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.05)";
              e.currentTarget.style.boxShadow =
                "0 8px 22px rgba(6, 102, 82, 0.22), 0 3px 8px rgba(0, 0, 0, 0.08)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
              e.currentTarget.style.boxShadow =
                "0 6px 18px rgba(6, 102, 82, 0.16), 0 2px 6px rgba(0, 0, 0, 0.06)";
            }}
          >
            <span>Ask IPSA Bot! ✨</span>
            {/* Triangular speech bubble tail pointing right towards the mascot */}
            <div
              style={{
                position: "absolute",
                right: "-6px",
                top: "50%",
                transform: "translateY(-50%) rotate(45deg)",
                width: "10px",
                height: "10px",
                backgroundColor: "#FFFFFF",
                borderTop: "1px solid rgba(6, 102, 82, 0.16)",
                borderRight: "1px solid rgba(6, 102, 82, 0.16)"
              }}
            />
          </div>
        )}

        {/* 3D Robot Mascot Trigger Avatar */}
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? "Close IPSA Study Assistant" : "Open IPSA Study Assistant"}
          title="IPSA Study Assistant"
          style={{
            position: "relative",
            width: "65px",
            height: "65px",
            borderRadius: "50%",
            border: "3px solid #066652",
            backgroundColor: "#FFFFFF",
            boxShadow: "0 10px 25px rgba(6, 102, 82, 0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            padding: 0,
            overflow: "hidden",
            animation: "ipsaMascotHover 3s ease-in-out infinite",
            transition: "transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "scale(1.08)";
            e.currentTarget.style.boxShadow =
              "0 14px 32px rgba(6, 102, 82, 0.35), 0 4px 12px rgba(0, 0, 0, 0.1)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.boxShadow = "0 10px 25px rgba(6, 102, 82, 0.25)";
          }}
        >
          {/* Mascot 3D Robot Image */}
          <img
            src="/bot-avatar.png"
            alt="IPSA Bot Mascot"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 15%",
              display: "block",
              pointerEvents: "none"
            }}
          />

          {/* Close overlay icon when open */}
          {isOpen && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "rgba(6, 102, 82, 0.85)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                borderRadius: "50%",
                animation: "ipsaBotPopIn 0.15s ease-out"
              }}
            >
              <X size={28} />
            </div>
          )}

          {/* Pulse badge when closed with new messages */}
          {!isOpen && hasNewMessage && (
            <span
              style={{
                position: "absolute",
                top: "2px",
                right: "2px",
                width: "13px",
                height: "13px",
                backgroundColor: "#EF4444",
                borderRadius: "50%",
                border: "2px solid #FFFFFF"
              }}
            />
          )}
        </button>
      </div>

      {/* Embedded Animations Keyframes */}
      <style>{`
        @keyframes ipsaMascotHover {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-7px);
          }
        }
        @keyframes ipsaBotPopIn {
          0% {
            opacity: 0;
            transform: scale(0.92) translateY(12px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        @keyframes ipsaDotBounce {
          0%, 80%, 100% {
            transform: scale(0.6);
            opacity: 0.4;
          }
          40% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
