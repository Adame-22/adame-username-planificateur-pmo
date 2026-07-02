const SYMBOLS = ["💗", "💕", "✨"];

export default function FloatingHearts({ count = 12 }) {
  const hearts = Array.from({ length: count }, (_, i) => i);
  return (
    <div className="floating-hearts" aria-hidden="true">
      {hearts.map((i) => (
        <span
          key={i}
          className="heart"
          style={{
            left: `${(i * 37) % 100}%`,
            animationDelay: `${(i * 0.7) % 6}s`,
            animationDuration: `${8 + (i % 5)}s`,
            fontSize: `${12 + (i % 4) * 6}px`,
          }}
        >
          {SYMBOLS[i % SYMBOLS.length]}
        </span>
      ))}
    </div>
  );
}
