"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./noel.module.css";
import { setMuted as setSoundMuted, sfx, unlock } from "./sound";

const LINES = [["Une", "surprise"], ["t’attend"], ["sous", "ton"]];
const WORD_COUNT = LINES.flat().length;
const LAST_WORD = "oreiller.";
const SENTENCE = "Une surprise t’attend sous ton oreiller.";

// Timeline, in milliseconds after the start button is pressed.
const T = {
  hello: 500,
  you: 2400,
  intro: 4000,
  secret: 6200,
  firstWord: 8000,
  wordEvery: 750,
  lockAppears: 12000,
  lockRefuses: 12600,
  oops: 12800,
  // Plan A: the key
  keySay: 15300,
  keyIn: 16300,
  keyBreak: 18500,
  keyAfter: 19700,
  // Plan B: the hammer
  hammerSay: 21600,
  hammerIn: 22600,
  hammerFly: 25300,
  ouch: 26100,
  // Plan C: asking nicely
  magicSay: 27500,
  please: 28900,
  lockNo: 30300,
  rude: 31200,
  // Plan D: the secret code
  codeSay: 32600,
  codeIn: 33800,
  codeFail1: 35700,
  codeRetry: 36700,
  codeFail2: 38500,
  codeGone: 39500,
  // Plan E: tickling
  tickleSay: 41600,
  featherIn: 42800,
  featherOut: 46100,
  // Plan F: bribing it with a biscuit
  cookieSay: 48300,
  cookieIn: 49500,
  cookieBite: 50500,
  cookieBurp: 52500,
  cookieNo: 53300,
  cookieAfter: 54300,
  // Plan G: hacking
  hackSay: 56600,
  hackStart: 57700,
  hackError: 61700,
  hackGone: 62900,
  dots: 63100,
  // Plan H: a lullaby
  lullSay: 64600,
  lullStart: 66100,
  lullSleep: 69400,
  lullWake: 72600,
  // Plan I: dynamite
  boomSay: 74900,
  boomIn: 76100,
  boomDud: 79500,
  boomPeek: 80500,
  boomAfter: 81300,
  // Plan J: the pro
  serious: 83200,
  glasses: 84700,
  pro: 85700,
  scope: 87300,
  locked: 91900,
  countdown: 92300,
  countEvery: 600,
  bolt: 94100,
  spin: 94400,
  snap: 95100,
  bang: 95300,
  replay: 99300,
  replayBang: 102300,
  final: 104100,
};

const MLG_TEXTS = [
  { text: "360", x: 20, y: 20, rot: -14, color: "#ffffff" },
  { text: "Quickscope", x: 50, y: 33, rot: 6, color: "#ffe14d", size: "big" },
  { text: "Wow", x: 76, y: 17, rot: 14, color: "#6ef3ff" },
  { text: "Maman viens voir", x: 50, y: 47, rot: -3, color: "#ffffff", size: "small" },
  { text: "Oh là là", x: 30, y: 60, rot: -8, color: "#ffb3c4" },
  { text: "GG", x: 80, y: 64, rot: 10, color: "#6ef3ff" },
  { text: "No scope", x: 30, y: 76, rot: 7, color: "#ffffff" },
  { text: "Sample text", x: 72, y: 71, rot: -6, color: "#ffb3c4", size: "small" },
  { text: "Précision 100 %", x: 50, y: 89, rot: -4, color: "#ffe14d", size: "small" },
];

const EXTRA_HITS = [
  { x: 24, y: 40, delay: 1300 },
  { x: 72, y: 46, delay: 1900 },
  { x: 44, y: 68, delay: 2350 },
  { x: 62, y: 27, delay: 2800 },
  { x: 34, y: 84, delay: 3200 },
];

// Hearts drifting up behind the final sentence.
const FLOATERS = [
  { x: 7, size: 16, time: 9, delay: 0, color: "#ff8fab" },
  { x: 19, size: 11, time: 12, delay: 3.5, color: "#ffd27a" },
  { x: 33, size: 20, time: 10, delay: 6, color: "#ff8fab" },
  { x: 48, size: 12, time: 13, delay: 1.5, color: "#fff8ec" },
  { x: 62, size: 18, time: 9.5, delay: 4.5, color: "#ffd27a" },
  { x: 75, size: 13, time: 11.5, delay: 7.5, color: "#ff8fab" },
  { x: 86, size: 21, time: 10.5, delay: 2.5, color: "#fff8ec" },
  { x: 94, size: 12, time: 12.5, delay: 5.5, color: "#ffd27a" },
];

const HEART = "M12 21C5 15 2 11.5 2 8a5 5 0 0110-1.5A5 5 0 0122 8c0 3.5-3 7-10 13z";
const SPARKLE = "M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12z";

function Icon({ d, ...props }) {
  return (
    <svg viewBox="0 0 24 24" {...props}>
      <path fill="currentColor" d={d} />
    </svg>
  );
}

function Mascot({ glasses = false, mood = "idle" }) {
  return (
    <span className={`${styles.mascot} ${styles[`mood_${mood}`] || ""}`} aria-hidden="true">
      <svg viewBox="0 0 144 126" className={styles.mascotBody}>
        <g className={styles.armL}>
          <path d="M32 72L13 59" stroke="#fff8ec" strokeWidth="18" strokeLinecap="round" />
          <path d="M32 72L13 59" stroke="#ff4b6e" strokeWidth="10" strokeLinecap="round" />
        </g>
        <g className={styles.armR}>
          <path d="M112 72l19-13" stroke="#fff8ec" strokeWidth="18" strokeLinecap="round" />
          <path d="M112 72l19-13" stroke="#ff4b6e" strokeWidth="10" strokeLinecap="round" />
        </g>
        <g transform="translate(12 8)">
          <path
            fill="#ff4b6e"
            stroke="#fff8ec"
            strokeWidth="7"
            strokeLinejoin="round"
            paintOrder="stroke"
            d="M60 104C22 74 5 54 5 33 5 15 19 4 34 4c12 0 21 6 26 17C65 10 74 4 86 4c15 0 29 11 29 29 0 21-17 41-55 71z"
          />
          <path fill="#ff8fa5" d="M24 20c5-7 14-9 20-6-8 1-15 6-18 14-2-2-3-5-2-8z" />
          <circle cx="29" cy="59" r="7" fill="#ff8fa5" />
          <circle cx="91" cy="59" r="7" fill="#ff8fa5" />
          <g className={styles.eyes}>
            <circle cx="43" cy="42" r="11.5" fill="#fff" />
            <circle cx="77" cy="42" r="11.5" fill="#fff" />
            <g className={styles.pupils}>
              <circle cx="44" cy="43" r="5.5" fill="#3c2a30" />
              <circle cx="78" cy="43" r="5.5" fill="#3c2a30" />
              <circle cx="46" cy="41" r="1.8" fill="#fff" />
              <circle cx="80" cy="41" r="1.8" fill="#fff" />
            </g>
          </g>
          <path
            className={styles.smile}
            d="M50 62q10 11 20 0"
            fill="none"
            stroke="#7a1626"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <ellipse className={styles.mouthOpen} cx="60" cy="66" rx="7.5" ry="6.5" fill="#7a1626" />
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
        </g>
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

function SpeakerIcon({ off = false }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M4 9v6h4l5 4V5L8 9z" />
      {off ? (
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
  );
}

export default function Show() {
  const [stage, setStage] = useState("start"); // start | intro | scope | mlg | final
  const [shown, setShown] = useState(0);
  const [lockVisible, setLockVisible] = useState(false);
  const [lockFx, setLockFx] = useState(""); // pop | shake | bonk | no | giggle | chomp
  const [prop, setProp] = useState(null); // key | hammer | feather | cookie | bomb
  const [code, setCode] = useState(null); // { digits: [..4], error }
  const [bites, setBites] = useState(0);
  const [dud, setDud] = useState(false);
  const [singing, setSinging] = useState(false);
  const [asleep, setAsleep] = useState(false);
  const [hack, setHack] = useState(null); // { pct, error }
  const [replayHit, setReplayHit] = useState(false);
  const [solved, setSolved] = useState(false);
  const [bubble, setBubble] = useState("");
  const [mood, setMood] = useState("idle");
  const [glasses, setGlasses] = useState(false);
  const [scopePhase, setScopePhase] = useState("search"); // search | locked | snap
  const [spin, setSpin] = useState(false);
  const [hearts, setHearts] = useState(false);
  const [count, setCount] = useState(null);
  const [bursts, setBursts] = useState([]);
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

  const start = useCallback(() => {
    unlock();
    clearTimers();
    const at = (ms, fn) => timers.current.push(setTimeout(fn, ms));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // The mascot talks while a line types itself, then settles into `after`.
    const say = (text, after) => {
      setBubble(text);
      setMood("talk");
      for (let i = 0; i < text.length; i += 2) sfx.tick(i * 0.028);
      at(text.length * 28 + 250, () => setMood(after));
    };

    // One-shot animation on the locked word.
    const lockEffect = (name, ms) => {
      setLockFx(name);
      at(ms, () => setLockFx(""));
    };

    setShown(0);
    setLockVisible(false);
    setLockFx("");
    setProp(null);
    setHack(null);
    setCode(null);
    setBites(0);
    setDud(false);
    setSinging(false);
    setAsleep(false);
    setReplayHit(false);
    setSolved(false);
    setBubble("");
    setMood("idle");
    setGlasses(false);
    setScopePhase("search");
    setSpin(false);
    setHearts(false);
    setCount(null);
    setBursts([]);
    sfx.pop();

    if (reduced) {
      setShown(WORD_COUNT);
      setLockVisible(true);
      setSolved(true);
      setGlasses(true);
      setStage("final");
      sfx.fanfare(0.1);
      return;
    }

    setStage("intro");
    sfx.boing(0.25);

    // 1. The mascot drops in, says hello, and the sentence arrives word by word.
    at(T.hello, () => {
      say("Coucou toi.", "wave");
      setHearts(true);
      sfx.ding(0.05, 2);
      sfx.sparkle(0.3);
    });
    at(T.you, () => {
      setHearts(false);
      say("Oui, toi.", "wave");
    });
    at(T.intro, () => say("J’ai un message pour toi.", "idle"));
    at(T.secret, () => say("Top secret.", "look"));
    for (let i = 0; i < WORD_COUNT; i++) {
      at(T.firstWord + i * T.wordEvery, () => {
        setShown(i + 1);
        setMood("look");
        sfx.ding(0, i);
        sfx.sparkle(0.12);
      });
    }
    at(T.lockAppears, () => {
      setLockVisible(true);
      lockEffect("pop", 600);
      sfx.clack();
    });
    at(T.lockRefuses, () => {
      lockEffect("shake", 500);
      setMood("shock");
      sfx.buzz();
    });
    at(T.oops, () => say("Oups. Le dernier mot est verrouillé.", "shock"));

    // 2. Plan A: a key. It jiggles three times, then snaps.
    at(T.keySay, () => say("Attends, j’ai la clé.", "idle"));
    at(T.keyIn, () => {
      setProp("key");
      setMood("look");
      sfx.slide();
    });
    [800, 1200, 1600].forEach((ms) => at(T.keyIn + ms, () => sfx.click()));
    at(T.keyBreak, () => {
      lockEffect("shake", 500);
      setMood("shock");
      sfx.crack();
    });
    at(T.keyAfter, () => {
      setProp(null);
      say("…Elle était neuve.", "flat");
    });

    // 3. Plan B: a hammer. Three hits, then the hammer flies off.
    at(T.hammerSay, () => say("Bon. Le marteau.", "idle"));
    at(T.hammerIn, () => {
      setProp("hammer");
      setMood("look");
      sfx.slide();
    });
    [700, 1400, 2100].forEach((ms) =>
      at(T.hammerIn + ms, () => {
        lockEffect("bonk", 300);
        sfx.bonk();
        if (navigator.vibrate) navigator.vibrate(30);
      }),
    );
    at(T.hammerFly, () => {
      sfx.whoosh();
      sfx.boing(0.45);
    });
    at(T.ouch, () => {
      setProp(null);
      say("Aïe.", "shock");
    });

    // 4. Plan C: asking nicely. The lock says no.
    at(T.magicSay, () => say("Le mot magique, alors.", "idle"));
    at(T.please, () => {
      say("S’il te plaît…", "plead");
      sfx.sparkle(0.2);
    });
    at(T.lockNo, () => {
      lockEffect("no", 800);
      sfx.buzz();
      sfx.buzz(0.4);
    });
    at(T.rude, () => say("Sympa.", "flat"));

    // 5. Plan D: the secret code. 1234, then 0000. Both wrong.
    const dial = (from, digits) => {
      at(from, () => setCode({ digits: [null, null, null, null], error: false }));
      for (let k = 0; k < 14; k++) at(from + k * 100, () => sfx.tick());
      digits.forEach((d, i) => {
        at(from + 350 + i * 330, () => {
          setCode((c) => c && { ...c, digits: c.digits.map((v, j) => (j === i ? d : v)) });
          sfx.click();
        });
      });
    };
    const wrongCode = (when) => {
      at(when, () => {
        setCode((c) => c && { ...c, error: true });
        lockEffect("no", 800);
        setMood("shock");
        sfx.buzz();
      });
    };
    at(T.codeSay, () => say("Je connais le code.", "idle"));
    at(T.codeIn, () => setMood("look"));
    dial(T.codeIn, ["1", "2", "3", "4"]);
    wrongCode(T.codeFail1);
    at(T.codeRetry, () => setMood("look"));
    dial(T.codeRetry, ["0", "0", "0", "0"]);
    wrongCode(T.codeFail2);
    at(T.codeGone, () => {
      setCode(null);
      say("Pourtant tout le monde met 1234.", "flat");
    });

    // 6. Plan E: tickling. The lock giggles and gives nothing away.
    at(T.tickleSay, () => say("Et si je le chatouille ?", "idle"));
    at(T.featherIn, () => {
      setProp("feather");
      setMood("look");
      sfx.slide();
    });
    at(T.featherIn + 600, () => {
      lockEffect("giggle", 2400);
      [0, 0.75, 1.5].forEach((t) => sfx.giggle(t));
    });
    at(T.featherOut, () => {
      setProp(null);
      say("Il rigole. Mais il lâche rien.", "flat");
    });

    // 7. Plan F: a biscuit. Eaten in three bites, and it is still no.
    at(T.cookieSay, () => say("Bon. Je vais l’acheter.", "idle"));
    at(T.cookieIn, () => {
      setBites(0);
      setProp("cookie");
      setMood("look");
      sfx.slide();
    });
    [1, 2, 3].forEach((n, i) => {
      at(T.cookieBite + i * 600, () => {
        setBites(n);
        lockEffect("chomp", 320);
        sfx.crunch();
      });
    });
    at(T.cookieBurp, () => {
      lockEffect("bonk", 300);
      sfx.burp();
    });
    at(T.cookieNo, () => {
      lockEffect("no", 800);
      setMood("shock");
      sfx.buzz();
    });
    at(T.cookieAfter, () => {
      setProp(null);
      say("Il a tout mangé. Et c’est non.", "flat");
    });

    // 8. Plan G: hacking. 99 %, then an error.
    at(T.hackSay, () => say("Autre idée : le piratage.", "idle"));
    at(T.hackStart, () => {
      setHack({ pct: 0, error: false });
      setMood("look");
    });
    for (let k = 1; k <= 33; k++) {
      at(T.hackStart + k * 75, () => {
        setHack({ pct: Math.min(99, k * 3), error: false });
        sfx.tick();
      });
    }
    at(T.hackError, () => {
      setHack({ pct: 99, error: true });
      lockEffect("no", 800);
      setMood("shock");
      sfx.error();
    });
    at(T.hackGone, () => setHack(null));
    at(T.dots, () => say("…", "flat"));

    // 9. Plan H: a lullaby. The mascot is the one who falls asleep.
    at(T.lullSay, () => say("Une berceuse. Ça marche toujours.", "idle"));
    at(T.lullStart, () => {
      setBubble("Dodo, le cadenas, do…");
      setMood("sing");
      setSinging(true);
      sfx.lullaby();
    });
    at(T.lullSleep, () => {
      setSinging(false);
      setAsleep(true);
      setBubble("");
      setMood("sleep");
      sfx.snore(0.3);
      sfx.snore(1.7);
    });
    at(T.lullWake, () => {
      setAsleep(false);
      lockEffect("shake", 500);
      sfx.buzz();
      say("Hein ? Non, je dormais pas.", "shock");
    });

    // 10. Plan I: dynamite. A long fuse, and a damp squib.
    at(T.boomSay, () => say("Bon. Les grands moyens.", "idle"));
    at(T.boomIn, () => {
      setDud(false);
      setProp("bomb");
      setMood("brace");
      setBubble("");
      sfx.clack();
      sfx.fuse(0.3);
    });
    at(T.boomIn + 1900, () => lockEffect("shake", 500));
    at(T.boomDud, () => {
      setDud(true);
      sfx.pfft();
    });
    at(T.boomPeek, () => setMood("look"));
    at(T.boomAfter, () => {
      setProp(null);
      say("…Pétard mouillé.", "flat");
    });

    // 11. Plan J: sunglasses on, call a pro.
    at(T.serious, () => say("OK. Fini de rigoler.", "flat"));
    at(T.glasses, () => {
      setGlasses(true);
      setMood("cool");
      sfx.slide();
      sfx.clack(0.32);
    });
    at(T.pro, () => {
      say("J’appelle un pro.", "cool");
      sfx.ring(0.7);
    });

    // 12. The sniper: search, lock, countdown, 360, quickscope.
    at(T.scope, () => {
      const root = rootRef.current.getBoundingClientRect();
      const lock = lockRef.current.getBoundingClientRect();
      const x = lock.left + lock.width / 2 - root.left;
      const y = lock.top + lock.height / 2 - root.top;
      setTarget({ x, y, cx: x - root.width / 2, cy: y - root.height / 2 });
      setLockFx("");
      setStage("scope");
      sfx.whoosh();
      for (let t = 0.1; t < 4.5; t += 0.5) sfx.beep(t);
      [0.2, 1.0, 1.7, 2.3, 2.8, 3.25, 3.65, 4.0, 4.3].forEach((t) => sfx.thump(t));
    });
    at(T.locked, () => {
      setScopePhase("locked");
      sfx.lock();
    });
    [3, 2, 1].forEach((n, i) => {
      at(T.countdown + i * T.countEvery, () => {
        setCount(n);
        sfx.count(n);
      });
    });
    at(T.bolt, () => {
      setCount(null);
      sfx.bolt();
    });
    at(T.spin, () => {
      setSpin(true);
      sfx.spin();
    });
    at(T.snap, () => {
      setSpin(false);
      setScopePhase("snap");
    });

    // 13. Bang, then the old-school montage chaos.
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

    // 14. Slow-motion replay of the shot.
    at(T.replay, () => {
      setStage("replay");
      setSolved(false);
      setReplayHit(false);
      sfx.rewind();
    });
    at(T.replayBang, () => {
      setSolved(true);
      setReplayHit(true);
      sfx.slowShot();
      if (navigator.vibrate) navigator.vibrate(200);
    });

    // 15. Calm again: the full sentence stays on screen, the mascot wraps up.
    at(T.final, () => {
      setStage("final");
      setMood("jump");
      setBubble("De rien.");
      sfx.fanfare(0.1);
    });
    at(T.final + 3600, () => say("Allez, file voir.", "jump"));
    at(T.final + 7400, () => say("T’es encore là…", "flat"));
    at(T.final + 11000, () => say("L’oreiller. Maintenant.", "cool"));
  }, []);

  // On the final screen, every tap throws a little burst of hearts.
  const tap = (e) => {
    if (stage !== "final" || e.target.closest("button")) return;
    const root = rootRef.current.getBoundingClientRect();
    const id = `${Date.now()}-${Math.random()}`;
    setBursts((list) => [...list.slice(-4), { id, x: e.clientX - root.left, y: e.clientY - root.top }]);
    sfx.pop();
    sfx.sparkle(0.06);
    timers.current.push(
      setTimeout(() => setBursts((list) => list.filter((b) => b.id !== id)), 1000),
    );
  };

  const toggleMute = () => {
    setMuted((m) => {
      setSoundMuted(!m);
      return !m;
    });
  };

  const vars = {
    "--ox": `${target.x}px`,
    "--oy": `${target.y}px`,
    "--tx": `${target.cx}px`,
    "--ty": `${target.cy}px`,
  };

  let wordIndex = 0;

  return (
    <main ref={rootRef} className={styles.root} style={vars} onPointerDown={tap}>
      {stage !== "start" && (
        <button
          type="button"
          className={styles.mute}
          onClick={toggleMute}
          aria-label={muted ? "Remettre le son" : "Couper le son"}
        >
          <SpeakerIcon off={muted} />
        </button>
      )}

      {stage === "start" && (
        <section className={styles.start}>
          <Mascot mood="wave" />
          <h1 className={styles.startTitle}>Tu as un message</h1>
          <button type="button" className={styles.cta} onClick={start}>
            Ouvrir
          </button>
          <p className={styles.soundHint}>
            <SpeakerIcon />
            Monte le son
          </p>
        </section>
      )}

      {stage !== "start" && (
        <section
          className={[
            styles.scene,
            spin ? styles.sceneSpin : "",
            stage === "scope" && scopePhase === "snap" ? styles.sceneZoom : "",
            stage === "mlg" ? styles.sceneMlg : "",
            stage === "final" ? styles.sceneFinal : "",
            stage === "replay" ? styles.sceneReplay : "",
            asleep ? styles.sceneSleep : "",
          ].join(" ")}
        >
          <div className={styles.glows} aria-hidden="true">
            <span />
            <span />
          </div>
          <div className={styles.dim} aria-hidden="true" />
          {stage === "final" && <div className={styles.rays} aria-hidden="true" />}
          {stage === "final" && (
            <div className={styles.floaters} aria-hidden="true">
              {FLOATERS.map((f) => (
                <Icon
                  key={f.x}
                  d={HEART}
                  style={{
                    left: `${f.x}%`,
                    width: f.size,
                    color: f.color,
                    animationDuration: `${f.time}s`,
                    animationDelay: `-${f.delay}s`,
                  }}
                />
              ))}
            </div>
          )}

          <div className={styles.coach}>
            {hearts && (
              <span className={styles.love} aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Icon key={i} d={HEART} style={{ "--i": i }} />
                ))}
              </span>
            )}
            {stage === "final" && <Icon d={HEART} className={styles.kiss} aria-hidden="true" />}
            {singing && (
              <span className={styles.notes} aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <svg key={i} viewBox="0 0 24 24" style={{ "--i": i }}>
                    <g fill="currentColor">
                      <ellipse cx="8" cy="19" rx="5" ry="3.6" transform="rotate(-20 8 19)" />
                      <rect x="11.2" y="3" width="2" height="16" />
                      <path d="M13.2 3c4 1 6.5 4 6.5 8.5-2-3-4-4.2-6.5-4.5z" />
                    </g>
                  </svg>
                ))}
              </span>
            )}
            {asleep && (
              <span className={styles.zzz} aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <i key={i} style={{ "--i": i }}>
                    z
                  </i>
                ))}
              </span>
            )}
            <Mascot glasses={glasses} mood={mood} />
            <p className={`${styles.bubble} ${bubble ? "" : styles.bubbleEmpty}`}>
              {bubble && <Typed text={bubble} />}
            </p>
          </div>

          <p className={styles.sentence} aria-label={stage === "final" ? SENTENCE : undefined}>
            {LINES.map((line, l) => (
              <span key={l} className={styles.line} aria-hidden="true">
                {line.map((word) => {
                  const i = wordIndex++;
                  return (
                    <span key={word} className={`${styles.word} ${i < shown ? styles.wordIn : ""}`}>
                      <span className={styles.wave} style={{ "--d": `${i * 0.12}s` }}>
                        {word}
                      </span>
                      <i className={styles.spark} />
                    </span>
                  );
                })}
              </span>
            ))}
            <span className={`${styles.line} ${styles.keyLine}`} aria-hidden="true">
              {solved ? (
                <span className={styles.key}>
                  {LAST_WORD}
                  {stage === "final" &&
                    [0, 1, 2, 3].map((i) => (
                      <Icon key={i} d={SPARKLE} className={styles.twinkle} style={{ "--i": i }} />
                    ))}
                  <svg className={styles.underline} viewBox="0 0 200 14" preserveAspectRatio="none">
                    <path d="M3 9 C 45 2, 95 13, 140 6 S 190 5, 197 8" />
                  </svg>
                </span>
              ) : (
                <span className={styles.lockWrap}>
                  <span
                    ref={lockRef}
                    className={[
                      styles.lock,
                      lockVisible ? styles.lockIn : "",
                      lockFx ? styles[`fx_${lockFx}`] : "",
                    ].join(" ")}
                  >
                    <svg viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M7 10V8a5 5 0 0110 0v2h1a2 2 0 012 2v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7a2 2 0 012-2zm2.5 0h5V8a2.5 2.5 0 00-5 0z"
                      />
                    </svg>
                    ???
                  </span>
                  {prop === "key" && (
                    <svg className={styles.propKey} viewBox="0 0 64 28">
                      <g
                        fill="none"
                        stroke="#ffd27a"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="50" cy="14" r="9" />
                        <path d="M41 14H6M6 14v9M17 14v7" />
                      </g>
                    </svg>
                  )}
                  {prop === "hammer" && (
                    <svg className={styles.propHammer} viewBox="0 0 64 64">
                      <path d="M54 58L24 24" stroke="#c98a4b" strokeWidth="7" strokeLinecap="round" />
                      <g transform="rotate(-45 22 22)">
                        <rect x="4" y="12" width="36" height="20" rx="4" fill="#e3e3ea" />
                        <rect x="4" y="12" width="9" height="20" rx="3" fill="#b9b9c4" />
                      </g>
                    </svg>
                  )}
                  {prop === "feather" && (
                    <svg className={styles.propFeather} viewBox="0 0 64 28">
                      <path fill="#fff8ec" d="M5 15C14 3 40 0 59 9 46 23 19 27 5 15z" />
                      <path
                        fill="none"
                        stroke="#e0a630"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        d="M2 16C20 12 42 10 62 8M22 12l-5-5M32 11l-4-6M42 10l-3-6M24 13l-3 7M35 12l-2 8M45 10l-1 7"
                      />
                    </svg>
                  )}
                  {prop === "cookie" && (
                    <span className={styles.propCookie}>
                      <svg key={bites} viewBox="0 0 40 40">
                        <mask id="cookieBites">
                          <rect width="40" height="40" fill="#fff" />
                          {bites >= 1 && <circle cx="3" cy="12" r="12" fill="#000" />}
                          {bites >= 2 && <circle cx="6" cy="31" r="13" fill="#000" />}
                          {bites >= 3 && <rect width="40" height="40" fill="#000" />}
                        </mask>
                        <g mask="url(#cookieBites)">
                          <circle cx="20" cy="20" r="18" fill="#d9a05b" />
                          <circle cx="20" cy="20" r="18" fill="none" stroke="#b97a3a" strokeWidth="3" />
                          <g fill="#5a3320">
                            <circle cx="13" cy="13" r="3" />
                            <circle cx="26" cy="11" r="2.6" />
                            <circle cx="29" cy="24" r="3" />
                            <circle cx="16" cy="27" r="2.6" />
                            <circle cx="21" cy="19" r="2.2" />
                          </g>
                        </g>
                        {bites >= 3 && (
                          <g className={styles.crumbs} fill="#d9a05b">
                            <circle cx="9" cy="22" r="2.4" />
                            <circle cx="16" cy="28" r="1.8" />
                            <circle cx="5" cy="31" r="1.6" />
                            <circle cx="13" cy="17" r="1.4" />
                          </g>
                        )}
                      </svg>
                    </span>
                  )}
                  {prop === "bomb" && (
                    <svg className={`${styles.propBomb} ${dud ? styles.bombDud : ""}`} viewBox="0 0 44 66">
                      <path className={styles.fuse} d="M22 26L38 6" pathLength="1" />
                      <rect x="11" y="26" width="22" height="38" rx="4" fill="#e23c3c" />
                      <rect x="11" y="33" width="22" height="5" fill="#fff8ec" />
                      <rect x="11" y="52" width="22" height="5" fill="#fff8ec" />
                      <rect x="11" y="26" width="6" height="38" rx="3" fill="#000" opacity="0.14" />
                      <g className={styles.sparkMove}>
                        <path
                          className={styles.sparkStar}
                          fill="#ffe14d"
                          d="M38 -2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"
                        />
                      </g>
                      <g className={styles.puff} fill="#d9d2cf">
                        <circle cx="22" cy="20" r="6" />
                        <circle cx="14" cy="16" r="4.5" />
                        <circle cx="30" cy="15" r="5" />
                      </g>
                    </svg>
                  )}
                </span>
              )}
            </span>
            {code && (
              <span className={`${styles.hack} ${styles.code} ${code.error ? styles.codeError : ""}`} aria-hidden="true">
                <span className={styles.hackLabel}>{code.error ? "Code faux" : "Code secret"}</span>
                <span className={styles.digits}>
                  {code.digits.map((d, i) => (
                    <span key={i} className={styles.digit}>
                      {d === null ? <span className={styles.strip}>0 1 2 3 4 5 6 7 8 9</span> : d}
                    </span>
                  ))}
                </span>
              </span>
            )}
            {hack && (
              <span className={`${styles.hack} ${hack.error ? styles.hackError : ""}`} aria-hidden="true">
                <span className={styles.hackLabel}>
                  {hack.error ? "Erreur : accès refusé" : "Piratage en cours…"}
                  <b>{hack.error ? "" : `${hack.pct} %`}</b>
                </span>
                <span className={styles.hackBar}>
                  <i style={{ width: `${hack.error ? 0 : hack.pct}%` }} />
                </span>
              </span>
            )}
          </p>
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
          {count && (
            <p key={count} className={styles.count}>
              {count}
            </p>
          )}
          {spin && <p className={styles.spinLabel}>360°</p>}
        </div>
      )}

      {stage === "replay" && (
        <div className={styles.replayLayer} aria-hidden="true">
          <div className={styles.scanlines} />
          <div className={`${styles.scopeMove} ${styles.scope_locked}`}>
            <div className={`${styles.scopeLens} ${styles.lensSlow}`}>
              <i className={styles.scopeDot} />
            </div>
          </div>
          <p className={styles.replayBadge}>Ralenti</p>
          <p className={styles.replaySpeed}>x0.25</p>
          {replayHit && (
            <>
              <div className={styles.flashSoft} />
              <Hitmarker
                style={{ left: "var(--ox)", top: "var(--oy)", animationDuration: "1.4s", width: 72, height: 72, margin: -36 }}
              />
            </>
          )}
        </div>
      )}

      {stage === "mlg" && (
        <div className={styles.mlg} aria-hidden="true">
          <div className={styles.rainbow} />
          <div className={styles.flash} />
          <div className={styles.shards}>
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} style={{ "--a": `${i * 36 + 12}deg`, "--dist": `${70 + (i % 3) * 38}px` }} />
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
              className={[
                styles.mlgText,
                m.size === "big" ? styles.mlgBig : "",
                m.size === "small" ? styles.mlgSmall : "",
              ].join(" ")}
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

      {bursts.map((b) => (
        <span key={b.id} className={styles.tapBurst} style={{ left: b.x, top: b.y }} aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Icon key={i} d={HEART} style={{ "--a": `${i * 60 + 20}deg` }} />
          ))}
        </span>
      ))}

      {stage === "final" && (
        <button type="button" className={styles.replay} onClick={start}>
          Rejouer
        </button>
      )}
    </main>
  );
}
