"use client";

import { useEffect, useState } from "react";
import { queueTransaction, syncPendingTransactions, watchConnectivity } from "@/lib/offlineQueue";
import { searchClientsOfflineFirst, refreshClientsCache } from "@/lib/clientsCache";
import type { Client } from "@/lib/clients";
import { SALLE_ID } from "@/lib/config";

type ModePaiement = "cash" | "mobile" | "mixte";
type Operateur = "Wave" | "Orange Money" | "Free Money";

const PRESTATIONS = [
  { label: "Séance unique", montant: 2000 },
  { label: "Pass 10 Entrées", montant: 15000 },
  { label: "Bouteille d'eau", montant: 500 },
];

export default function CaisseScreen() {
  const [isOnline, setIsOnline] = useState(true);
  const [recherche, setRecherche] = useState("");
  const [client, setClient] = useState<Client | null>(null);
  const [prestation, setPrestation] = useState(PRESTATIONS[0]);
  const [prixLibre, setPrixLibre] = useState(false);
  const [prixLibreLabel, setPrixLibreLabel] = useState("");
  const [prixLibreMontant, setPrixLibreMontant] = useState("");
  const [mode, setMode] = useState<ModePaiement>("cash");
  const [montantRecu, setMontantRecu] = useState("");
  const [operateur, setOperateur] = useState<Operateur>("Wave");
  const [refMobile, setRefMobile] = useState("");
  const [montantCashMixte, setMontantCashMixte] = useState("");
  const [montantMobileMixte, setMontantMobileMixte] = useState("");
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [resultats, setResultats] = useState<Client[]>([]);
  const [recherchEnCours, setRechercheEnCours] = useState(false);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const goOnline = () => {
      setIsOnline(true);
      syncPendingTransactions();
      refreshClientsCache(SALLE_ID);
    };
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    watchConnectivity(() => syncPendingTransactions());
    syncPendingTransactions();
    refreshClientsCache(SALLE_ID);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  useEffect(() => {
    if (recherche.length === 0) {
      setResultats([]);
      return;
    }
    setRechercheEnCours(true);
    const timeout = setTimeout(async () => {
      const found = await searchClientsOfflineFirst(SALLE_ID, recherche);
      setResultats(found);
      setRechercheEnCours(false);
    }, 250);
    return () => clearTimeout(timeout);
  }, [recherche]);

  const prestationActive = prixLibre
    ? { label: prixLibreLabel.trim() || "Prix libre", montant: Number(prixLibreMontant || 0) }
    : prestation;

  const rendu = mode === "cash" ? Math.max(0, Number(montantRecu || 0) - prestationActive.montant) : 0;
  const peutValider = client !== null && prestationActive.montant > 0;

  async function valider() {
    if (!client || prestationActive.montant <= 0) return;

    const montant_cash = mode === "cash" ? prestationActive.montant : mode === "mixte" ? Number(montantCashMixte || 0) : 0;
    const montant_mobile = mode === "mobile" ? prestationActive.montant : mode === "mixte" ? Number(montantMobileMixte || 0) : 0;

    await queueTransaction({
      localId: crypto.randomUUID(),
      salle_id: SALLE_ID,
      client_id: client.id,
      gerant_id: null,
      prestation: prestationActive.label,
      montant_total: prestationActive.montant,
      montant_cash,
      montant_mobile,
      operateur_mobile: montant_mobile > 0 ? operateur : null,
      ref_transaction_mobile: montant_mobile > 0 ? refMobile : null,
      rendu_monnaie: rendu,
      created_at: new Date().toISOString(),
    });

    if (isOnline) syncPendingTransactions();

    setConfirmation(`Accès débloqué pour ${client.prenom} ${client.nom}`);
    setTimeout(() => setConfirmation(null), 2500);

    setClient(null);
    setRecherche("");
    setMontantRecu("");
    setRefMobile("");
    setMontantCashMixte("");
    setMontantMobileMixte("");
    setMode("cash");
    setPrixLibre(false);
    setPrixLibreLabel("");
    setPrixLibreMontant("");
  }

  return (
    <div>
      <div className="flex items-center justify-end mb-4">
        <span
          className={`text-xs font-mono px-2 py-1 rounded-full ${
            isOnline ? "bg-sahel/10 text-sahel" : "bg-baobab/10 text-baobab"
          }`}
        >
          {isOnline ? "● En ligne" : "● Hors-ligne — sync en attente"}
        </span>
      </div>

      {!client && (
        <section className="space-y-3">
          <label className="block text-sm font-medium text-ink/70">Client</label>
          <input
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Numéro de téléphone ou nom…"
            className="w-full rounded-card border border-line bg-white px-4 py-3 text-base outline-none focus:ring-2 focus:ring-baobab"
          />
          {recherchEnCours && <p className="text-xs text-ink/40 px-1">Recherche…</p>}
          {resultats.length > 0 && (
            <ul className="rounded-card border border-line bg-white divide-y divide-line overflow-hidden">
              {resultats.map((c) => (
                <li key={c.id}>
                  <button onClick={() => setClient(c)} className="w-full text-left px-4 py-3 hover:bg-paper">
                    <span className="font-medium">
                      {c.prenom} {c.nom}
                    </span>
                    <span className="block text-xs text-ink/50 font-mono">{c.telephone}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {recherche.length > 0 && !recherchEnCours && resultats.length === 0 && (
            <button className="w-full rounded-card border-2 border-dashed border-line px-4 py-3 text-sm text-ink/60">
              + Nouveau client "{recherche}"
              {/* TODO étape 2 : ouvrir le formulaire nouveau client (lib/clients.ts → createClient) */}
            </button>
          )}
        </section>
      )}

      {client && (
        <section className="space-y-6">
          <div className="flex items-center justify-between rounded-card bg-white border border-line px-4 py-3">
            <div>
              <p className="font-medium">
                {client.prenom} {client.nom}
              </p>
              <p className="text-xs text-ink/50 font-mono">{client.telephone}</p>
            </div>
            <button onClick={() => setClient(null)} className="text-xs text-ink/50 underline">
              changer
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink/70 mb-2">Prestation</label>
            <div className="grid grid-cols-2 gap-2">
              {PRESTATIONS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => {
                    setPrestation(p);
                    setPrixLibre(false);
                  }}
                  className={`rounded-card px-2 py-3 text-sm font-medium border ${
                    !prixLibre && prestation.label === p.label
                      ? "bg-ink text-paper border-ink"
                      : "bg-white border-line text-ink"
                  }`}
                >
                  {p.label}
                  <span className="block font-mono text-xs mt-1 opacity-70">{p.montant.toLocaleString()} F</span>
                </button>
              ))}
              <button
                onClick={() => setPrixLibre(true)}
                className={`rounded-card px-2 py-3 text-sm font-medium border ${
                  prixLibre ? "bg-baobab text-white border-baobab" : "bg-white border-line text-ink"
                }`}
              >
                ✏️ Prix libre
                <span className="block font-mono text-xs mt-1 opacity-70">tape ton prix</span>
              </button>
            </div>
            {prixLibre && (
              <div className="mt-3 bg-white border border-line rounded-card p-4 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-ink/70 mb-1.5">Description (optionnel)</label>
                  <input
                    value={prixLibreLabel}
                    onChange={(e) => setPrixLibreLabel(e.target.value)}
                    placeholder="ex : Eau, Serviette, Boisson…"
                    className="w-full rounded-card border border-line px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-baobab"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink/70 mb-1.5">Montant (FCFA)</label>
                  <input
                    inputMode="numeric"
                    value={prixLibreMontant}
                    onChange={(e) => setPrixLibreMontant(e.target.value.replace(/\D/g, ""))}
                    placeholder="0"
                    className="w-full rounded-card border border-line px-4 py-2.5 font-mono text-lg outline-none focus:ring-2 focus:ring-baobab"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-ink/70 mb-2">Mode de paiement</label>
            <div className="grid grid-cols-3 gap-2">
              {(["cash", "mobile", "mixte"] as ModePaiement[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`rounded-card px-2 py-3 text-sm font-medium capitalize border ${
                    mode === m ? "bg-baobab text-white border-baobab" : "bg-white border-line"
                  }`}
                >
                  {m === "cash" ? "Cash" : m === "mobile" ? "Mobile Money" : "Mixte"}
                </button>
              ))}
            </div>
          </div>

          {mode === "cash" && (
            <div className="rounded-card bg-white border border-line p-4 space-y-3">
              <label className="block text-sm font-medium text-ink/70">Montant reçu (FCFA)</label>
              <input
                inputMode="numeric"
                value={montantRecu}
                onChange={(e) => setMontantRecu(e.target.value.replace(/\D/g, ""))}
                placeholder="0"
                className="w-full text-2xl font-mono tabular-nums rounded-card border border-line px-4 py-3 outline-none focus:ring-2 focus:ring-baobab"
              />
              {Number(montantRecu) > 0 && (
                <div className="text-center bg-sahel/10 rounded-card py-4">
                  <p className="text-xs uppercase tracking-wide text-sahel/70">Rendu de monnaie</p>
                  <p className="font-mono font-bold text-5xl text-sahel tabular-nums">{rendu.toLocaleString()}</p>
                  <p className="text-xs text-sahel/70">FCFA</p>
                </div>
              )}
            </div>
          )}

          {mode === "mobile" && (
            <div className="rounded-card bg-white border border-line p-4 space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { name: "Wave", cls: "bg-wave" },
                    { name: "Orange Money", cls: "bg-orangemoney" },
                    { name: "Free Money", cls: "bg-freemoney" },
                  ] as { name: Operateur; cls: string }[]
                ).map((op) => (
                  <button
                    key={op.name}
                    onClick={() => setOperateur(op.name)}
                    className={`rounded-card px-2 py-3 text-xs font-semibold text-white ${op.cls} ${
                      operateur === op.name ? "ring-2 ring-offset-2 ring-ink" : "opacity-60"
                    }`}
                  >
                    {op.name}
                  </button>
                ))}
              </div>
              <input
                value={refMobile}
                onChange={(e) => setRefMobile(e.target.value)}
                placeholder="Code de transaction / Réf"
                className="w-full rounded-card border border-line px-4 py-3 font-mono text-sm outline-none focus:ring-2 focus:ring-baobab"
              />
            </div>
          )}

          {mode === "mixte" && (
            <div className="rounded-card bg-white border border-line p-4 space-y-3">
              <label className="block text-xs font-medium text-ink/70">Part Cash (FCFA)</label>
              <input
                inputMode="numeric"
                value={montantCashMixte}
                onChange={(e) => setMontantCashMixte(e.target.value.replace(/\D/g, ""))}
                className="w-full rounded-card border border-line px-4 py-2 font-mono outline-none focus:ring-2 focus:ring-baobab"
              />
              <label className="block text-xs font-medium text-ink/70">Part Mobile Money (FCFA)</label>
              <input
                inputMode="numeric"
                value={montantMobileMixte}
                onChange={(e) => setMontantMobileMixte(e.target.value.replace(/\D/g, ""))}
                className="w-full rounded-card border border-line px-4 py-2 font-mono outline-none focus:ring-2 focus:ring-baobab"
              />
              <p className="text-xs text-ink/40">Total prestation : {prestationActive.montant.toLocaleString()} FCFA</p>
            </div>
          )}

          <button
            onClick={valider}
            disabled={!peutValider}
            className="w-full rounded-card bg-ink text-paper font-display font-bold text-lg py-4 active:scale-[0.99] transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {peutValider ? "Valider l'accès" : "Entre un montant pour continuer"}
          </button>
        </section>
      )}

      {confirmation && (
        <div className="fixed bottom-20 left-4 right-4 max-w-md mx-auto bg-sahel text-white rounded-card px-4 py-3 text-center font-medium shadow-lg">
          ✓ {confirmation}
        </div>
      )}
    </div>
  );
}
