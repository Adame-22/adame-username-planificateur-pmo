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

export default function NoelPage() {
  return (
    <main className={styles.root}>
      <p className={styles.message}>
        Une surprise t&apos;attend sous ton oreiller.
      </p>
    </main>
  );
}
