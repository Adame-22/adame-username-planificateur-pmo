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

const FIRST_LINE = ["Une", "surprise", "t’attend"];
const SECOND_LINE = ["sous", "ton"];
const WORD_STEP = 0.28;
const START = 0.4;

export default function NoelPage() {
  const delay = (i) => ({ animationDelay: `${START + i * WORD_STEP}s` });
  const last = FIRST_LINE.length + SECOND_LINE.length;

  return (
    <main className={styles.root}>
      <div className={styles.glows} aria-hidden="true">
        <span className={styles.glowA} />
        <span className={styles.glowB} />
        <span className={styles.glowC} />
      </div>

      <p className={styles.message} aria-label="Une surprise t’attend sous ton oreiller.">
        <span className={styles.float} aria-hidden="true">
          <span className={styles.line}>
            {FIRST_LINE.map((word, i) => (
              <span key={word} className={styles.word} style={delay(i)}>
                {word}
              </span>
            ))}
          </span>
          <span className={styles.line}>
            {SECOND_LINE.map((word, i) => (
              <span
                key={word}
                className={styles.word}
                style={delay(FIRST_LINE.length + i)}
              >
                {word}
              </span>
            ))}
            <span className={`${styles.word} ${styles.key}`} style={delay(last)}>
              oreiller.
              <svg
                className={styles.underline}
                viewBox="0 0 200 14"
                preserveAspectRatio="none"
                style={{ animationDelay: `${START + (last + 1.2) * WORD_STEP}s` }}
              >
                <path d="M3 9 C 45 2, 95 13, 140 6 S 190 5, 197 8" />
              </svg>
            </span>
          </span>
        </span>
      </p>
    </main>
  );
}
