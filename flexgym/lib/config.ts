// L'id de la salle connectée — en dur pour la v0, remplacé par la session
// du gérant à l'étape "Auth gérant" (voir README, étape 7).
export const SALLE_ID = process.env.NEXT_PUBLIC_DEMO_SALLE_ID || "DEMO_SALLE_ID";

// Numéro WhatsApp de contact affiché sur la landing page (format international, sans "+").
export const WHATSAPP_NUMBER = "221775433490";

export function waLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
