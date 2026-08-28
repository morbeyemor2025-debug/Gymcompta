export default function ComingSoonScreen({
  titre,
  description,
  etape,
}: {
  titre: string;
  description: string;
  etape: string;
}) {
  return (
    <div className="rounded-card border-2 border-dashed border-line px-4 py-10 text-center">
      <p className="font-display text-lg font-bold mb-1">{titre}</p>
      <p className="text-sm text-ink/50 mb-4">{description}</p>
      <span className="inline-block text-xs font-mono px-3 py-1 rounded-full bg-ink/5 text-ink/50">
        Bientôt disponible — {etape}
      </span>
    </div>
  );
}
