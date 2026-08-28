import { get, set } from "idb-keyval";
import { searchClients, type Client } from "./clients";

// Pour une seule salle, la liste des clients est petite (quelques centaines au plus) :
// on cache la liste ENTIÈRE plutôt que des résultats de recherche partiels,
// ce qui permet une recherche locale instantanée et fiable hors-ligne.

const cacheKey = (salleId: string) => `clients-cache:${salleId}`;

export async function getCachedClients(salleId: string): Promise<Client[]> {
  return (await get(cacheKey(salleId))) ?? [];
}

async function setCachedClients(salleId: string, clients: Client[]) {
  await set(cacheKey(salleId), clients);
}

// Rafraîchit le cache en arrière-plan (à appeler au chargement + après chaque sync réussie).
export async function refreshClientsCache(salleId: string): Promise<void> {
  try {
    const all = await searchClients(salleId, ""); // "" matche tout via ilike %%
    await setCachedClients(salleId, all);
  } catch {
    // pas de réseau : on garde le cache existant tel quel, ce n'est pas une erreur bloquante
  }
}

// Un seul client ajouté localement (ex: création offline) peut être fusionné au cache
// sans attendre le prochain refresh complet.
export async function upsertCachedClient(salleId: string, client: Client): Promise<void> {
  const current = await getCachedClients(salleId);
  const next = [client, ...current.filter((c) => c.id !== client.id)];
  await setCachedClients(salleId, next);
}

function normalize(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Recherche offline-first : tente Supabase, retombe sur le cache local si ça échoue.
export async function searchClientsOfflineFirst(salleId: string, query: string): Promise<Client[]> {
  if (navigator.onLine) {
    try {
      const results = await searchClients(salleId, query);
      refreshClientsCache(salleId); // rafraîchit le cache en tâche de fond, sans bloquer
      return results;
    } catch {
      // le réseau a répondu "online" mais la requête a échoué (timeout, etc.) : bascule sur le cache
    }
  }
  const cached = await getCachedClients(salleId);
  const q = normalize(query);
  return cached.filter(
    (c) => c.telephone.includes(query) || normalize(c.nom).includes(q) || normalize(c.prenom).includes(q)
  );
}
