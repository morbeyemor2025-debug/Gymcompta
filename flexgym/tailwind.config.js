/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#151A2E",        // fond structurel / texte principal
        paper: "#F6F4EF",      // fond d'écran
        baobab: "#E2572B",     // accent primaire (action, montant)
        sahel: "#0E7C66",      // succès / validation
        teranga: "#F0A63E",    // accent chaleur / hospitalité (landing)
        inkdeep: "#0E1224",    // fond le plus sombre (landing)
        wave: "#3DBEF0",       // couleur reconnue Wave
        orangemoney: "#FF7A00",// couleur reconnue Orange Money
        freemoney: "#8C52FF",  // couleur reconnue Free Money
        whatsapp: "#25D366",   // partage WhatsApp
        line: "#DEDACD",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      borderRadius: {
        card: "20px",
      },
    },
  },
  plugins: [],
};
