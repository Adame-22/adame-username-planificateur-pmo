import { Anton, Dancing_Script } from "next/font/google";
import Gift from "./Gift";
import styles from "./noel.module.css";

const script = Dancing_Script({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-script",
});

const meme = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-meme",
});

export const metadata = {
  title: "Un message du Père Noël",
  description: "Ho ho ho… le Père Noël a un message pour toi.",
  robots: { index: false, follow: false },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Père Noël",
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
    <main className={`${styles.root} ${script.variable} ${meme.variable}`}>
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
          Cette année, le Père Noël vient… et pas que par la cheminée
        </h1>

        <div className={`${styles.divider} ${styles.reveal}`} aria-hidden="true">
          <span />❄<span />
        </div>

        <p className={`${styles.text} ${styles.reveal}`}>
          J&apos;ai vu ta liste. Vilaine en janvier, vilaine en juillet, et en
          novembre t&apos;as carrément battu des records. Le Père Noël a été
          clair : pas de cadeau pour les filles sages. Ça tombe bien.
        </p>

        <p className={`${styles.text} ${styles.reveal}`}>
          Oublie les chocolats : <strong>24 cases, 24 trucs qu&apos;on ne
          fera jamais devant ta mère.</strong> Certaines se lisent, d&apos;autres
          s&apos;essaient, et deux ou trois risquent de faire trembler les murs
          (désolé les voisins).
          <br />
          Les lutins ont démissionné au 3ᵉ paquet. Le renne a demandé un arrêt
          maladie.
        </p>

        <div className={`${styles.memes} ${styles.reveal}`}>
          <figure className={`${styles.memeChoice} ${styles.gifAnimChoice}`}>
            <span className={styles.gifBadge} aria-hidden="true">GIF</span>
            <figcaption className={styles.memeHead}>Les calendriers de l&apos;Avent :</figcaption>
            <div className={styles.memeRow}>
              <span className={`${styles.memeTag} ${styles.memeNo}`}>Non</span>
              <span>Un chocolat au lait par jour</span>
            </div>
            <div className={styles.memeRow}>
              <span className={`${styles.memeTag} ${styles.memeYes}`}>Oui</span>
              <span>Ton mec, livré tous les soirs, sans emballage</span>
            </div>
          </figure>

          <figure className={styles.memeTweet}>
            <span className={styles.gifBadge} aria-hidden="true">GIF</span>
            <p>Personne :</p>
            <p>Absolument personne :</p>
            <p>
              <strong>Le Père Noël le 1ᵉʳ décembre :</strong> « Bon. On ouvre
              la case… et après, on ouvre autre chose. »
              <span className={styles.cursor} aria-hidden="true" />
            </p>
          </figure>

          <figure className={`${styles.memeSplit} ${styles.gifAnimSplit}`}>
            <span className={styles.gifBadge} aria-hidden="true">GIF</span>
            <div className={styles.memePanel}>
              <span className={styles.memeCaption}>Ce que tu crois</span>
              <span className={styles.memeBody}>Plein de paquets sous le sapin</span>
            </div>
            <div className={`${styles.memePanel} ${styles.memePanelHot}`}>
              <span className={styles.memeCaption}>La réalité</span>
              <span className={styles.memeBody}>
                Un seul paquet. Et il est pas sous le sapin.
              </span>
            </div>
          </figure>
        </div>

        <div className={`${styles.giftWrap} ${styles.reveal}`}>
          <Gift />
        </div>

        <div className={`${styles.rule} ${styles.reveal}`}>
          <span className={styles.ruleLabel}>La seule règle</span>
          <span>
            Chaque soir, après la case, c&apos;est moi qui déballe. Le papier
            cadeau, tu peux l&apos;enlever avant : ça ira plus vite.
          </span>
        </div>

        <p className={`${styles.closing} ${styles.reveal}`}>
          Joyeux décompte, mon amour. Échauffe-toi, la saison est longue.
        </p>

        <p className={`${styles.signedBy} ${styles.reveal}`}>Signé</p>
        <p className={`${styles.signature} ${styles.reveal}`}>
          celui qui va te faire crier « Ho ho ho »… et pas que trois fois
        </p>
      </article>
    </main>
  );
}
