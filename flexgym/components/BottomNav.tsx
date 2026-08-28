export type Onglet = "caisse" | "clients" | "cloture" | "export" | "reglages";

const ONGLETS: { id: Onglet; label: string }[] = [
  { id: "caisse", label: "Caisse" },
  { id: "clients", label: "Clients" },
  { id: "cloture", label: "Clôture" },
  { id: "export", label: "Export" },
  { id: "reglages", label: "Réglages" },
];

export default function BottomNav({ actif, onChange }: { actif: Onglet; onChange: (o: Onglet) => void }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-line">
      <div className="max-w-md mx-auto grid grid-cols-5">
        {ONGLETS.map((o) => (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            className={`py-3 text-[11px] font-medium text-center transition ${
              actif === o.id ? "text-baobab" : "text-ink/40"
            }`}
          >
            <span
              className={`block w-1.5 h-1.5 rounded-full mx-auto mb-1 ${
                actif === o.id ? "bg-baobab" : "bg-transparent"
              }`}
            />
            {o.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
