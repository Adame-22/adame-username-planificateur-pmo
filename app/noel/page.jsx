import { Dancing_Script } from "next/font/google";
import styles from "./noel.module.css";

const script = Dancing_Script({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-script",
});

export const metadata = {
  title: "Un message du Père Noël 🎅",
  description: "Ho ho ho… le Père Noël a un message pour toi.",
  robots: { index: false, follow: false },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Père Noël 🎅",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#7a1626",
  viewportFit: "cover",
};

const SNOWFLAKES = [
  { left: 4, size: 14, duration: 13, delay: 0, drift: 18 },
  { left: 12, size: 9, duration: 17, delay: 3, drift: -12 },
  { left: 21, size: 18, duration: 11, delay: 6, drift: 24 },
  { left: 29, size: 11, duration: 15, delay: 1.5, drift: -20 },
  { left: 38, size: 15, duration: 19, delay: 8, drift: 14 },
  { left: 47, size: 8, duration: 12, delay: 4.5, drift: -16 },
  { left: 55, size: 17, duration: 16, delay: 2, drift: 22 },
  { left: 63, size: 10, duration: 14, delay: 9, drift: -10 },
  { left: 71, size: 14, duration: 18, delay: 5.5, drift: 16 },
  { left: 79, size: 9, duration: 12.5, delay: 0.8, drift: -22 },
  { left: 87, size: 16, duration: 15.5, delay: 7, drift: 12 },
  { left: 95, size: 11, duration: 13.5, delay: 3.6, drift: -14 },
];

export default function NoelPage() {
  return (
    <main className={`${styles.root} ${script.variable}`}>
      <div className={styles.snow} aria-hidden="true">
        {SNOWFLAKES.map((flake, i) => (
          <span
            key={i}
            className={styles.flake}
            style={{
              left: `${flake.left}%`,
              fontSize: flake.size,
              animationDuration: `${flake.duration}s`,
              animationDelay: `-${flake.delay}s`,
              "--drift": `${flake.drift}px`,
            }}
          >
            ❄
          </span>
        ))}
      </div>

      <article className={styles.letter}>
        <div className={styles.santa} aria-hidden="true">
          🎅
        </div>

        <h1 className={`${styles.title} ${styles.reveal}`}>
          Ho ho ho ma chérie 🎅
        </h1>

        <div className={`${styles.divider} ${styles.reveal}`} aria-hidden="true">
          <span />❄<span />
        </div>

        <p className={`${styles.text} ${styles.reveal}`}>
          Cette année, le Père Noël est d&apos;humeur coquine…
          <br />
          Il a regardé sa liste : tu n&apos;as pas été très sage. Et
          franchement, il approuve 😏
        </p>

        <p className={`${styles.text} ${styles.reveal}`}>
          Alors oublie les chocolats : voici{" "}
          <strong>24 surprises à déballer</strong>, une par jour.
          <br />
          Les lutins ont refusé de les emballer, ils rougissaient trop.
        </p>

        <ul className={`${styles.rules} ${styles.reveal}`}>
          <li className={styles.rule}>
            <span className={styles.ruleLabel}>Règle n°1</span>
            <span>on ouvre les cases ensemble.</span>
          </li>
          <li className={styles.rule}>
            <span className={styles.ruleLabel}>Règle n°2</span>
            <span>le Père Noël ne descend pas que par la cheminée 😈</span>
          </li>
        </ul>

        <p className={`${styles.closing} ${styles.reveal}`}>
          Joyeux décompte, mon amour ❤️
        </p>

        <p className={`${styles.signature} ${styles.reveal}`}>Ton Adame</p>
      </article>
    </main>
  );
}
