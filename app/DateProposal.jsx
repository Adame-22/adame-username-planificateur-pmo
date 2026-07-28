"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const NOTIFY_EMAIL = "adame.gilot@gmail.com";
const HER_NAME = "Lucie";
const PET_NAME = "mon bb";
const SECRET_MESSAGE =
  "Depuis qu'on est ensemble, chaque jour est plus léger. Merci d'être toi, " +
  PET_NAME +
  ". Je t'aime. ❤️";

const FOOD_OPTIONS = [
  { key: "pizza", label: "Pizza", emoji: "🍕" },
  { key: "sushi", label: "Sushi", emoji: "🍣" },
  { key: "burger", label: "Burger", emoji: "🍔" },
  { key: "pasta", label: "Pâtes", emoji: "🍝" },
  { key: "tacos", label: "Tacos", emoji: "🌮" },
  { key: "ramen", label: "Ramen", emoji: "🍜" },
];

const ACTIVITY_OPTIONS = [
  { key: "cinema", label: "Cinéma", emoji: "🎬" },
  { key: "balade", label: "Balade", emoji: "🚶" },
  { key: "jeux", label: "Jeux", emoji: "🎮" },
  { key: "chill", label: "Chill maison", emoji: "🛋️" },
];

const ACTIVITY_JOKES = {
  cinema: "Mince, il ne reste plus que les places au fond... la place des amoureux 😏",
  balade: "Attention, en cas de pluie, on devra se serrer sous le même parapluie ☔😉",
  jeux: "Jeux... on commence par un Uno, on finit en strip-Uno ? 😏🔥",
  chill: "Chill maison... Netflix and chill, on regarde vraiment Netflix ? 😏📺",
};

const CONFETTI_COLORS = ["#e8547e", "#c9a6e0", "#ffd166", "#ff8fab", "#b892ff"];

const STEPS = [
  "ask",
  "confirm",
  "schedule",
  "food",
  "activity",
  "massage",
  "secret",
  "message",
  "suspense",
  "final",
];
const DODGE_RADIUS = 110;
const NO_TEXTS = ["Non 🥲", "Non ? 😬", "Peut-être pas 🙈", "Bon ok...", "...", "🙊"];
const STORAGE_KEY = "dateProposalState";
const SENT_KEY = "dateProposalEmailSent";

const PETALS = [
  { left: 5, duration: 14, delay: 0, emoji: "🌸", size: 16 },
  { left: 18, duration: 17, delay: 2, emoji: "💗", size: 14 },
  { left: 30, duration: 12, delay: 4, emoji: "🌸", size: 20 },
  { left: 45, duration: 16, delay: 1, emoji: "💗", size: 15 },
  { left: 58, duration: 13, delay: 5, emoji: "🌸", size: 18 },
  { left: 70, duration: 18, delay: 3, emoji: "💗", size: 16 },
  { left: 83, duration: 15, delay: 6, emoji: "🌸", size: 14 },
  { left: 92, duration: 19, delay: 2.5, emoji: "💗", size: 20 },
];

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

function todayISO() {
  const now = new Date();
  const off = now.getTimezoneOffset();
  return new Date(now.getTime() - off * 60000).toISOString().slice(0, 10);
}

function vibrate(pattern) {
  if (typeof navigator !== "undefined" && navigator.vibrate) {
    navigator.vibrate(pattern);
  }
}

function makeConfetti(count) {
  return Array.from({ length: count }).map((_, i) => ({
    id: i,
    left: Math.random() * 100,
    duration: 2.6 + Math.random() * 1.8,
    delay: Math.random() * 0.5,
    rotation: 180 + Math.random() * 540,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    size: 10 + Math.random() * 10,
  }));
}

export default function DateProposal() {
  const [step, setStep] = useState("ask");
  const [dateValue, setDateValue] = useState("");
  const [timeValue, setTimeValue] = useState("");
  const [food, setFood] = useState(null);
  const [activity, setActivity] = useState(null);
  const [massage, setMassage] = useState(null);
  const [note, setNote] = useState("");
  const [bursts, setBursts] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const burstIdRef = useRef(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved) {
        if (saved.step) setStep(saved.step);
        if (saved.dateValue) setDateValue(saved.dateValue);
        if (saved.timeValue) setTimeValue(saved.timeValue);
        if (saved.food) setFood(saved.food);
        if (saved.activity) setActivity(saved.activity);
        if (typeof saved.massage === "boolean") setMassage(saved.massage);
        if (saved.note) setNote(saved.note);
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ step, dateValue, timeValue, food, activity, massage, note })
      );
    } catch {
      // ignore storage errors (e.g. private browsing)
    }
  }, [hydrated, step, dateValue, timeValue, food, activity, massage, note]);

  const goBack = () => {
    const prevIndex = STEPS.indexOf(step) - 1;
    if (prevIndex >= 0) setStep(STEPS[prevIndex]);
  };

  const restart = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(SENT_KEY);
    } catch {
      // ignore
    }
    setStep("ask");
    setDateValue("");
    setTimeValue("");
    setFood(null);
    setActivity(null);
    setMassage(null);
    setNote("");
  };

  const spawnHearts = useCallback((x, y, count = 1) => {
    const created = Array.from({ length: count }).map(() => {
      burstIdRef.current += 1;
      return {
        id: burstIdRef.current,
        x: x + (Math.random() - 0.5) * 40,
        y: y + (Math.random() - 0.5) * 20,
        emoji: Math.random() > 0.5 ? "💗" : "💖",
      };
    });
    setBursts((prev) => [...prev, ...created]);
  }, []);

  const removeBurst = useCallback((id) => {
    setBursts((prev) => prev.filter((b) => b.id !== id));
  }, []);

  useEffect(() => {
    const original = document.title;
    const handleVisibility = () => {
      document.title = document.hidden ? "Reviens 🥺" : original;
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    let buffer = "";
    const handleKeyDown = (event) => {
      const tag = event.target && event.target.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (event.key.length !== 1) return;
      buffer = (buffer + event.key.toLowerCase()).slice(-10);
      if (buffer.includes("non")) {
        spawnHearts(window.innerWidth / 2, window.innerHeight / 2, 16);
        buffer = "";
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [spawnHearts]);

  const handlePointerDown = useCallback(
    (event) => {
      spawnHearts(event.clientX, event.clientY, 1);
    },
    [spawnHearts]
  );

  const stepIndex = STEPS.indexOf(step);
  const progressPct = (stepIndex / (STEPS.length - 1)) * 100;

  return (
    <div
      className="page-root"
      style={styles.page}
      onPointerDown={handlePointerDown}
    >
      <FloatingHearts />
      <div className="card-glass" style={styles.card}>
        <div style={styles.progressTrack}>
          <div style={{ ...styles.progressFill, width: `${progressPct}%` }} />
        </div>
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
              onBack={goBack}
            />
          )}
          {step === "food" && (
            <FoodStep
              food={food}
              onPick={setFood}
              onNext={() => setStep("activity")}
              onBack={goBack}
            />
          )}
          {step === "activity" && (
            <ActivityStep
              activity={activity}
              onPick={setActivity}
              onNext={() => setStep("massage")}
              onBack={goBack}
            />
          )}
          {step === "massage" && (
            <MassageStep
              massage={massage}
              onPick={setMassage}
              onNext={() => setStep("secret")}
              onBack={goBack}
            />
          )}
          {step === "secret" && (
            <SecretStep onNext={() => setStep("message")} onBack={goBack} />
          )}
          {step === "message" && (
            <MessageStep
              note={note}
              onChangeNote={setNote}
              onNext={() => setStep("suspense")}
              onBack={goBack}
            />
          )}
          {step === "suspense" && (
            <SuspenseStep onDone={() => setStep("final")} />
          )}
          {step === "final" && (
            <FinalStep
              dateValue={dateValue}
              timeValue={timeValue}
              food={food}
              activity={activity}
              massage={massage}
              note={note}
            />
          )}
        </div>
      </div>
      {stepIndex > 0 && (
        <button type="button" style={styles.restartLink} onClick={restart}>
          ↺ Recommencer
        </button>
      )}
      <HeartBursts bursts={bursts} onDone={removeBurst} />
    </div>
  );
}

function FloatingHearts() {
  return (
    <div style={styles.petalLayer} aria-hidden="true">
      {PETALS.map((p, i) => (
        <span
          key={i}
          style={{
            ...styles.petal,
            left: `${p.left}%`,
            fontSize: p.size,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
}

function HeartBursts({ bursts, onDone }) {
  return (
    <div style={styles.burstLayer} aria-hidden="true">
      {bursts.map((b) => (
        <span
          key={b.id}
          style={{ ...styles.burstHeart, left: b.x, top: b.y }}
          onAnimationEnd={() => onDone(b.id)}
        >
          {b.emoji}
        </span>
      ))}
    </div>
  );
}

function ConfettiBurst() {
  const [pieces] = useState(() => makeConfetti(50));
  return (
    <div style={styles.confettiLayer} aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            ...styles.confettiPiece,
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.4,
            background: p.color,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            "--confetti-rotation": `${p.rotation}deg`,
          }}
        />
      ))}
    </div>
  );
}

function BackLink({ onBack }) {
  return (
    <button type="button" style={styles.backLink} onClick={onBack}>
      ← Retour
    </button>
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
  const [dodgeCount, setDodgeCount] = useState(0);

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
    setDodgeCount((c) => c + 1);
    vibrate(15);
  }, []);

  const noScale = Math.max(1 - dodgeCount * 0.07, 0.45);
  const noText = NO_TEXTS[Math.min(dodgeCount, NO_TEXTS.length - 1)];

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
      <h1 style={styles.title}>{HER_NAME}, veux-tu venir en date avec moi ?</h1>
      <div style={styles.buttonRow}>
        <button
          className="yes-button"
          style={styles.yesButton}
          onClick={() => {
            vibrate(30);
            onYes();
          }}
        >
          Oui ♥
        </button>
      </div>
      <button
        ref={noRef}
        type="button"
        style={{
          ...styles.noButton,
          top: noPos.top,
          left: noPos.left,
          transform: `scale(${noScale})`,
        }}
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
        {noText}
      </button>
      {dodgeCount > 2 && (
        <p style={styles.dodgeCounter}>Tentatives de fuite : {dodgeCount} 😏</p>
      )}
    </div>
  );
}

function ConfirmStep({ onNext }) {
  return (
    <div style={styles.stepBody}>
      <div style={styles.emoji}>😳</div>
      <h1 style={styles.title}>Attends... tu as vraiment dit oui ?!</h1>
      <p style={styles.subtitle}>J'étais tellement prêt pour un non 🙈</p>
      <button className="tap-bounce" style={styles.primaryButton} onClick={onNext}>
        D'accord, la suite ! →
      </button>
    </div>
  );
}

function ScheduleStep({ dateValue, timeValue, onChangeDate, onChangeTime, onNext, onBack }) {
  const canContinue = Boolean(dateValue && timeValue);
  return (
    <div style={styles.stepBody}>
      <BackLink onBack={onBack} />
      <div style={styles.emoji}>📅</div>
      <h1 style={styles.title}>Alors... tu es libre quand ?</h1>

      <label style={styles.label}>Choisis un jour</label>
      <input
        type="date"
        value={dateValue}
        min={todayISO()}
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
        className="tap-bounce"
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

function FoodStep({ food, onPick, onNext, onBack }) {
  return (
    <div style={styles.stepBody}>
      <BackLink onBack={onBack} />
      <h1 style={styles.title}>On mange quoi ? 🍽️✨</h1>
      <p style={styles.subtitle}>Choisis l'ambiance</p>
      <div style={styles.foodGrid}>
        {FOOD_OPTIONS.map((option) => (
          <button
            key={option.key}
            type="button"
            className="choice-card"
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
        className="tap-bounce"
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

function ActivityStep({ activity, onPick, onNext, onBack }) {
  return (
    <div style={styles.stepBody}>
      <BackLink onBack={onBack} />
      <h1 style={styles.title}>Et après manger, on fait quoi ?</h1>
      <p style={styles.subtitle}>Choisis la suite du programme</p>
      <div style={styles.foodGrid}>
        {ACTIVITY_OPTIONS.map((option) => (
          <button
            key={option.key}
            type="button"
            className="choice-card"
            style={{
              ...styles.foodCard,
              ...(activity === option.key ? styles.foodCardSelected : {}),
            }}
            onClick={() => onPick(option.key)}
          >
            <div style={styles.foodEmoji}>{option.emoji}</div>
            <div>{option.label}</div>
          </button>
        ))}
      </div>
      {activity && <p style={styles.jokeText}>{ACTIVITY_JOKES[activity]}</p>}
      <button
        className="tap-bounce"
        style={{
          ...styles.primaryButton,
          opacity: activity ? 1 : 0.5,
          cursor: activity ? "pointer" : "not-allowed",
        }}
        disabled={!activity}
        onClick={onNext}
      >
        Suite →
      </button>
    </div>
  );
}

function MassageStep({ massage, onPick, onNext, onBack }) {
  return (
    <div style={styles.stepBody}>
      <BackLink onBack={onBack} />
      <div style={styles.emoji}>💆</div>
      <h1 style={styles.title}>Et pour finir la soirée en beauté ?</h1>
      <p style={styles.subtitle}>
        Je t'offre un massage rien que pour toi, à la maison
      </p>
      <div style={styles.massageRow}>
        <button
          type="button"
          className="choice-card"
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
          className="choice-card"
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
        className="tap-bounce"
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

function SecretStep({ onNext, onBack }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div style={styles.stepBody}>
      <BackLink onBack={onBack} />
      <h1 style={styles.title}>Un petit secret pour toi 🤫</h1>
      {!revealed && (
        <button
          type="button"
          className="tap-bounce"
          style={styles.secretCard}
          onClick={() => {
            vibrate(20);
            setRevealed(true);
          }}
        >
          <div style={styles.emoji}>💌</div>
          <div style={styles.subtitle}>Touche pour révéler</div>
        </button>
      )}
      {revealed && (
        <div style={styles.secretRevealed}>
          <p style={styles.finalText}>{SECRET_MESSAGE}</p>
        </div>
      )}
      <button
        className="tap-bounce"
        style={{
          ...styles.primaryButton,
          opacity: revealed ? 1 : 0.5,
          cursor: revealed ? "pointer" : "not-allowed",
        }}
        disabled={!revealed}
        onClick={onNext}
      >
        Continuer
      </button>
    </div>
  );
}

function MessageStep({ note, onChangeNote, onNext, onBack }) {
  return (
    <div style={styles.stepBody}>
      <BackLink onBack={onBack} />
      <h1 style={styles.title}>Un petit mot pour moi ?</h1>
      <p style={styles.subtitle}>
        Facultatif... mais un mot coquin serait pas de refus 😏🔥
      </p>
      <textarea
        value={note}
        onChange={(event) => onChangeNote(event.target.value)}
        placeholder="Dis-moi ce qui te passe par la tête..."
        style={styles.textarea}
        rows={4}
      />
      <button className="tap-bounce" style={styles.primaryButton} onClick={onNext}>
        Continuer
      </button>
    </div>
  );
}

function SuspenseStep({ onDone }) {
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const timer = setTimeout(() => onDoneRef.current(), 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div style={styles.stepBody}>
      <div style={styles.suspenseHeart}>💗</div>
      <h1 style={styles.title}>Un instant... je prépare la surprise ✨</h1>
    </div>
  );
}

function FinalStep({ dateValue, timeValue, food, activity, massage, note }) {
  const foodLabel = FOOD_OPTIONS.find((option) => option.key === food);
  const activityLabel = ACTIVITY_OPTIONS.find((option) => option.key === activity);
  const sentRef = useRef(false);

  useEffect(() => {
    if (sentRef.current) return;
    sentRef.current = true;
    try {
      if (localStorage.getItem(SENT_KEY)) return;
    } catch {
      // if storage is unavailable, fall through and try to send anyway
    }

    fetch(`https://formsubmit.co/ajax/${NOTIFY_EMAIL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: "Elle a dit OUI ! 💌",
        _captcha: "false",
        Jour: dateValue ? formatDate(dateValue) : "-",
        Heure: timeValue || "-",
        Resto: foodLabel ? `${foodLabel.label} ${foodLabel.emoji}` : "-",
        Activite: activityLabel ? `${activityLabel.label} ${activityLabel.emoji}` : "-",
        Massage: massage === null ? "-" : massage ? "oui" : "non",
        "Son petit mot": note || "-",
      }),
    })
      .then(() => {
        try {
          localStorage.setItem(SENT_KEY, "1");
        } catch {
          // ignore
        }
      })
      .catch(() => {});
  }, [dateValue, timeValue, food, activity, massage, note, foodLabel, activityLabel]);

  return (
    <div style={styles.stepBody}>
      <ConfettiBurst />
      <h1 style={styles.title}>Ravie que tu n'aies pas dit non, {PET_NAME} 😌</h1>
      <p style={styles.finalText}>
        Sois prête {dateValue ? `le ${formatDate(dateValue)}` : ""}
        {timeValue ? ` à ${timeValue}` : ""}, je viens te chercher 🚗
        {foodLabel ? ` direction ${foodLabel.label.toLowerCase()} ${foodLabel.emoji}` : ""}
      </p>
      {activityLabel && (
        <p style={styles.finalText}>
          Ensuite : {activityLabel.label.toLowerCase()} {activityLabel.emoji}
        </p>
      )}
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
    position: "relative",
    minHeight: "100dvh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding:
      "max(24px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(24px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left))",
    fontFamily: "var(--font-body, sans-serif)",
    overflow: "hidden",
  },
  petalLayer: {
    position: "fixed",
    inset: 0,
    overflow: "hidden",
    pointerEvents: "none",
    zIndex: 0,
  },
  petal: {
    position: "absolute",
    top: 0,
    animationName: "floatPetal",
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
  },
  burstLayer: {
    position: "fixed",
    inset: 0,
    overflow: "hidden",
    pointerEvents: "none",
    zIndex: 50,
  },
  burstHeart: {
    position: "absolute",
    fontSize: 22,
    animation: "heartBurst 0.9s ease-out forwards",
  },
  confettiLayer: {
    position: "fixed",
    inset: 0,
    overflow: "hidden",
    pointerEvents: "none",
    zIndex: 60,
  },
  confettiPiece: {
    position: "absolute",
    top: "-5%",
    borderRadius: 2,
    animationName: "confettiFall",
    animationTimingFunction: "ease-in",
    animationFillMode: "forwards",
  },
  dodgeCounter: {
    fontSize: 13,
    color: "#7a5877",
    marginTop: 8,
  },
  jokeText: {
    fontSize: 14,
    fontStyle: "italic",
    color: "#c0577f",
    marginTop: 4,
  },
  card: {
    position: "relative",
    zIndex: 1,
    width: "100%",
    maxWidth: 440,
    borderRadius: 24,
    boxShadow: "0 20px 60px rgba(120, 60, 120, 0.25)",
    padding: "32px 24px",
    overflow: "hidden",
  },
  progressTrack: {
    height: 4,
    borderRadius: 999,
    background: "#f1dfec",
    overflow: "hidden",
    marginBottom: 14,
  },
  progressFill: {
    height: "100%",
    background: "#e8547e",
    borderRadius: 999,
    transition: "width 0.4s ease",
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
    position: "relative",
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
  backLink: {
    position: "absolute",
    top: -8,
    left: -8,
    background: "none",
    border: "none",
    color: "#7a5877",
    fontFamily: "inherit",
    fontSize: 14,
    cursor: "pointer",
    padding: 8,
    minHeight: 44,
  },
  restartLink: {
    position: "fixed",
    zIndex: 2,
    bottom: "max(10px, env(safe-area-inset-bottom))",
    right: "max(10px, env(safe-area-inset-right))",
    background: "none",
    border: "none",
    color: "#7a5877",
    fontFamily: "inherit",
    fontSize: 12,
    cursor: "pointer",
    padding: "6px 8px",
    opacity: 0.55,
  },
  emoji: { fontSize: 42 },
  title: {
    fontFamily: "var(--font-title, serif)",
    fontSize: 24,
    color: "#5b2a52",
    margin: "0 0 4px",
    lineHeight: 1.3,
  },
  subtitle: {
    fontSize: 15,
    color: "#7a5877",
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
    color: "#7a5877",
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
  textarea: {
    width: "100%",
    padding: "14px",
    borderRadius: 12,
    border: "1px solid #e6c9de",
    fontSize: 16,
    fontFamily: "inherit",
    color: "#5b2a52",
    background: "#fff",
    resize: "vertical",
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
  secretCard: {
    width: "100%",
    border: "2px dashed #e6c9de",
    borderRadius: 16,
    padding: "28px 16px",
    background: "#fff",
    fontFamily: "inherit",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
  },
  secretRevealed: {
    width: "100%",
    border: "1px solid #e6c9de",
    borderRadius: 16,
    padding: "24px 18px",
    background: "#fff0f5",
    animation: "stepIn 0.4s ease-out",
  },
  suspenseHeart: {
    fontSize: 48,
    animation: "pulseYes 1s ease-in-out infinite",
  },
  finalText: {
    fontSize: 17,
    color: "#5b2a52",
    lineHeight: 1.5,
  },
  ps: {
    fontSize: 14,
    fontStyle: "italic",
    color: "#7a5877",
  },
  hearts: {
    fontSize: 22,
    color: "#e8547e",
    letterSpacing: 4,
  },
};
