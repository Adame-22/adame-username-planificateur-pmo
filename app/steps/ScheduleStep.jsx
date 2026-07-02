"use client";

import SlideConfirm from "../components/SlideConfirm";

const TIME_OPTIONS = [];
for (let h = 8; h <= 23; h++) {
  for (const m of [0, 30]) {
    if (h === 23 && m === 30) continue;
    TIME_OPTIONS.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
  }
}

function formatTime(value) {
  const [h, m] = value.split(":");
  return `${h}h${m}`;
}

export default function ScheduleStep({ answers, onChange, onConfirm }) {
  const ready = Boolean(answers.date && answers.time);

  return (
    <>
      <h1>Bon... t&apos;es libre quand ? 📅🐾</h1>
      <label className="field">
        <span>Choisis un jour</span>
        <input
          type="date"
          value={answers.date}
          onChange={(e) => onChange({ date: e.target.value })}
        />
      </label>
      <label className="field">
        <span>Quelle heure ? 🕰️</span>
        <select value={answers.time} onChange={(e) => onChange({ time: e.target.value })}>
          <option value="" disabled>
            Choisis une heure...
          </option>
          {TIME_OPTIONS.map((t) => (
            <option key={t} value={t}>
              {formatTime(t)}
            </option>
          ))}
        </select>
      </label>
      {ready ? (
        <SlideConfirm onConfirm={onConfirm} />
      ) : (
        <p className="hint">Choisis un jour et une heure pour valider ✨</p>
      )}
    </>
  );
}
