"use client";

import { useCallback, useRef, useState } from "react";

const FOOD_OPTIONS = [
  { key: "pizza", label: "Pizza", emoji: "🍕" },
  { key: "sushi", label: "Sushi", emoji: "🍣" },
  { key: "burger", label: "Burger", emoji: "🍔" },
  { key: "pasta", label: "Pâtes", emoji: "🍝" },
  { key: "tacos", label: "Tacos", emoji: "🌮" },
  { key: "ramen", label: "Ramen", emoji: "🍜" },
];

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

  return (
    <div style={styles.page}>
      <div style={styles.card}>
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
            onNext={() => setStep("final")}
          />
        )}
        {step === "final" && (
          <FinalStep dateValue={dateValue} timeValue={timeValue} food={food} />
        )}
      </div>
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
        onTouchStart={dodge}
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

function FinalStep({ dateValue, timeValue, food }) {
  const foodLabel = FOOD_OPTIONS.find((option) => option.key === food);
  return (
    <div style={styles.stepBody}>
      <h1 style={styles.title}>
        Ravi(e) que tu n'aies pas dit non 😌
      </h1>
      <p style={styles.finalText}>
        Sois prêt(e) {dateValue ? `le ${formatDate(dateValue)}` : ""}
        {timeValue ? ` à ${timeValue}` : ""}, je viens te chercher 🚗
        {foodLabel ? ` direction ${foodLabel.label.toLowerCase()} ${foodLabel.emoji}` : ""}
      </p>
      <p style={styles.ps}>P.S. je t'aime, à bientôt ❤️</p>
      <div style={styles.hearts}>♥ ♥ ♥ ♥ ♥</div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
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
    padding: "40px 32px",
    overflow: "hidden",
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
    fontSize: 26,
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
    padding: "14px 36px",
    fontSize: 18,
    fontFamily: "inherit",
    cursor: "pointer",
    boxShadow: "0 8px 20px rgba(232, 84, 126, 0.4)",
  },
  noButton: {
    position: "absolute",
    background: "#c9a6e0",
    color: "#fff",
    border: "none",
    borderRadius: 999,
    padding: "10px 22px",
    fontSize: 15,
    fontFamily: "inherit",
    cursor: "pointer",
    transition: "top 0.15s ease-out, left 0.15s ease-out",
  },
  primaryButton: {
    background: "#e8547e",
    color: "#fff",
    border: "none",
    borderRadius: 999,
    padding: "14px 30px",
    fontSize: 16,
    fontFamily: "inherit",
    cursor: "pointer",
    marginTop: 16,
    boxShadow: "0 8px 20px rgba(232, 84, 126, 0.35)",
    width: "100%",
  },
  label: {
    alignSelf: "flex-start",
    fontSize: 14,
    color: "#8a6b86",
    marginTop: 6,
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 12,
    border: "1px solid #e6c9de",
    fontSize: 15,
    fontFamily: "inherit",
    color: "#5b2a52",
    background: "#fff",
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
  },
  foodCardSelected: {
    border: "2px solid #e8547e",
    background: "#fff0f5",
  },
  foodEmoji: { fontSize: 26, marginBottom: 6 },
  finalText: {
    fontSize: 18,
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
