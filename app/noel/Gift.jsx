"use client";

import { useState } from "react";
import styles from "./noel.module.css";

export default function Gift() {
  const [open, setOpen] = useState(false);

  return (
    <div className={`${styles.gift} ${open ? styles.giftOpen : ""}`}>
      <button
        type="button"
        className={styles.giftButton}
        onClick={() => setOpen(true)}
        disabled={open}
        aria-label="Ouvrir le paquet bonus"
      >
        <span className={styles.giftLid} aria-hidden="true">
          <span className={styles.giftBow} />
        </span>
        <span className={styles.giftBox} aria-hidden="true" />
      </button>

      {open ? (
        <p className={styles.giftReveal}>
          <span className={styles.giftRevealLabel}>Case bonus</span>
          La case 0, c&apos;est ce soir. Tenue exigée&nbsp;: aucune.
        </p>
      ) : (
        <p className={styles.giftHint}>Touche le paquet</p>
      )}
    </div>
  );
}
