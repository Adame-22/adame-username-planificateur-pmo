import Confetti from "./Confetti";
import styles from "./noel.module.css";

export const metadata = {
  title: "Une surprise",
  description: "Une surprise t'attend.",
  robots: { index: false, follow: false },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#7a1626",
  viewportFit: "cover",
};

const SENTENCE = "Une surprise t’attend sous ton oreiller.";

// Moment (in seconds) when the looping animations take over from the intro.
const LOOP_START = 4;

const SHAPES = [
  { kind: "sparkle", x: 8, y: 14, size: 26, color: "#ffd27a", move: 7, spin: 6, delay: 0.5 },
  { kind: "ring", x: 86, y: 20, size: 34, color: "#ff8fab", move: 9, spin: 12, delay: 0.7 },
  { kind: "squiggle", x: 70, y: 9, size: 54, color: "#fff8ec", move: 8, spin: 0, delay: 0.9 },
  { kind: "dot", x: 22, y: 27, size: 12, color: "#ff5d73", move: 5, spin: 0, delay: 1.0 },
  { kind: "plus", x: 91, y: 43, size: 20, color: "#ffd27a", move: 6, spin: 5, delay: 1.2 },
  { kind: "sparkle", x: 5, y: 47, size: 18, color: "#fff8ec", move: 6, spin: 4, delay: 1.3 },
  { kind: "triangle", x: 14, y: 68, size: 24, color: "#ff8fab", move: 8, spin: 9, delay: 1.5 },
  { kind: "ring", x: 8, y: 86, size: 22, color: "#ffd27a", move: 7, spin: 10, delay: 1.7 },
  { kind: "squiggle", x: 20, y: 93, size: 48, color: "#ff5d73", move: 9, spin: 0, delay: 1.8 },
  { kind: "sparkle", x: 84, y: 72, size: 30, color: "#ffd27a", move: 8, spin: 7, delay: 2.0 },
  { kind: "dot", x: 76, y: 88, size: 14, color: "#fff8ec", move: 5, spin: 0, delay: 2.1 },
  { kind: "plus", x: 46, y: 6, size: 16, color: "#ff8fab", move: 6, spin: 6, delay: 2.2 },
  { kind: "triangle", x: 92, y: 92, size: 18, color: "#fff8ec", move: 7, spin: 8, delay: 2.3 },
  { kind: "sparkle", x: 52, y: 95, size: 20, color: "#fff8ec", move: 6, spin: 5, delay: 2.4 },
];

function Shape({ kind }) {
  switch (kind) {
    case "sparkle":
      return (
        <svg viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12z"
          />
        </svg>
      );
    case "ring":
      return (
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="40 17" />
        </svg>
      );
    case "squiggle":
      return (
        <svg viewBox="0 0 48 16">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            d="M2 8c5-8 9-8 14 0s9 8 14 0 9-8 14 0"
          />
        </svg>
      );
    case "plus":
      return (
        <svg viewBox="0 0 24 24">
          <path fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" d="M12 3v18M3 12h18" />
        </svg>
      );
    case "triangle":
      return (
        <svg viewBox="0 0 24 24">
          <path fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" d="M12 3l10 18H2z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="12" fill="currentColor" />
        </svg>
      );
  }
}

function Band({ text, className }) {
  const half = Array.from({ length: 8 }, (_, i) => (
    <span key={i} className={styles.bandItem}>
      {text}
      <i>✦</i>
    </span>
  ));
  return (
    <div className={`${styles.band} ${className}`} aria-hidden="true">
      <div className={styles.track}>
        <span className={styles.trackHalf}>{half}</span>
        <span className={styles.trackHalf}>{half}</span>
      </div>
    </div>
  );
}

function Word({ children, enter, delay, loop }) {
  return (
    <span className={`${styles.word} ${enter}`} style={{ animationDelay: `${delay}s` }}>
      <span className={loop}>{children}</span>
    </span>
  );
}

export default function NoelPage() {
  return (
    <main className={styles.root}>
      <div className={styles.rays} aria-hidden="true" />
      <div className={styles.glows} aria-hidden="true">
        <span className={styles.glowA} />
        <span className={styles.glowB} />
        <span className={styles.glowC} />
      </div>

      <div className={styles.shapes} aria-hidden="true">
        {SHAPES.map((s, i) => (
          <span
            key={i}
            className={styles.shape}
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.size,
              color: s.color,
              animationDelay: `${s.delay}s`,
            }}
          >
            <span className={styles.shapeMove} style={{ animationDuration: `${s.move}s` }}>
              <span
                className={s.spin ? styles.shapeSpin : styles.shapePulse}
                style={{ animationDuration: `${s.spin || 2.4}s` }}
              >
                <Shape kind={s.kind} />
              </span>
            </span>
          </span>
        ))}
      </div>

      <div className={styles.orbit} aria-hidden="true">
        <span className={styles.orbiter}>
          <Shape kind="sparkle" />
        </span>
        <span className={`${styles.orbiter} ${styles.orbiterB}`}>
          <Shape kind="dot" />
        </span>
        <span className={`${styles.orbiter} ${styles.orbiterC}`}>
          <Shape kind="sparkle" />
        </span>
      </div>

      <Band text="Surprise" className={styles.bandTop} />
      <Band text="Sous ton oreiller" className={styles.bandBottom} />

      <div className={styles.stage}>
        <p className={styles.message} aria-label={SENTENCE}>
          <span className={styles.float} aria-hidden="true">
            <span className={`${styles.line} ${styles.small}`}>
              <Word enter={styles.inDrop} delay={0.3} loop={styles.bobA}>
                Une
              </Word>
            </span>

            <span className={`${styles.line} ${styles.big}`}>
              {"surprise".split("").map((ch, i) => (
                <span
                  key={i}
                  className={styles.letter}
                  style={{ animationDelay: `${0.7 + i * 0.07}s` }}
                >
                  <span className={styles.wave} style={{ "--d": `${LOOP_START + i * 0.09}s` }}>
                    {ch}
                  </span>
                </span>
              ))}
            </span>

            <span className={`${styles.line} ${styles.small}`}>
              <Word enter={styles.inRight} delay={1.5} loop={styles.bobB}>
                t’attend
              </Word>
              <Word enter={styles.inLeft} delay={1.9} loop={styles.bobA}>
                sous
              </Word>
              <Word enter={styles.inSpin} delay={2.2} loop={styles.bobB}>
                ton
              </Word>
            </span>

            <span className={`${styles.line} ${styles.big}`}>
              <span className={styles.keyWrap}>
                <span className={styles.slam} data-burst="">
                  <span className={styles.beat}>
                    {"oreiller.".split("").map((ch, i) => (
                      <span
                        key={i}
                        className={`${styles.wave} ${styles.gold}`}
                        style={{ "--d": `${LOOP_START + 0.6 + i * 0.09}s` }}
                      >
                        {ch}
                      </span>
                    ))}
                  </span>
                </span>
                <svg className={styles.underline} viewBox="0 0 200 14" preserveAspectRatio="none">
                  <path d="M3 9 C 45 2, 95 13, 140 6 S 190 5, 197 8" />
                </svg>
              </span>
            </span>
          </span>
        </p>
      </div>

      <div className={styles.flash} aria-hidden="true" />
      <Confetti />
    </main>
  );
}
