export const metadata = {
  title: "Planificateur PMO — CCPM / PERT",
  description: "Cadrez un projet en trois minutes : jalons proportionnés, buffer projet, fever chart et registre de risques.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
