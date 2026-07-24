import "./globals.css";

export const metadata = {
  title: "Une question pour toi 💌",
  description: "Une petite surprise rien que pour toi.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f3d6ff",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
