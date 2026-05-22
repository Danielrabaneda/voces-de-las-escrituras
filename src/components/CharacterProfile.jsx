import React from "react";

const SECTION_META = {
  profile:    { label: "Personalidad",       icon: "🧬", color: "#c4953a" },
  historical: { label: "Contexto histórico", icon: "🏛", color: "#7a9e6e" },
  biography:  { label: "Vida y hechos",      icon: "📖", color: "#8e7bbf" },
  theology:   { label: "Fe y enseñanzas",    icon: "✝",  color: "#c4603a" },
  verses:     { label: "Versículos clave",   icon: "📜", color: "#3a8ec4" },
};

export default function CharacterProfile({
  character,
  activeTab,
  setActiveTab,
  refreshingSection,
  handleRefreshSection,
  startChat,
  reset
}) {
  if (!character) return null;

  return (
    <div style={{ animation: "fadeIn .4s ease" }}>
      <div className="profile-header">
        <div className="p-avatar">
          {character.emoji || "📜"}
        </div>
        <div className="p-info">
          <h2 className="p-name">{character.name}</h2>
          <div className="p-era">{character.era}</div>
          <p className="p-desc">{character.description}</p>
        </div>
        <div className="p-actions">
          <button className="chat-start-btn" onClick={startChat}>
            HABLAR CON ÉL
          </button>
          <button className="back-sm" onClick={reset}>
            ✕ VOLVER
          </button>
        </div>
      </div>

      {/* Tabs list */}
      <div className="tabs">
        {Object.keys(SECTION_META).map((key) => (
          <button
            key={key}
            className={`tab ${activeTab === key ? "active" : ""}`}
            onClick={() => setActiveTab(key)}
          >
            <span>{SECTION_META[key].icon}</span>
            {SECTION_META[key].label}
          </button>
        ))}
      </div>

      {/* Tab view content */}
      <div className="tab-content">
        <div className="tab-header">
          <span className="tab-title">{SECTION_META[activeTab].label}</span>
          <button 
            className="refresh-btn"
            onClick={() => handleRefreshSection(activeTab)}
            disabled={refreshingSection !== null}
          >
            {refreshingSection === activeTab ? (
              <>
                <span className="spinning">⏳</span> Actualizando...
              </>
            ) : (
              <>🔄 Re-escribir</>
            )}
          </button>
        </div>

        {activeTab === "verses" ? (
          <ul className="verses-list">
            {Array.isArray(character.verses) ? (
              character.verses.map((v, i) => (
                <li className="verse-item" key={i}>
                  {v}
                </li>
              ))
            ) : (
              <li className="verse-item">{character.verses}</li>
            )}
          </ul>
        ) : (
          <p>{character[activeTab]}</p>
        )}
      </div>
    </div>
  );
}
