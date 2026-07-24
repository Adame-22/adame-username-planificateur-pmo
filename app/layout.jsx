export const metadata = {
  title: "Une question pour toi 💌",
  description: "Une petite surprise rien que pour toi.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
