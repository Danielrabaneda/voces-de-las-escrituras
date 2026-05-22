import React, { useRef, useEffect } from "react";

export default function ChatInterface({
  character,
  messages,
  input,
  setInput,
  isTyping,
  isSpeaking,
  isMuted,
  listening,
  error,
  sendMessage,
  startListening,
  stopListening,
  toggleMute,
  setPhase,
  reset
}) {
  const msgEndRef = useRef(null);

  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      sendMessage(input);
    }
  };

  return (
    <>
      <div className="chat-top">
        <div className="c-avatar">
          {character.emoji || "📜"}
          {isSpeaking && <div className="speak-ring"></div>}
        </div>
        <div>
          <div className="c-name">{character.name}</div>
          <div className="c-sub">{character.era}</div>
        </div>
        <div className="c-actions">
          <button className="profile-btn" onClick={() => setPhase("profile")}>
            👁 VER PERFIL
          </button>
          <button className="back-sm" onClick={reset}>
            ✕ SALIR
          </button>
        </div>
      </div>

      {/* Error bar */}
      {error && <div className="err">{error}</div>}

      {/* Messages viewport */}
      <div className="msgs">
        {messages.map((m, idx) => (
          <div className={`msg ${m.role === "user" ? "user" : "assistant"}`} key={idx}>
            <span className="msg-ico">
              {m.role === "user" ? "👤" : (character.emoji || "📜")}
            </span>
            <div className="bubble">
              {m.content}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="msg assistant">
            <span className="msg-ico">{character.emoji || "📜"}</span>
            <div className="bubble">
              <div className="dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}

        <div ref={msgEndRef} />
      </div>

      {/* Chat Input panel */}
      <div className="inp-row">
        <button
          className={`ico-btn ${listening ? "on" : ""}`}
          onClick={listening ? stopListening : startListening}
          title={listening ? "Detener reconocimiento" : "Hablar por voz"}
        >
          {listening ? "⏹" : "🎙"}
        </button>
        
        <input
          className="chat-inp"
          placeholder={listening ? "Escuchando tu voz..." : `Escribe un mensaje para ${character.name}...`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isTyping || listening}
        />
        
        <button
          className="ico-btn"
          onClick={toggleMute}
          title={isMuted ? "Activar Voz" : "Silenciar Voz"}
          style={{ color: isMuted ? "var(--red)" : "var(--gold-d)", borderColor: isMuted ? "var(--red)" : "var(--gold-d)" }}
        >
          {isMuted ? "🔇" : "🔊"}
        </button>
        
        <button 
          className="send" 
          onClick={() => sendMessage(input)} 
          disabled={isTyping || !input.trim() || listening}
        >
          {"📨"}
        </button>
      </div>
    </>
  );
}
