import React from "react";

export default function CharacterSelector({
  searchName,
  setSearchName,
  cachedChars,
  handleSearch,
  handleLoadCached,
  handleDeleteCached
}) {
  const suggestions = ["Moisés", "David", "Ester", "Pablo"];

  const handleSuggestionClick = (name) => {
    setSearchName(name);
    // Use short timeout to let the state update before triggering search
    setTimeout(handleSearch, 100);
  };

  return (
    <div className="search-wrap">
      <span className="search-icon">📜</span>
      <span className="search-label">¿Con quién deseas hablar hoy?</span>
      
      <div className="search-row">
        <input
          className="search-inp"
          placeholder="Ej. Moisés, David, Ester, Pablo..."
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <button className="search-btn" onClick={handleSearch}>
          BUSCAR
        </button>
      </div>

      {/* Suggestions */}
      <div className="sugs">
        {suggestions.map((name) => (
          <button 
            className="sug" 
            key={name} 
            onClick={() => handleSuggestionClick(name)}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Cached Characters list */}
      {cachedChars.length > 0 && (
        <div className="cached-section">
          <div className="cached-title">Personajes en la Memoria</div>
          <div className="cached-list">
            {cachedChars.map((name) => (
              <button
                className="cached-btn"
                key={name}
                onClick={() => handleLoadCached(name)}
              >
                <span className="cached-dot"></span>
                <span style={{ textTransform: "capitalize" }}>{name}</span>
                <button
                  className="del-cached"
                  onClick={(e) => handleDeleteCached(e, name)}
                  title="Eliminar de memoria"
                >
                  ✕
                </button>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
