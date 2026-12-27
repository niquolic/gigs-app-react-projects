import type { Metadata } from "next";
import { returnPath } from "../../lib/return-path";
import AuthPage from "../ui/auth-page";

export const metadata: Metadata = { title: "Créer un compte", description: "Crée ton espace Gigs et commence à conserver l'historique de tes concerts.", robots: { index: false, follow: false } };

export default async function Register({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const next = returnPath((await searchParams).next);
  return (
    <AuthPage
      mode="register"
      pitch={{
        eyebrow: "TON HISTOIRE MUSICALE",
        title: "Ta vie de fan, concert après concert.",
        text: "Tu as vu ton premier concert il y a dix ans ou tu viens de découvrir la fosse ? Gigs te permet de construire ton historique musical, retrouver tes groupes les plus vus et suivre tes dépenses liées aux concerts.",
        points: [
          { icon: "🎫", text: "Ajoute date, artistes, lieu et prix" },
          { icon: "📈", text: "Suis tes chiffres et tes classements" },
          { icon: "🔒", text: "Ton historique est privé, sauf si tu choisis de le montrer aux membres" },
        ],
      }}
      card={{ eyebrow: "REJOINS LA COMMUNAUTÉ", title: "Crée ton compte Gigs.", text: "C'est gratuit. Il ne te reste qu'à commencer ta collection." }}
      next={next}
      other={{ question: "Déjà inscrit ?", label: "Se connecter", href: "/login" }}
    />
  );
}
