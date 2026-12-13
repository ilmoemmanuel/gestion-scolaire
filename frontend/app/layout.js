import "./globals.css";

export const metadata = { title: "Collège Horizon – Gestion scolaire" };

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
