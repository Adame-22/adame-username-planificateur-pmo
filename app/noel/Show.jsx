"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./noel.module.css";
import { setMuted as setSoundMuted, sfx, unlock } from "./sound";

const WORDS = ["Une", "surprise", "t’attend", "sous", "ton"];
const BANK_ORDER = [3, 0, 2, 4, 1];
const LAST_WORD = "oreiller.";
const SENTENCE = "Une surprise t’attend sous ton oreiller.";

// Timeline, in milliseconds after the start button is pressed.
const T = {
  firstBubble: 300,
  firstTile: 1900,
  tileEvery: 650,
  lockedTry: 5300,
  secondBubble: 5700,
  thirdBubble: 8000,
  glasses: 8800,
  scope: 10000,
  locked: 13200,
  spin: 14300,
  snap: 15000,
  bang: 15200,
  answer: 18600,
  final: 21800,
};

const MLG_TEXTS = [
  { text: "360", x: 20, y: 20, rot: -14, color: "#ffffff" },
  { text: "Quickscope", x: 50, y: 33, rot: 6, color: "#ffe14d", size: "big" },
  { text: "Wow", x: 76, y: 17, rot: 14, color: "#6ef3ff" },
  { text: "Maman viens voir", x: 50, y: 47, rot: -3, color: "#ffffff", size: "small" },
  { text: "Oh là là", x: 30, y: 60, rot: -8, color: "#ff8fab" },
  { text: "GG", x: 80, y: 64, rot: 10, color: "#6ef3ff" },
  { text: "No scope", x: 30, y: 76, rot: 7, color: "#ffffff" },
  { text: "Précision 100 %", x: 50, y: 89, rot: -4, color: "#ffe14d", size: "small" },
];

const EXTRA_HITS = [
  { x: 24, y: 40, delay: 1300 },
  { x: 72, y: 46, delay: 1900 },
  { x: 44, y: 68, delay: 2350 },
];

function Mascot({ glasses = false, mood = "idle" }) {
  return (
    <span className={`${styles.mascot} ${styles[`mascot_${mood}`] || ""}`} aria-hidden="true">
      <svg viewBox="0 0 120 112" className={styles.mascotBody}>
        <path
          fill="#ff4b6e"
          d="M60 104C22 74 5 54 5 33 5 15 19 4 34 4c12 0 21 6 26 17C65 10 74 4 86 4c15 0 29 11 29 29 0 21-17 41-55 71z"
        />
        <path fill="#ff7d96" d="M24 20c5-7 14-9 20-6-8 1-15 6-18 14-2-2-3-5-2-8z" />
        <circle cx="30" cy="58" r="7" fill="#ff8fa5" />
        <circle cx="90" cy="58" r="7" fill="#ff8fa5" />
        <g className={styles.eyes}>
          <circle cx="43" cy="42" r="11.5" fill="#fff" />
          <circle cx="77" cy="42" r="11.5" fill="#fff" />
          <circle cx="45" cy="44" r="5.5" fill="#3c2a30" />
          <circle cx="79" cy="44" r="5.5" fill="#3c2a30" />
          <circle cx="47" cy="42" r="1.8" fill="#fff" />
          <circle cx="81" cy="42" r="1.8" fill="#fff" />
        </g>
        <path
          className={styles.mouth}
          d="M50 62q10 11 20 0"
          fill="none"
          stroke="#7a1626"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {glasses && (
          <g className={styles.glasses}>
            <path
              fill="#16161a"
              d="M24 33h32v10c0 7-5 12-12 12h-8c-7 0-12-5-12-12zM64 33h32v10c0 7-5 12-12 12h-8c-7 0-12-5-12-12z"
            />
            <rect x="20" y="33" width="80" height="5" rx="2" fill="#16161a" />
            <path fill="#fff" opacity="0.5" d="M30 38h9l-5 9h-6zM70 38h9l-5 9h-6z" />
          </g>
        )}
      </svg>
      <span className={styles.mascotShadow} />
    </span>
  );
}

function Typed({ text }) {
  let index = 0;
  return (
    <span key={text} aria-label={text}>
      {text.split(" ").map((word, w) => (
        <span key={w} className={styles.typedWord} aria-hidden="true">
          {word.split("").map((ch) => {
            const delay = index++ * 28;
            return (
              <span key={delay} className={styles.typedChar} style={{ animationDelay: `${delay}ms` }}>
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}

function Hitmarker({ style }) {
  return (
    <svg className={styles.hit} viewBox="0 0 36 36" style={style} aria-hidden="true">
      <g stroke="#000" strokeWidth="4.6" strokeLinecap="round">
        <path d="M4 4l10 10M32 4L22 14M4 32l10-10M32 32L22 22" />
      </g>
      <g stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
        <path d="M4 4l10 10M32 4L22 14M4 32l10-10M32 32L22 22" />
      </g>
    </svg>
  );
}

export default function Show() {
  const [stage, setStage] = useState("start"); // start | lesson | scope | mlg | answer | final
  const [placed, setPlaced] = useState(0);
  const [bubble, setBubble] = useState("");
  const [glasses, setGlasses] = useState(false);
  const [lockShake, setLockShake] = useState(false);
  const [scopePhase, setScopePhase] = useState("search"); // search | locked | snap
  const [spin, setSpin] = useState(false);
  const [solved, setSolved] = useState(false);
  const [target, setTarget] = useState({ x: 0, y: 0, cx: 0, cy: 0 });
  const [muted, setMuted] = useState(false);

  const timers = useRef([]);
  const rootRef = useRef(null);
  const lockRef = useRef(null);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => clearTimers, []);

  const say = useCallback((text) => {
    setBubble(text);
    for (let i = 0; i < text.length; i += 2) sfx.tick(i * 0.028);
  }, []);

  const start = useCallback(() => {
    unlock();
    clearTimers();
    const at = (ms, fn) => timers.current.push(setTimeout(fn, ms));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    setPlaced(0);
    setBubble("");
    setGlasses(false);
    setLockShake(false);
    setScopePhase("search");
    setSpin(false);
    setSolved(false);
    sfx.pop();

    if (reduced) {
      setStage("final");
      sfx.fanfare(0.1);
      return;
    }

    setStage("lesson");

    // 1. The lesson: the sentence builds itself, one tile at a time.
    at(T.firstBubble, () => say("Remets la phrase dans l’ordre."));
    WORDS.forEach((_, i) => {
      at(T.firstTile + i * T.tileEvery, () => {
        setPlaced(i + 1);
        sfx.ding(0, i);
      });
    });
    at(T.lockedTry, () => {
      setLockShake(true);
      sfx.buzz();
    });
    at(T.secondBubble, () => say("Hmm. Le dernier mot est verrouillé."));
    at(T.lockedTry + 1900, () => {
      setLockShake(false);
    });
    at(T.lockedTry + 2000, () => {
      setLockShake(true);
      sfx.buzz();
    });
    at(T.thirdBubble, () => say("Bouge pas. Je gère."));
    at(T.glasses, () => {
      setGlasses(true);
      sfx.slide();
      sfx.clack(0.32);
    });

    // 2. The sniper: search, lock, 360, quickscope.
    at(T.scope, () => {
      const root = rootRef.current.getBoundingClientRect();
      const lock = lockRef.current.getBoundingClientRect();
      const x = lock.left + lock.width / 2 - root.left;
      const y = lock.top + lock.height / 2 - root.top;
      setTarget({ x, y, cx: x - root.width / 2, cy: y - root.height / 2 });
      setLockShake(false);
      setStage("scope");
      sfx.whoosh();
      for (let t = 0.1; t < 3.1; t += 0.5) sfx.beep(t);
      [0.2, 0.9, 1.5, 2.0, 2.4, 2.75, 3.0].forEach((t) => sfx.thump(t));
    });
    at(T.locked, () => {
      setScopePhase("locked");
      sfx.lock();
    });
    at(T.spin, () => {
      setSpin(true);
      sfx.spin();
    });
    at(T.snap, () => {
      setSpin(false);
      setScopePhase("snap");
    });

    // 3. Bang, then the old-school montage chaos.
    at(T.bang, () => {
      setStage("mlg");
      setSolved(true);
      sfx.shot();
      sfx.hit(0.02);
      sfx.hit(0.16);
      sfx.hit(0.3);
      sfx.horn(0.22, 0.45);
      sfx.horn(0.22, 0.8);
      sfx.horn(0.85, 1.15);
      EXTRA_HITS.forEach((h) => sfx.hit(h.delay / 1000));
      sfx.drop(2.5);
      if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
    });

    // 4. Calm again: right answer, then the final screen.
    at(T.answer, () => {
      setStage("answer");
      say("Trop facile.");
      sfx.correct(0.15);
    });
    at(T.final, () => {
      setStage("final");
      sfx.fanfare(0.1);
    });
  }, [say]);

  const toggleMute = () => {
    setMuted((m) => {
      setSoundMuted(!m);
      return !m;
    });
  };

  const inScene = stage === "lesson" || stage === "scope" || stage === "mlg" || stage === "answer";
  const progress = stage === "answer" || stage === "final" ? 100 : ((placed + (solved ? 1 : 0)) / 6) * 100;
  const vars = {
    "--ox": `${target.x}px`,
    "--oy": `${target.y}px`,
    "--tx": `${target.cx}px`,
    "--ty": `${target.cy}px`,
  };

  return (
    <main ref={rootRef} className={styles.root} style={vars}>
      {stage !== "start" && (
        <button
          type="button"
          className={styles.mute}
          onClick={toggleMute}
          aria-label={muted ? "Remettre le son" : "Couper le son"}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M4 9v6h4l5 4V5L8 9z" />
            {muted ? (
              <path stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" d="M16 9l5 6M21 9l-5 6" />
            ) : (
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                d="M16 9.5a4 4 0 010 5M18.5 7a7.5 7.5 0 010 10"
              />
            )}
          </svg>
        </button>
      )}

      {stage === "start" && (
        <section className={styles.start}>
          <Mascot mood="idle" />
          <p className={styles.kicker}>Leçon du jour</p>
          <h1 className={styles.startTitle}>Trouve ta surprise</h1>
          <button type="button" className={styles.cta} onClick={start}>
            C’est parti
          </button>
          <p className={styles.soundHint}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M4 9v6h4l5 4V5L8 9z" />
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                d="M16 9.5a4 4 0 010 5M18.5 7a7.5 7.5 0 010 10"
              />
            </svg>
            Monte le son
          </p>
        </section>
      )}

      {inScene && (
        <section
          className={[
            styles.scene,
            spin ? styles.sceneSpin : "",
            stage === "scope" && scopePhase === "snap" ? styles.sceneZoom : "",
            stage === "mlg" ? styles.sceneMlg : "",
          ].join(" ")}
        >
          <div className={styles.progress} aria-hidden="true">
            <span className={styles.progressFill} style={{ width: `${Math.max(progress, 4)}%` }} />
          </div>

          <div className={styles.coach}>
            <Mascot glasses={glasses} mood={stage === "answer" ? "happy" : "idle"} />
            <p className={styles.bubble}>{bubble && <Typed text={bubble} />}</p>
          </div>

          <div className={styles.answer}>
            {WORDS.slice(0, placed).map((word) => (
              <span key={word} className={`${styles.tile} ${styles.tileIn}`}>
                {word}
              </span>
            ))}
            {solved ? (
              <span className={`${styles.tile} ${styles.tileGold}`}>{LAST_WORD}</span>
            ) : (
              placed === WORDS.length && <span className={styles.slot} />
            )}
          </div>

          <div className={styles.bank}>
            {BANK_ORDER.map((i) => (
              <span key={i} className={`${styles.tile} ${i < placed ? styles.tileUsed : ""}`}>
                {WORDS[i]}
              </span>
            ))}
            <span
              ref={lockRef}
              className={[
                styles.tile,
                styles.tileLocked,
                lockShake ? styles.tileShake : "",
                solved ? styles.tileUsed : "",
              ].join(" ")}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M7 10V8a5 5 0 0110 0v2h1a2 2 0 012 2v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7a2 2 0 012-2zm2.5 0h5V8a2.5 2.5 0 00-5 0z"
                />
              </svg>
              ???
            </span>
          </div>

          <div className={styles.footer}>
            {stage === "answer" ? (
              <div className={styles.banner}>
                <span className={styles.bannerIcon} aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 12.5l4.5 4.5L19 7.5"
                    />
                  </svg>
                </span>
                <span>
                  <strong>Bonne réponse !</strong>
                  <em>+100 XP</em>
                </span>
              </div>
            ) : (
              <span className={styles.ghostButton}>Vérifier</span>
            )}
          </div>
        </section>
      )}

      {stage === "scope" && (
        <div className={styles.scopeLayer} aria-hidden="true">
          <div className={`${styles.scopeMove} ${styles[`scope_${scopePhase}`]}`}>
            <div className={styles.scopeLens}>
              <i className={styles.scopeDot} />
            </div>
          </div>
          <p className={`${styles.hud} ${scopePhase !== "search" ? styles.hudLocked : ""}`}>
            {scopePhase === "search" ? "Recherche de la cible…" : "Cible verrouillée"}
          </p>
          {spin && <p className={styles.spinLabel}>360°</p>}
        </div>
      )}

      {stage === "mlg" && (
        <div className={styles.mlg} aria-hidden="true">
          <div className={styles.flash} />
          <div className={styles.shards}>
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} style={{ "--a": `${i * 36 + 12}deg`, "--d": `${70 + (i % 3) * 38}px` }} />
            ))}
          </div>
          {[0, 140, 280].map((delay, i) => (
            <Hitmarker
              key={delay}
              style={{
                left: `calc(var(--ox) + ${[0, 14, -10][i]}px)`,
                top: `calc(var(--oy) + ${[0, -10, 8][i]}px)`,
                animationDelay: `${delay}ms`,
              }}
            />
          ))}
          {EXTRA_HITS.map((h) => (
            <Hitmarker
              key={h.delay}
              style={{ left: `${h.x}%`, top: `${h.y}%`, animationDelay: `${h.delay}ms` }}
            />
          ))}
          <p className={styles.plus}>+100</p>
          {MLG_TEXTS.map((m, i) => (
            <p
              key={m.text}
              className={`${styles.mlgText} ${m.size === "big" ? styles.mlgBig : ""} ${m.size === "small" ? styles.mlgSmall : ""}`}
              style={{
                left: `${m.x}%`,
                top: `${m.y}%`,
                color: m.color,
                "--rot": `${m.rot}deg`,
                animationDelay: `${300 + i * 290}ms`,
              }}
            >
              {m.text}
            </p>
          ))}
        </div>
      )}

      {stage === "final" && (
        <section className={styles.final}>
          <div className={styles.burst} aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => (
              <i key={i} style={{ "--a": `${i * 20}deg`, "--d": `${110 + (i % 4) * 34}px` }} />
            ))}
          </div>
          <Mascot glasses mood="jump" />
          <h1 className={styles.sentence} aria-label={SENTENCE}>
            <span aria-hidden="true" style={{ animationDelay: "0.5s" }}>
              Une surprise t’attend
            </span>
            <span aria-hidden="true" style={{ animationDelay: "1.1s" }}>
              sous ton
            </span>
            <strong aria-hidden="true" style={{ animationDelay: "1.7s" }}>
              {LAST_WORD}
            </strong>
          </h1>
          <ul className={styles.stats}>
            <li className={styles.statGold} style={{ animationDelay: "2.5s" }}>
              <span>Total XP</span>
              <strong>+100</strong>
            </li>
            <li className={styles.statGreen} style={{ animationDelay: "2.7s" }}>
              <span>Précision</span>
              <strong>100 %</strong>
            </li>
            <li className={styles.statRed} style={{ animationDelay: "2.9s" }}>
              <span>Quickscope</span>
              <strong>360°</strong>
            </li>
          </ul>
          <button type="button" className={styles.replay} onClick={start}>
            Rejouer
          </button>
        </section>
      )}
    </main>
  );
}
