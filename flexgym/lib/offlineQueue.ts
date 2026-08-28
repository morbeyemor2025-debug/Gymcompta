import { get, set, del, keys } from "idb-keyval";
import { supabase } from "./supabase";

// Chaque transaction est écrite ici immédiatement (avant même d'essayer le réseau).
// Elle est marquée "pending", puis synchronisée dès que la connexion revient.
// C'est le cœur de l'offline-first : le gérant n'attend jamais le réseau pour continuer à encaisser.

export type PendingTransaction = {
  localId: string;
  salle_id: string;
  client_id: string;
  gerant_id: string | null;
  prestation: string;
  montant_total: number;
  montant_cash: number;
  montant_mobile: number;
  operateur_mobile: string | null;
  ref_transaction_mobile: string | null;
  rendu_monnaie: number;
  created_at: string;
};

export async function queueTransaction(tx: PendingTransaction) {
  await set(`tx:${tx.localId}`, tx);
}

export async function getPendingTransactions(): Promise<PendingTransaction[]> {
  const allKeys = await keys();
  const txKeys = allKeys.filter((k) => String(k).startsWith("tx:"));
  const txs = await Promise.all(txKeys.map((k) => get(k)));
  return txs.filter(Boolean) as PendingTransaction[];
}

export async function syncPendingTransactions() {
  const pending = await getPendingTransactions();
  for (const tx of pending) {
    const { localId, ...payload } = tx;
    const { error } = await supabase.from("transactions").insert({
      ...payload,
      statut_sync: "synced",
    });
    if (!error) {
      await del(`tx:${localId}`);
    }
    // en cas d'erreur, la transaction reste en file et sera retentée
    // au prochain appel (ex: événement "online" du navigateur).
  }
}

export function watchConnectivity(onSync: () => void) {
  if (typeof window === "undefined") return;
  window.addEventListener("online", onSync);
}
