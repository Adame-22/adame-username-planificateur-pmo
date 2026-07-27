import { Playfair_Display, Nunito } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-title",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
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
