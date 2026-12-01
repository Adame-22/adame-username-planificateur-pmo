import localFont from "next/font/local";
import "./globals.css";

// Fonts are self-hosted (latin subset, variable weight) so the build does not
// depend on a live Google Fonts response.
const playfair = localFont({
  src: "./fonts/playfair-display-latin.woff2",
  weight: "400 900",
  style: "normal",
  display: "swap",
  variable: "--font-title",
});

const nunito = localFont({
  src: "./fonts/nunito-latin.woff2",
  weight: "200 1000",
  style: "normal",
  display: "swap",
  variable: "--font-body",
});

export const metadata = {
  metadataBase: new URL(
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"
  ),
  title: "Une question pour toi 💌",
  description: "Une petite surprise rien que pour toi.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Pour toi 💌",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f3d6ff",
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${playfair.variable} ${nunito.variable}`}>
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
