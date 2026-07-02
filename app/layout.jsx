import { Playfair_Display } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
});

export const metadata = {
  title: "Une date ?",
  description: "Un petit site fait avec amour pour te poser une question.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={playfair.variable}>
      <body>{children}</body>
    </html>
  );
}
