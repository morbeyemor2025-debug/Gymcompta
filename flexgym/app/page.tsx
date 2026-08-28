"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { waLink } from "@/lib/config";

const PRESTATIONS_DISPLAY = [
  { titre: "Prix libre ou prédéfini", desc: "Toi seul décides ce qui se vend et à quel prix — pas un menu figé imposé par le logiciel.", border: "border-baobab" },
  { titre: "Marche sans connexion", desc: "Chaque encaissement est enregistré tout de suite et se synchronise dès que le réseau revient.", border: "border-sahel" },
  { titre: "Cash + Mobile Money", desc: "Wave, Orange Money, Free Money, espèces, ou un mélange — tout au même endroit.", border: "border-wave" },
  { titre: "Suivi des présences", desc: "Repère en un coup d'œil les clients qui ne reviennent plus, avant de les perdre pour de bon.", border: "border-teranga" },
  { titre: "Export CSV / VCF", desc: "Toute ta liste de clients exportée en un clic, avec le nom de ta salle en préfixe.", border: "border-freemoney" },
  { titre: "Partage WhatsApp direct", desc: "Envoie tes relances ou reçus directement dans ton groupe WhatsApp, en un tap.", border: "border-orangemoney" },
];

const FAQ = [
  { q: "Ça marche si je n'ai pas de connexion fiable ?", a: "Oui — c'est conçu pour ça dès le départ. Tout encaissement passe d'abord par le téléphone ou la tablette, puis se synchronise automatiquement dès que le réseau revient." },
  { q: "Je dois acheter du nouveau matériel ?", a: "Non. Ça fonctionne sur le téléphone ou la tablette que tu as déjà, via le navigateur." },
  { q: "Et si mon staff n'est pas à l'aise avec la technologie ?", a: "L'écran de caisse tient en trois étapes, un bouton à la fois. Si ton staff sait utiliser WhatsApp, il sait utiliser GYMFLEX." },
  { q: "Mes données sont-elles en sécurité ?", a: "Chaque salle est isolée des autres — tu ne vois jamais les données d'une autre salle, et personne ne voit les tiennes." },
];

const MSG_ESSAI = "Bonjour, je suis intéressé(e) par l'essai gratuit de GYMFLEX pour ma salle de sport.";
const MSG_PILOTE = "Bonjour, je veux rejoindre le programme pilote GYMFLEX pour ma salle de sport.";

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`reveal ${className}`}>{children}</div>;
}

export default function LandingPage() {
  const [prixLibre, setPrixLibre] = useState("");
  const [montantRecu, setMontantRecu] = useState("");
  const rendu = Math.max(0, Number(montantRecu || 0) - Number(prixLibre || 0));

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
      { threshold: 0.15 }
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-paper text-ink font-body">
      {/* NAV */}
      <header className="sticky top-0 z-40 bg-ink/95 backdrop-blur border-b border-line">
        <div className="max-w-6xl mx-auto px-5 py-3.5 flex items-center justify-between">
          <div className="font-display font-bold text-paper text-lg tracking-tight">
            GYM<span className="text-baobab">FLEX</span>
          </div>
          <a
            href={waLink(MSG_ESSAI)}
            target="_blank"
            className="hidden sm:inline-block bg-baobab text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:brightness-110 transition"
          >
            Essayer gratuitement
          </a>
        </div>
      </header>

      {/* HERO */}
      <section className="relative bg-ink text-paper overflow-hidden grain">
        <div className="max-w-6xl mx-auto px-5 pt-16 pb-20 md:pt-24 md:pb-28 relative">
          <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-wide text-teranga bg-teranga/10 border border-teranga/30 rounded-full px-3 py-1.5 mb-6">
            🇸🇳 Conçu pour les salles de sport du Sénégal
          </span>
          <h1 className="font-display font-bold text-4xl sm:text-5xl md:text-6xl leading-[1.05] max-w-3xl">
            Arrête de perdre de l'argent à cause d'un carnet et d'un tiroir-caisse.
          </h1>
          <p className="mt-6 text-lg md:text-xl text-paper/70 max-w-2xl leading-relaxed">
            GYMFLEX encaisse en Cash ou Mobile Money en 10 secondes, garde ta liste de clients à jour, et t'évite
            les écarts de caisse en fin de journée — <span className="text-paper font-medium">même sans connexion internet.</span>
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href={waLink(MSG_ESSAI)}
              target="_blank"
              className="bg-baobab text-white font-display font-bold text-base px-7 py-4 rounded-full hover:brightness-110 transition"
            >
              Essayer gratuitement — 0 FCFA pendant 30 jours
            </a>
            <a href="#demo" className="text-paper/70 text-sm font-medium hover:text-paper transition">
              Voir comment ça marche ↓
            </a>
          </div>
        </div>
      </section>

      {/* DEMO INTERACTIVE */}
      <section id="demo" className="bg-ink text-paper pb-20 md:pb-28 -mt-4">
        <div className="max-w-2xl mx-auto px-5">
          <Reveal className="bg-inkdeep border border-line rounded-card p-6 md:p-8 shadow-2xl block">
            <p className="font-display font-bold text-lg mb-1">Essaie toi-même 👇</p>
            <p className="text-sm text-paper/60 mb-6">
              Tape n'importe quel prix — une bouteille d'eau à 500, un pass à 15 000, ou n'importe quel montant que{" "}
              <span className="text-teranga">TOI</span> tu choisis. Pas besoin d'un menu figé.
            </p>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="block text-xs font-medium text-paper/50 mb-1.5">Prix libre (FCFA)</label>
                <input
                  inputMode="numeric"
                  value={prixLibre}
                  onChange={(e) => setPrixLibre(e.target.value.replace(/\D/g, ""))}
                  placeholder="ex : 500"
                  className="w-full bg-ink border border-line rounded-xl px-4 py-3 font-mono text-lg text-paper outline-none focus:border-baobab transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-paper/50 mb-1.5">Montant reçu (FCFA)</label>
                <input
                  inputMode="numeric"
                  value={montantRecu}
                  onChange={(e) => setMontantRecu(e.target.value.replace(/\D/g, ""))}
                  placeholder="ex : 1000"
                  className="w-full bg-ink border border-line rounded-xl px-4 py-3 font-mono text-lg text-paper outline-none focus:border-baobab transition"
                />
              </div>
            </div>
            <div className="text-center bg-sahel/10 border border-sahel/30 rounded-card py-6">
              <p className="text-xs uppercase tracking-wide text-sahel font-semibold">Rendu de monnaie</p>
              <p className="font-mono font-bold text-5xl md:text-6xl text-sahel tabular-nums mt-1">
                {rendu.toLocaleString("fr-FR")}
              </p>
              <p className="text-xs text-sahel/70 mt-1">FCFA</p>
            </div>
            <p className="text-xs text-paper/40 mt-4 text-center">
              C'est exactement l'écran que ton staff utilise, en vrai, à la caisse.
            </p>
          </Reveal>
        </div>
      </section>

      {/* AGITATION */}
      <section className="bg-paper py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-5">
          <Reveal className="block">
            <h2 className="font-display font-bold text-3xl md:text-4xl max-w-xl mb-12">Tu reconnais ça ?</h2>
          </Reveal>
          <div className="grid sm:grid-cols-2 gap-5">
            {[
              { icon: "📓", txt: "Le carnet de caisse qui se perd, se salit, ou que \"quelqu'un\" a oublié de remplir." },
              { icon: "📱", txt: "Le Mobile Money qu'on doit vérifier à la main, sans être sûr à 100% du montant réel." },
              { icon: "👤", txt: "Des clients qui arrêtent de venir sans que tu t'en rendes compte avant qu'il soit trop tard." },
              { icon: "🌙", txt: "La fin de journée où le cash dans le tiroir ne correspond jamais à ce qu'il devrait." },
            ].map((item) => (
              <Reveal key={item.txt} className="bg-white border border-ink/10 rounded-card p-6 block">
                <p className="text-2xl mb-3">{item.icon}</p>
                <p className="font-medium leading-snug">{item.txt}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* COMMENT ÇA MARCHE */}
      <section className="bg-ink text-paper py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-5">
          <Reveal className="block">
            <h2 className="font-display font-bold text-3xl md:text-4xl mb-12">Trois étapes. Dix secondes. Fini.</h2>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { n: "01", t: "Cherche le client", d: "Par nom, par téléphone, ou scan du QR code. Nouveau client ? Trois champs et c'est fait." },
              { n: "02", t: "Choisis le prix", d: "Une prestation prédéfinie — ou un prix libre pour n'importe quoi : une bouteille d'eau, une location, le produit du jour." },
              { n: "03", t: "Encaisse", d: "Cash, Wave, Orange Money, Free Money, ou un mix. Le rendu de monnaie s'affiche tout seul, en grand." },
            ].map((s) => (
              <Reveal key={s.n} className="block">
                <span className="font-mono text-teranga text-sm font-bold">{s.n}</span>
                <p className="font-display font-bold text-xl mt-2 mb-2">{s.t}</p>
                <p className="text-paper/60 leading-relaxed">{s.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* VALUE STACK */}
      <section className="bg-paper py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-5">
          <Reveal className="block">
            <h2 className="font-display font-bold text-3xl md:text-4xl mb-3">Voici tout ce que tu obtiens</h2>
            <p className="text-ink/60 mb-12 max-w-xl">
              Pas un logiciel de comptabilité compliqué. Un outil de caisse pensé pour une salle de sport au Sénégal.
            </p>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PRESTATIONS_DISPLAY.map((f) => (
              <Reveal key={f.titre} className={`border-l-4 ${f.border} pl-4 py-1 block`}>
                <p className="font-semibold">{f.titre}</p>
                <p className="text-sm text-ink/60 mt-1">{f.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PROGRAMME PILOTE */}
      <section className="bg-ink text-paper py-20 md:py-28 grain relative">
        <div className="max-w-3xl mx-auto px-5 text-center relative">
          <Reveal className="block">
            <p className="font-mono text-teranga text-sm font-semibold mb-4">PROGRAMME PILOTE</p>
            <h2 className="font-display font-bold text-3xl md:text-4xl mb-6">
              On construit ça avec les premières salles, pas pour elles.
            </h2>
            <p className="text-paper/70 text-lg leading-relaxed">
              GYMFLEX est actuellement testé avec de premières salles à Dakar. En rejoignant le programme pilote,
              ton retour compte directement sur ce qu'on améliore ensuite — et tu es accompagné personnellement à
              l'installation.
            </p>
          </Reveal>
        </div>
      </section>

      {/* OFFRE */}
      <section id="essai" className="bg-paper py-20 md:py-28">
        <div className="max-w-2xl mx-auto px-5">
          <Reveal className="bg-white border-2 border-ink rounded-card p-8 md:p-10 text-center block">
            <p className="font-mono text-sm text-ink/50 line-through mb-1">
              Un système de caisse classique : 50 000 – 150 000 FCFA à l'installation
            </p>
            <p className="font-display font-bold text-3xl md:text-4xl mb-2">0 FCFA pendant 30 jours</p>
            <p className="text-ink/60 mb-8">Ensuite, un abonnement simple, sans engagement. Tu arrêtes quand tu veux.</p>

            <div className="bg-sahel/10 border border-sahel/30 rounded-card p-5 mb-8 text-left flex gap-3">
              <span className="text-sahel text-xl leading-none">✓</span>
              <p className="text-sm text-ink/80">
                <span className="font-semibold text-sahel">Garantie simple :</span> si ça ne te fait pas gagner de
                temps dès la première semaine, tu arrêtes — gratuitement, sans justification à donner.
              </p>
            </div>

            <a
              href={waLink(MSG_PILOTE)}
              target="_blank"
              className="block bg-baobab text-white font-display font-bold text-lg py-4 rounded-full hover:brightness-110 transition"
            >
              Rejoindre le programme pilote
            </a>
            <p className="text-xs text-ink/40 mt-4">
              Places limitées — accompagnement personnel à l'installation. Pas de carte bancaire requise.
            </p>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-paper pb-20 md:pb-28">
        <div className="max-w-3xl mx-auto px-5">
          <Reveal className="block">
            <h2 className="font-display font-bold text-3xl mb-8">Questions fréquentes</h2>
          </Reveal>
          <div className="space-y-4">
            {FAQ.map((f) => (
              <Reveal key={f.q} className="bg-white border border-ink/10 rounded-card p-5 block">
                <p className="font-semibold mb-1">{f.q}</p>
                <p className="text-sm text-ink/60">{f.a}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSE */}
      <section className="bg-ink text-paper py-20 md:py-24 text-center grain relative">
        <div className="max-w-2xl mx-auto px-5 relative">
          <Reveal className="block">
            <h2 className="font-display font-bold text-3xl md:text-4xl mb-6">
              Ta salle mérite mieux qu'un carnet et un tiroir-caisse.
            </h2>
            <a
              href={waLink(MSG_PILOTE)}
              target="_blank"
              className="inline-block bg-baobab text-white font-display font-bold text-lg px-8 py-4 rounded-full hover:brightness-110 transition"
            >
              Rejoindre le programme pilote
            </a>
          </Reveal>
        </div>
      </section>

      <footer className="bg-inkdeep text-paper/40 py-8 text-center text-sm">
        <p>GYMFLEX — Dakar, Sénégal 🇸🇳</p>
        <p className="mt-1">
          <Link href="/app" className="underline hover:text-paper/70 transition">
            Accéder à l'application →
          </Link>
        </p>
      </footer>
    </div>
  );
}
