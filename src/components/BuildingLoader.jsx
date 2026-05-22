import React from "react";

const PROGRESS_LABELS = {
  profile: "Analizando personalidad...",
  historical: "Investigando contexto histórico...",
  biography: "Recopilando vida y hechos...",
  theology: "Estudiando fe y enseñanzas...",
  verses: "Buscando versículos en la Traducción del Nuevo Mundo...",
  meta: "Compilando rasgos y metadatos...",
};

const SECTIONS = [
  { id: "profile", label: "Personalidad" },
  { id: "historical", label: "Contexto" },
  { id: "biography", label: "Biografía" },
  { id: "theology", label: "Fe" },
  { id: "verses", label: "Versículos" }
];

export default function BuildingLoader({ buildProgress }) {
  const percentage = (buildProgress.step / buildProgress.total) * 100;

  return (
    <div className="building-wrap">
      <span className="building-cross">📜</span>
      <div className="build-label">Dando vida al personaje...</div>
      <div className="build-step">
        {PROGRESS_LABELS[buildProgress.section] || "Conectando con las Escrituras..."}
      </div>
      
      <div className="progress-track">
        <div 
          className="progress-fill" 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>

      <div className="progress-sections">
        {SECTIONS.map(({ id, label }) => {
          const isDone = buildProgress.completedSections.includes(id);
          const isActive = buildProgress.section === id;
          
          let cls = "prog-sec pending";
          if (isDone) cls = "prog-sec done";
          else if (isActive) cls = "prog-sec active";
          
          return (
            <span className={cls} key={id}>
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
