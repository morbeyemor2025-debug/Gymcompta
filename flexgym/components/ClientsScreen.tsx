"use client";

import { useEffect, useState } from "react";
import { getCachedClients, refreshClientsCache } from "@/lib/clientsCache";
import type { Client } from "@/lib/clients";
import { SALLE_ID } from "@/lib/config";

function formatDerniere(dateStr: string | null) {
  if (!dateStr) return "Jamais venu";
  const jours = Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
  if (jours === 0) return "Aujourd'hui";
  if (jours === 1) return "Hier";
  return `Il y a ${jours} jours`;
}

export default function ClientsScreen() {
  const [clients, setClients] = useState<Client[]>([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    (async () => {
      // affiche immédiatement le cache local (instantané, marche hors-ligne)…
      setClients(await getCachedClients(SALLE_ID));
      setChargement(false);
      // …puis rafraîchit en tâche de fond si le réseau est là
      await refreshClientsCache(SALLE_ID);
      setClients(await getCachedClients(SALLE_ID));
    })();
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg font-bold">Clients</h2>
        <span className="text-xs text-ink/50 font-mono">{clients.length} au total</span>
      </div>

      {chargement && <p className="text-sm text-ink/40">Chargement…</p>}

      {!chargement && clients.length === 0 && (
        <div className="rounded-card border-2 border-dashed border-line px-4 py-8 text-center text-sm text-ink/50">
          Aucun client pour l'instant.
          <br />
          Les nouveaux clients créés depuis la Caisse apparaîtront ici.
        </div>
      )}

      <ul className="space-y-2">
        {clients.map((c) => (
          <li key={c.id} className="rounded-card bg-white border border-line px-4 py-3 flex items-center justify-between">
            <div>
              <p className="font-medium">
                {c.prenom} {c.nom}
              </p>
              <p className="text-xs text-ink/50 font-mono">{c.telephone}</p>
            </div>
            <p className="text-xs text-ink/40 text-right">{formatDerniere(c.derniere_presence)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
