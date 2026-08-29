/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Le service worker (public/sw.js) est enregistré manuellement dans app/layout.tsx
  // pour garder le contrôle total sur la stratégie de cache offline-first,
  // plutôt que de dépendre d'un plugin qui ajoute de la complexité pour la v0.
};

module.exports = nextConfig;
