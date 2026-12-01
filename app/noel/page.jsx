import Show from "./Show";

export const metadata = {
  title: "Leçon du jour",
  description: "Une surprise t'attend.",
  robots: { index: false, follow: false },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fff9f1",
  viewportFit: "cover",
};

export default function NoelPage() {
  return <Show />;
}
