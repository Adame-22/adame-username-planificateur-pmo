import Show from "./Show";

export const metadata = {
  title: "Un message pour toi",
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
  return <Show />;
}
