import { supabase } from "./supabase";

export type Client = {
  id: string;
  salle_id: string;
  nom: string;
  prenom: string;
  telephone: string;
  qr_code_id: string;
  solde_credits: number;
  derniere_presence: string | null;
};

// Recherche par téléphone ou nom, limitée à la salle courante.
export async function searchClients(salleId: string, query: string): Promise<Client[]> {
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("salle_id", salleId)
    .or(`telephone.ilike.%${query}%,nom.ilike.%${query}%,prenom.ilike.%${query}%`)
    .limit(10);

  if (error) throw error;
  return data as Client[];
}

export async function createClient(salleId: string, input: { nom: string; prenom: string; telephone: string }): Promise<Client> {
  const { data, error } = await supabase
    .from("clients")
    .insert({
      salle_id: salleId,
      nom: input.nom,
      prenom: input.prenom,
      telephone: input.telephone,
      qr_code_id: crypto.randomUUID(),
    })
    .select()
    .single();

  if (error) throw error;
  return data as Client;
}
