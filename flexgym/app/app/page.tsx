"use client";

import { useState } from "react";
import BottomNav, { type Onglet } from "@/components/BottomNav";
import CaisseScreen from "@/components/CaisseScreen";
import ClientsScreen from "@/components/ClientsScreen";
import ComingSoonScreen from "@/components/ComingSoonScreen";

export default function AppShell() {
  const [onglet, setOnglet] = useState<Onglet>("caisse");

  return (
    <main className="min-h-screen bg-paper font-body text-ink p-4 pb-20 max-w-md mx-auto">
      <header className="py-4">
        <h1 className="font-display text-xl font-bold tracking-tight">GYMFLEX</h1>
      </header>

      {onglet === "caisse" && <CaisseScreen />}
      {onglet === "clients" && <ClientsScreen />}
      {onglet === "cloture" && (
        <ComingSoonScreen
          titre="Clôture de caisse"
          description="Comparer le cash théorique au cash compté en fin de journée."
          etape="étape 6"
        />
      )}
      {onglet === "export" && (
        <ComingSoonScreen
          titre="Export CSV / VCF"
          description="Exporter la liste des clients avec le préfixe de ta salle, et partager sur WhatsApp."
          etape="étape 4"
        />
      )}
      {onglet === "reglages" && (
        <ComingSoonScreen
          titre="Réglages"
          description="Nom de la salle, préfixe d'export, gestion des gérants."
          etape="étape 7"
        />
      )}

      <BottomNav actif={onglet} onChange={setOnglet} />
    </main>
  );
}
