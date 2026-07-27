"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const NTFY_TOPIC = "adame-date-f629314e2491";

const FOOD_OPTIONS = [
  { key: "pizza", label: "Pizza", emoji: "🍕" },
  { key: "sushi", label: "Sushi", emoji: "🍣" },
  { key: "burger", label: "Burger", emoji: "🍔" },
  { key: "pasta", label: "Pâtes", emoji: "🍝" },
  { key: "tacos", label: "Tacos", emoji: "🌮" },
  { key: "ramen", label: "Ramen", emoji: "🍜" },
];

const STEPS = ["ask", "confirm", "schedule", "food", "massage", "final"];
const DODGE_RADIUS = 110;

function formatDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export default function DateProposal() {
  const [step, setStep] = useState("ask");
  const [dateValue, setDateValue] = useState("");
  const [timeValue, setTimeValue] = useState("");
  const [food, setFood] = useState(null);
  const [massage, setMassage] = useState(null);

  const stepIndex = STEPS.indexOf(step);

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <StepDots current={stepIndex} total={STEPS.length} />
        <div key={step} style={styles.stepAnimation}>
          {step === "ask" && <AskStep onYes={() => setStep("confirm")} />}
          {step === "confirm" && (
            <ConfirmStep onNext={() => setStep("schedule")} />
          )}
          {step === "schedule" && (
            <ScheduleStep
              dateValue={dateValue}
              timeValue={timeValue}
              onChangeDate={setDateValue}
              onChangeTime={setTimeValue}
              onNext={() => setStep("food")}
            />
          )}
          {step === "food" && (
            <FoodStep
              food={food}
              onPick={setFood}
              onNext={() => setStep("massage")}
            />
          )}
          {step === "massage" && (
            <MassageStep
              massage={massage}
              onPick={setMassage}
              onNext={() => setStep("final")}
            />
          )}
          {step === "final" && (
            <FinalStep
              dateValue={dateValue}
              timeValue={timeValue}
              food={food}
              massage={massage}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function StepDots({ current, total }) {
  if (current < 2) return null;
  return (
    <div style={styles.dotsRow}>
      {Array.from({ length: total - 2 }).map((_, i) => (
        <div
          key={i}
          style={{
            ...styles.dot,
            ...(i === current - 2 ? styles.dotActive : {}),
            ...(i < current - 2 ? styles.dotDone : {}),
          }}
        />
      ))}
    </div>
  );
}

function AskStep({ onYes }) {
  const containerRef = useRef(null);
  const noRef = useRef(null);
  const [noPos, setNoPos] = useState({ top: 220, left: 190 });

  const dodge = useCallback(() => {
    const container = containerRef.current;
    const button = noRef.current;
    if (!container || !button) return;
    const containerRect = container.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const maxLeft = Math.max(containerRect.width - buttonRect.width - 8, 8);
    const maxTop = Math.max(containerRect.height - buttonRect.height - 8, 8);
    const nextLeft = Math.random() * maxLeft;
    const nextTop = Math.random() * maxTop;
    setNoPos({ top: nextTop, left: nextLeft });
  }, []);

  const handleMouseMove = useCallback(
    (event) => {
      const button = noRef.current;
      if (!button) return;
      const buttonRect = button.getBoundingClientRect();
      const centerX = buttonRect.left + buttonRect.width / 2;
      const centerY = buttonRect.top + buttonRect.height / 2;
      const distance = Math.hypot(
        event.clientX - centerX,
        event.clientY - centerY
      );
      if (distance < DODGE_RADIUS) {
        dodge();
      }
    },
    [dodge]
  );

  return (
    <div
      ref={containerRef}
      style={styles.stepBody}
      onMouseMove={handleMouseMove}
    >
      <div style={styles.emoji}>💌</div>
      <h1 style={styles.title}>Veux-tu venir en date avec moi ?</h1>
      <div style={styles.buttonRow}>
        <button style={styles.yesButton} onClick={onYes}>
          Oui ♥
        </button>
      </div>
      <button
        ref={noRef}
        type="button"
        style={{ ...styles.noButton, top: noPos.top, left: noPos.left }}
        onMouseEnter={dodge}
        onTouchStart={(event) => {
          event.preventDefault();
          dodge();
        }}
        onClick={(event) => {
          event.preventDefault();
          dodge();
        }}
      >
        Non 🥲
      </button>
    </div>
  );
}

function ConfirmStep({ onNext }) {
  return (
    <div style={styles.stepBody}>
      <div style={styles.emoji}>😳</div>
      <h1 style={styles.title}>Attends... tu as vraiment dit oui ?!</h1>
      <p style={styles.subtitle}>J'étais tellement prêt(e) pour un non 🙈</p>
      <button style={styles.primaryButton} onClick={onNext}>
        D'accord, la suite ! →
      </button>
    </div>
  );
}

function ScheduleStep({ dateValue, timeValue, onChangeDate, onChangeTime, onNext }) {
  const canContinue = Boolean(dateValue && timeValue);
  return (
    <div style={styles.stepBody}>
      <div style={styles.emoji}>📅</div>
      <h1 style={styles.title}>Alors... tu es libre quand ?</h1>

      <label style={styles.label}>Choisis un jour</label>
      <input
        type="date"
        value={dateValue}
        onChange={(event) => onChangeDate(event.target.value)}
        style={styles.input}
      />

      <label style={styles.label}>À quelle heure ?</label>
      <select
        value={timeValue}
        onChange={(event) => onChangeTime(event.target.value)}
        style={styles.input}
      >
        <option value="">Choisis une heure...</option>
        {["18:00", "18:30", "19:00", "19:30", "20:00", "20:30"].map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>

      <button
        style={{
          ...styles.primaryButton,
          opacity: canContinue ? 1 : 0.5,
          cursor: canContinue ? "pointer" : "not-allowed",
        }}
        disabled={!canContinue}
        onClick={onNext}
      >
        Valider ce créneau
      </button>
    </div>
  );
}

function FoodStep({ food, onPick, onNext }) {
  return (
    <div style={styles.stepBody}>
      <h1 style={styles.title}>On mange quoi ? 🍽️✨</h1>
      <p style={styles.subtitle}>Choisis l'ambiance</p>
      <div style={styles.foodGrid}>
        {FOOD_OPTIONS.map((option) => (
          <button
            key={option.key}
            type="button"
            style={{
              ...styles.foodCard,
              ...(food === option.key ? styles.foodCardSelected : {}),
            }}
            onClick={() => onPick(option.key)}
          >
            <div style={styles.foodEmoji}>{option.emoji}</div>
            <div>{option.label}</div>
          </button>
        ))}
      </div>
      <button
        style={{
          ...styles.primaryButton,
          opacity: food ? 1 : 0.5,
          cursor: food ? "pointer" : "not-allowed",
        }}
        disabled={!food}
        onClick={onNext}
      >
        C'est parti !
      </button>
    </div>
  );
}

function MassageStep({ massage, onPick, onNext }) {
  return (
    <div style={styles.stepBody}>
      <div style={styles.emoji}>💆</div>
      <h1 style={styles.title}>Et pour finir la soirée en beauté ?</h1>
      <p style={styles.subtitle}>
        Je t'offre un massage rien que pour toi, à la maison
      </p>
      <div style={styles.massageRow}>
        <button
          type="button"
          style={{
            ...styles.massageCard,
            ...(massage === true ? styles.foodCardSelected : {}),
          }}
          onClick={() => onPick(true)}
        >
          <div style={styles.foodEmoji}>💆‍♀️</div>
          <div>Oui, avec plaisir</div>
        </button>
        <button
          type="button"
          style={{
            ...styles.massageCard,
            ...(massage === false ? styles.foodCardSelected : {}),
          }}
          onClick={() => onPick(false)}
        >
          <div style={styles.foodEmoji}>😌</div>
          <div>Juste la soirée</div>
        </button>
      </div>
      <button
        style={{
          ...styles.primaryButton,
          opacity: massage !== null ? 1 : 0.5,
          cursor: massage !== null ? "pointer" : "not-allowed",
        }}
        disabled={massage === null}
        onClick={onNext}
      >
        Continuer
      </button>
    </div>
  );
}

function FinalStep({ dateValue, timeValue, food, massage }) {
  const foodLabel = FOOD_OPTIONS.find((option) => option.key === food);
  const sentRef = useRef(false);

  useEffect(() => {
    if (sentRef.current) return;
    sentRef.current = true;

    const lines = [
      "Elle a dit OUI !! 💌",
      dateValue || timeValue
        ? `📅 ${dateValue ? formatDate(dateValue) : ""}${timeValue ? ` à ${timeValue}` : ""}`.trim()
        : null,
      foodLabel ? `🍽️ ${foodLabel.label} ${foodLabel.emoji}` : null,
      massage !== null ? `💆 Massage : ${massage ? "oui" : "non"}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
      method: "POST",
      body: lines,
      headers: {
        Title: "Reponse recue",
        Tags: "heart,sparkles",
      },
    }).catch(() => {});
  }, [dateValue, timeValue, food, massage, foodLabel]);

  return (
    <div style={styles.stepBody}>
      <h1 style={styles.title}>Ravi(e) que tu n'aies pas dit non 😌</h1>
      <p style={styles.finalText}>
        Sois prêt(e) {dateValue ? `le ${formatDate(dateValue)}` : ""}
        {timeValue ? ` à ${timeValue}` : ""}, je viens te chercher 🚗
        {foodLabel ? ` direction ${foodLabel.label.toLowerCase()} ${foodLabel.emoji}` : ""}
      </p>
      {massage && (
        <p style={styles.finalText}>
          Et pour finir la soirée... un massage rien que pour toi 💆✨
        </p>
      )}
      <p style={styles.ps}>P.S. je t'aime, à bientôt ❤️</p>
      <div style={styles.hearts}>♥ ♥ ♥ ♥ ♥</div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100dvh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px 16px",
    background:
      "linear-gradient(160deg, #ffe1ee 0%, #f3d6ff 50%, #dcd6ff 100%)",
    fontFamily: "Georgia, 'Times New Roman', serif",
  },
  card: {
    position: "relative",
    width: "100%",
    maxWidth: 440,
    background: "rgba(255,255,255,0.92)",
    borderRadius: 24,
    boxShadow: "0 20px 60px rgba(120, 60, 120, 0.25)",
    padding: "32px 24px",
    overflow: "hidden",
  },
  dotsRow: {
    display: "flex",
    justifyContent: "center",
    gap: 8,
    marginBottom: 18,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "#e6c9de",
  },
  dotActive: {
    background: "#e8547e",
    width: 20,
  },
  dotDone: {
    background: "#f0a8c0",
  },
  stepAnimation: {
    animation: "stepIn 0.35s ease-out",
  },
  stepBody: {
    position: "relative",
    minHeight: 320,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: 14,
  },
  emoji: { fontSize: 42 },
  title: {
    fontSize: 24,
    color: "#5b2a52",
    margin: "0 0 4px",
    lineHeight: 1.3,
  },
  subtitle: {
    fontSize: 15,
    color: "#8a6b86",
    margin: 0,
  },
  buttonRow: {
    display: "flex",
    justifyContent: "center",
    marginTop: 12,
  },
  yesButton: {
    background: "#e8547e",
    color: "#fff",
    border: "none",
    borderRadius: 999,
    padding: "16px 40px",
    fontSize: 18,
    fontFamily: "inherit",
    cursor: "pointer",
    boxShadow: "0 8px 20px rgba(232, 84, 126, 0.4)",
    minHeight: 48,
    touchAction: "manipulation",
  },
  noButton: {
    position: "absolute",
    background: "#c9a6e0",
    color: "#fff",
    border: "none",
    borderRadius: 999,
    padding: "12px 22px",
    fontSize: 15,
    fontFamily: "inherit",
    cursor: "pointer",
    transition: "top 0.15s ease-out, left 0.15s ease-out",
    touchAction: "none",
  },
  primaryButton: {
    background: "#e8547e",
    color: "#fff",
    border: "none",
    borderRadius: 999,
    padding: "15px 30px",
    fontSize: 16,
    fontFamily: "inherit",
    cursor: "pointer",
    marginTop: 16,
    boxShadow: "0 8px 20px rgba(232, 84, 126, 0.35)",
    width: "100%",
    minHeight: 48,
    touchAction: "manipulation",
  },
  label: {
    alignSelf: "flex-start",
    fontSize: 14,
    color: "#8a6b86",
    marginTop: 6,
  },
  input: {
    width: "100%",
    padding: "14px",
    borderRadius: 12,
    border: "1px solid #e6c9de",
    fontSize: 16,
    fontFamily: "inherit",
    color: "#5b2a52",
    background: "#fff",
    minHeight: 48,
  },
  foodGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 10,
    width: "100%",
    marginTop: 8,
  },
  foodCard: {
    border: "1px solid #e6c9de",
    borderRadius: 14,
    padding: "14px 6px",
    background: "#fff",
    color: "#5b2a52",
    fontFamily: "inherit",
    fontSize: 14,
    cursor: "pointer",
    minHeight: 48,
    touchAction: "manipulation",
  },
  foodCardSelected: {
    border: "2px solid #e8547e",
    background: "#fff0f5",
  },
  foodEmoji: { fontSize: 26, marginBottom: 6 },
  massageRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 10,
    width: "100%",
    marginTop: 8,
  },
  massageCard: {
    border: "1px solid #e6c9de",
    borderRadius: 14,
    padding: "18px 8px",
    background: "#fff",
    color: "#5b2a52",
    fontFamily: "inherit",
    fontSize: 14,
    cursor: "pointer",
    minHeight: 48,
    touchAction: "manipulation",
  },
  finalText: {
    fontSize: 17,
    color: "#5b2a52",
    lineHeight: 1.5,
  },
  ps: {
    fontSize: 14,
    fontStyle: "italic",
    color: "#8a6b86",
  },
  hearts: {
    fontSize: 22,
    color: "#e8547e",
    letterSpacing: 4,
  },
};
