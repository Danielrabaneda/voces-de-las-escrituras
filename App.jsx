import { useState, useRef, useEffect, useCallback } from "react";
import { 
  loadCharacterFromCache, 
  saveCharacterToCache, 
  removeCharacterFromCache, 
  listCachedCharacters 
} from "./src/utils/storage";
import { 
  buildFullCharacter, 
  fetchSection, 
  callOpenRouter, 
  buildSystemPrompt 
} from "./src/services/api";
import {
  speak,
  stopSpeaking,
  setVoiceMuted,
  isVoiceMuted
} from "./src/utils/speech";

import Particles from "./src/components/Particles";
import CharacterSelector from "./src/components/CharacterSelector";
import BuildingLoader from "./src/components/BuildingLoader";
import CharacterProfile from "./src/components/CharacterProfile";
import ChatInterface from "./src/components/ChatInterface";

// Polyfill for window.storage when not natively provided
if (typeof window !== "undefined" && !window.storage) {
  window.storage = {
    get: async (key) => {
      try {
        const val = localStorage.getItem(key);
        return val ? { value: val } : null;
      } catch (e) {
        console.error("Polyfill storage.get error:", e);
        return null;
      }
    },
    set: async (key, value) => {
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        console.error("Polyfill storage.set error:", e);
      }
    },
    delete: async (key) => {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        console.error("Polyfill storage.delete error:", e);
      }
    },
    list: async (prefix) => {
      try {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith(prefix)) {
            keys.push(key);
          }
        }
        return keys;
      } catch (e) {
        console.error("Polyfill storage.list error:", e);
        return [];
      }
    }
  };
}

async function updateCharacterSection(name, section, newData) {
  const existing = await loadCharacterFromCache(name);
  if (!existing) return;
  existing[section] = newData;
  existing.systemPrompt = buildSystemPrompt(existing);
  existing.lastUpdated = new Date().toISOString();
  await saveCharacterToCache(name, existing);
  return existing;
}

export default function App() {
  const [apiKey, setApiKey] = useState(() => {
    try {
      return localStorage.getItem("openrouter_api_key") || "";
    } catch {
      return "";
    }
  });
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [keyInput, setKeyInput] = useState("");

  const [phase, setPhase] = useState("search"); // search | building | profile | chat
  const [searchName, setSearchName] = useState("");
  const [character, setCharacter] = useState(null);
  const [cachedChars, setCachedChars] = useState([]);
  const [buildProgress, setBuildProgress] = useState({ section: "", step: 0, total: 6, completedSections: [] });
  const [activeTab, setActiveTab] = useState("profile");
  const [refreshingSection, setRefreshingSection] = useState(null);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");

  const convRef = useRef([]);
  const recognitionRef = useRef();

  const loadMemoryList = useCallback(async () => {
    const keys = await listCachedCharacters();
    const names = keys.map((k) => k.replace("character:", "").replace(/_/g, " "));
    setCachedChars(names);
  }, []);

  useEffect(() => {
    loadMemoryList();
  }, [phase, loadMemoryList]);

  const handleSearch = async () => {
    if (!searchName.trim()) return;
    setError("");
    const formattedName = searchName.trim();
    
    // Check cache first
    const cached = await loadCharacterFromCache(formattedName);
    if (cached) {
      setCharacter(cached);
      setPhase("profile");
      return;
    }
    
    // Check API Key first
    if (!apiKey || apiKey === "TU_API_KEY_AQUI") {
      setShowKeyModal(true);
      return;
    }

    // Build fresh
    setPhase("building");
    try {
      const char = await buildFullCharacter(formattedName, apiKey, (section, step, total, completedSections) => {
        setBuildProgress({ section, step, total, completedSections: completedSections || [] });
      });
      await saveCharacterToCache(char.name, char);
      setCharacter(char);
      setPhase("profile");
    } catch (e) {
      setError(e.message || "Error al construir el personaje. Comprueba tu clave API.");
      setPhase("search");
    }
  };

  const handleLoadCached = async (name) => {
    const cached = await loadCharacterFromCache(name);
    if (cached) {
      setCharacter(cached);
      setPhase("profile");
    }
  };

  const handleDeleteCached = async (e, name) => {
    e.stopPropagation();
    if (window.confirm(`¿Seguro que deseas eliminar a ${name} de la memoria?`)) {
      await removeCharacterFromCache(name);
      loadMemoryList();
    }
  };

  const handleRefreshSection = async (section) => {
    if (!character) return;
    if (!apiKey || apiKey === "TU_API_KEY_AQUI") {
      setShowKeyModal(true);
      return;
    }
    setRefreshingSection(section);
    try {
      const newData = await fetchSection(character.name, section, apiKey);
      const updated = await updateCharacterSection(character.name, section, newData);
      setCharacter({ ...updated });
    } catch (e) {
      setError("Error al actualizar la sección.");
    }
    setRefreshingSection(null);
  };

  // Automatic Mic Activation after greeting or assistant response
  const startListeningAuto = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    setTimeout(() => {
      try {
        if (recognitionRef.current) {
          try { recognitionRef.current.stop(); } catch (_) {}
        }
        const r = new SR();
        r.lang = "es-ES";
        r.interimResults = false;
        r.onresult = (e) => {
          setListening(false);
          const transcript = e.results?.[0]?.[0]?.transcript;
          if (transcript && transcript.trim()) {
            sendMsgRef.current?.(transcript);
          }
        };
        r.onend = () => setListening(false);
        r.onerror = () => setListening(false);
        recognitionRef.current = r;
        r.start();
        setListening(true);
      } catch (err) {
        console.error("Error starting auto-listening:", err);
        setListening(false);
      }
    }, 600);
  }, []);

  const startChat = async () => {
    if (!apiKey || apiKey === "TU_API_KEY_AQUI") {
      setShowKeyModal(true);
      return;
    }
    setMessages([]);
    convRef.current = [];
    setPhase("chat");
    setIsTyping(true);
    setError("");
    try {
      const greeting = await callOpenRouter(
        [{ role: "user", content: "Saluda al usuario con un saludo extremadamente corto y cálido de una sola frase (ej. 'Que la paz de Jehová sea contigo'). NUNCA te presentes detalladamente, ni hagas preguntas, ni hables de tu vida, ni sugieras temas. Sé muy breve." }],
        buildSystemPrompt(character),
        apiKey
      );
      const msg = { role: "assistant", content: greeting };
      convRef.current = [msg];
      setMessages([msg]);
      setIsTyping(false);
      setIsSpeaking(true);
      speak(greeting, () => {
        setIsSpeaking(false);
        startListeningAuto();
      }, character.gender || "male");
    } catch (e) {
      setIsTyping(false);
      setError("Error al iniciar conversación. Comprueba tu conexión o API Key.");
    }
  };

  const sendMsgRef = useRef(null);

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isTyping) return;
    const userMsg = { role: "user", content: text };
    const MAX_HISTORY = 12;
    const trimmed = convRef.current.slice(-MAX_HISTORY);
    const newConv = [...trimmed, userMsg];
    convRef.current = [...convRef.current, userMsg];
    setMessages([...convRef.current]);
    setInput("");
    setIsTyping(true);
    setError("");
    stopSpeaking();
    setIsSpeaking(false);

    try {
      const reply = await callOpenRouter(newConv, buildSystemPrompt(character), apiKey);
      const aMsg = { role: "assistant", content: reply };
      convRef.current = [...convRef.current, aMsg];
      setMessages([...convRef.current]);
      setIsSpeaking(true);
      speak(reply, () => {
        setIsSpeaking(false);
        startListeningAuto();
      }, character.gender || "male");
    } catch (e) {
      setError("Error al responder. Comprueba tu cuota o clave API de OpenRouter.");
    }
    setIsTyping(false);
  }, [isTyping, character, apiKey, startListeningAuto]);

  useEffect(() => { sendMsgRef.current = sendMessage; }, [sendMessage]);

  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert("Tu navegador no soporta reconocimiento de voz nativo.");
      return;
    }
    stopSpeaking();
    setIsSpeaking(false);
    try {
      const r = new SR();
      r.lang = "es-ES";
      r.interimResults = false;
      r.onresult = (e) => {
        setListening(false);
        const transcript = e.results?.[0]?.[0]?.transcript;
        if (transcript && transcript.trim()) {
          sendMessage(transcript);
        }
      };
      r.onend = () => setListening(false);
      r.onerror = () => setListening(false);
      recognitionRef.current = r;
      r.start();
      setListening(true);
    } catch (err) {
      console.error("Error starting manual listening:", err);
      setListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (_) {}
    }
    setListening(false);
  };

  const toggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    setVoiceMuted(nextMute);
  };

  const reset = () => {
    stopSpeaking();
    stopListening();
    setIsSpeaking(false);
    setPhase("search");
    setCharacter(null);
    setMessages([]);
    setSearchName("");
    setError("");
    convRef.current = [];
  };

  return (
    <>
      <Particles />

      {/* API KEY CONFIGURATION MODAL */}
      {showKeyModal && (
        <div className="modal" onClick={() => { if(apiKey) setShowKeyModal(false); }}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">🔑 Clave de OpenRouter 🔑</div>
            <p className="modal-desc">
              Introduce tu clave API de OpenRouter para acceder a las Escrituras.<br />
              <small style={{ opacity: .55 }}>Se mantendrá en memoria local y nunca se enviará fuera de OpenRouter.</small>
            </p>
            <input
              className="modal-input"
              type="password"
              placeholder="sk-or-v1-..."
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
            />
            <button
              className="modal-btn"
              onClick={() => {
                if (keyInput.trim()) {
                  const key = keyInput.trim();
                  setApiKey(key);
                  try {
                    localStorage.setItem("openrouter_api_key", key);
                  } catch (e) {
                    console.error(e);
                  }
                  setShowKeyModal(false);
                }
              }}
            >
              GUARDAR CLAVE
            </button>
          </div>
        </div>
      )}

      <div className="app">
        <button 
          className="settings-trigger" 
          onClick={() => { setKeyInput(apiKey); setShowKeyModal(true); }}
          title="Configurar Clave de API de OpenRouter"
        >
          ⚙️ CLAVE API
        </button>
        {/* HEADER */}
        <header className="header">
          <h1>VOCES DE LAS ESCRITURAS</h1>
          <p>Conversaciones íntimas con personajes de la Biblia</p>
          <div className="divider"></div>
        </header>

        {/* CONTAINER */}
        <div className="card">
          <div className="corner corner-tl"></div>
          <div className="corner corner-tr"></div>
          <div className="corner corner-bl"></div>
          <div className="corner corner-br"></div>

          {/* PHASE 1: SEARCH CHARACTER */}
          {phase === "search" && (
            <CharacterSelector
              searchName={searchName}
              setSearchName={setSearchName}
              cachedChars={cachedChars}
              handleSearch={handleSearch}
              handleLoadCached={handleLoadCached}
              handleDeleteCached={handleDeleteCached}
            />
          )}

          {/* PHASE 2: CREATION LOADER */}
          {phase === "building" && (
            <BuildingLoader buildProgress={buildProgress} />
          )}

          {/* PHASE 3: CHARACTER PROFILE CARD */}
          {phase === "profile" && character && (
            <CharacterProfile
              character={character}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              refreshingSection={refreshingSection}
              handleRefreshSection={handleRefreshSection}
              startChat={startChat}
              reset={reset}
            />
          )}

          {/* PHASE 4: CHAT ROOM */}
          {phase === "chat" && character && (
            <ChatInterface
              character={character}
              messages={messages}
              input={input}
              setInput={setInput}
              isTyping={isTyping}
              isSpeaking={isSpeaking}
              isMuted={isMuted}
              listening={listening}
              error={error}
              sendMessage={sendMessage}
              startListening={startListening}
              stopListening={stopListening}
              toggleMute={toggleMute}
              setPhase={setPhase}
              reset={reset}
            />
          )}
        </div>
      </div>
    </>
  );
}
