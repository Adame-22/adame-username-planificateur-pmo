import { FOODS } from "../foods";

function formatTime(value) {
  if (!value) return "18h00";
  const [h, m] = value.split(":");
  return `${h}h${m}`;
}

function formatDate(value) {
  if (!value) return "";
  const d = new Date(`${value}T00:00:00`);
  return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

export default function FinalStep({ answers }) {
  const food = FOODS.find((f) => f.id === answers.food);

  return (
    <>
      <p className="emoji-row">🎉✨</p>
      <h1>
        Ravi que t&apos;aies pas dit non.
        <br />
        Sois prête pour {formatTime(answers.time)}, je viens te chercher 🚗
      </h1>
      {answers.date && (
        <p className="subtitle">
          {formatDate(answers.date)}
          {food && ` · ${food.emoji} ${food.label}`}
        </p>
      )}
      <p className="ps">
        P.S. les gens normaux textent. Moi je t&apos;ai fait un site, rien que pour toi. Rien de fou. 😌
      </p>
      <p className="hearts-row">💗 💕 💗 💕 💗</p>
    </>
  );
}
