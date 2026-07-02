"use client";

import { useRef } from "react";
import DodgeButton from "../components/DodgeButton";

export default function AskStep({ herName, onYes }) {
  const zoneRef = useRef(null);

  return (
    <>
      {herName && <p className="eyebrow">Hey {herName} 👋</p>}
      <p className="emoji-row">🐾💌</p>
      <h1>Veux-tu venir en date avec moi ?</h1>
      <div className="button-zone" ref={zoneRef}>
        <button type="button" className="btn btn-primary" onClick={onYes}>
          Oui ❤️
        </button>
        <DodgeButton zoneRef={zoneRef}>Non</DodgeButton>
      </div>
    </>
  );
}
