"use client";

import { useState } from "react";
import FloatingHearts from "./components/FloatingHearts";
import AskStep from "./steps/AskStep";
import SurpriseStep from "./steps/SurpriseStep";
import VibeStep from "./steps/VibeStep";
import ScheduleStep from "./steps/ScheduleStep";
import FinalStep from "./steps/FinalStep";

// Mets son prénom ici si tu veux un petit coucou personnalisé sur la première page.
const HER_NAME = "";

export default function DateProposal() {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState({ food: null, date: "", time: "" });

  const next = () => setStep((s) => s + 1);
  const patchAnswers = (patch) => setAnswers((a) => ({ ...a, ...patch }));

  return (
    <main className="stage">
      <FloatingHearts />
      <div className="card" key={step}>
        {step === 1 && <AskStep herName={HER_NAME} onYes={next} />}
        {step === 2 && <SurpriseStep onNext={next} />}
        {step === 3 && (
          <VibeStep value={answers.food} onSelect={(food) => patchAnswers({ food })} onNext={next} />
        )}
        {step === 4 && <ScheduleStep answers={answers} onChange={patchAnswers} onConfirm={next} />}
        {step === 5 && <FinalStep answers={answers} />}
      </div>
    </main>
  );
}
