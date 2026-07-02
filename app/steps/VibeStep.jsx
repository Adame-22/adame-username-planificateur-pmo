import { FOODS } from "../foods";

export default function VibeStep({ value, onSelect, onNext }) {
  return (
    <>
      <h1>On mange quoi ? 🍽️✨</h1>
      <p className="subtitle">choisis ton vibe</p>
      <div className="food-grid">
        {FOODS.map((food) => (
          <button
            key={food.id}
            type="button"
            className={`food-card${value === food.id ? " selected" : ""}`}
            onClick={() => onSelect(food.id)}
          >
            <span className="food-emoji">{food.emoji}</span>
            <span>{food.label}</span>
          </button>
        ))}
      </div>
      <button type="button" className="btn btn-primary" disabled={!value} onClick={onNext}>
        Suivant →
      </button>
    </>
  );
}
