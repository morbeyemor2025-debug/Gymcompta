import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GYMFLEX — Encaissement Cash & Mobile Money pour salles de sport",
  description: "GYMFLEX encaisse en Cash ou Mobile Money en 10 secondes, même sans connexion. Conçu pour les salles de sport du Sénégal.",
  manifest: "/manifest.json",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js');
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
