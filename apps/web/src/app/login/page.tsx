import type { Metadata } from "next";
import { returnPath } from "../../lib/return-path";
import AuthPage from "../ui/auth-page";

export const metadata: Metadata = { title: "Connexion", description: "Connecte-toi à ton espace Gigs pour retrouver ton historique de concerts.", robots: { index: false, follow: false } };

const NOTICES: Record<string, string> = {
  registered: "Ton compte est créé. Clique sur le lien envoyé par email pour confirmer ton adresse.",
  reset: "Ton mot de passe est changé. Connecte-toi avec le nouveau.",
  deleted: "Ton compte et tous tes concerts ont été supprimés.",
};

const MEMBERS_ONLY = "Les profils sont réservés aux membres. Connecte-toi ou crée un compte pour continuer.";

export default async function Login({ searchParams }: { searchParams: Promise<{ notice?: string | string[]; next?: string | string[] }> }) {
  const { notice, next: requested } = await searchParams;
  const next = returnPath(requested);
  return (
    <AuthPage
      mode="login"
      pitch={{
        eyebrow: "TON CARNET DE CONCERTS",
        title: "Chaque concert mérite sa place dans ton histoire.",
        text: "Gigs est ton carnet de concerts personnel. Note les groupes que tu as vus, les lieux où tu as vibré et les villes qui t'ont accueilli. Retrouve ensuite ton parcours et tes statistiques en un clin d'œil.",
        points: [
          { icon: "🎟️", text: "Centralise tous tes concerts passés" },
          { icon: "📊", text: "Découvre tes statistiques musicales" },
          { icon: "🌍", text: "Garde une trace de tes lieux et pays" },
        ],
      }}
      card={{ eyebrow: "HEUREUX DE TE REVOIR", title: "Content de te revoir.", text: "Connecte-toi pour retrouver tous les concerts qui font ton histoire." }}
      notice={typeof notice === "string" && Object.hasOwn(NOTICES, notice) ? NOTICES[notice] : next && MEMBERS_ONLY}
      next={next}
      other={{ question: "Pas encore de compte ?", label: "Créer un compte", href: "/register" }}
    />
  );
}
