/** Texts of the pages for visitors. Kept apart from `messages`, which browsers download: only the server reads these. */
export const publicMessages = {
  fr: {
    site: { title: "Gigs : tous tes concerts au même endroit", description: "Garde la liste de tous tes concerts, retrouve tes groupes les plus vus et regarde tes stats.", locale: "fr_FR" },
    privacy: "Ton historique est privé, sauf si tu choisis de le montrer.",
    home: {
      logIn: "Connexion", signUp: "Créer mon compte",
      title: "Tous tes concerts", titleEnd: "au même endroit",
      text: "Note les dates, les groupes, les lieux et les prix de tes concerts. Gigs en tire tes stats et tes classements.",
      start: "Commencer gratuitement",
      featuresTitle: "Ce que tu peux faire avec Gigs",
      features: [
        { title: "Ta liste", text: "Date, artistes, lieu, prix et note. Ajoute-les un par un, ou importe ton fichier Excel ou CSV." },
        { title: "Tes stats", text: "Concerts par année, artistes les plus vus, lieux, pays et dépenses." },
        { title: "Ton fil", text: "Suis tes amis, vois où ils vont et retrouve qui était au même concert que toi." },
      ],
      startTitle: "Commence par ton dernier concert",
      footer: "Ton carnet de concerts.",
    },
    login: {
      metadata: { title: "Connexion", description: "Connecte-toi à ton espace Gigs pour retrouver tes concerts." },
      title: "Content de te revoir", text: "Connecte-toi pour voir tes concerts.",
      other: { question: "Pas encore de compte ?", label: "Créer un compte" },
      notices: {
        registered: "Ton compte est créé. Clique sur le lien envoyé par email pour confirmer ton adresse.",
        reset: "Ton mot de passe est changé. Connecte-toi avec le nouveau.",
        deleted: "Ton compte et tous tes concerts ont été supprimés.",
      } as Record<string, string>,
      membersOnly: "Les profils sont réservés aux membres. Connecte-toi ou crée un compte pour continuer.",
    },
    register: {
      metadata: { title: "Créer un compte", description: "Crée ton espace Gigs et garde la liste de tes concerts." },
      title: "Crée ton compte Gigs", text: "C'est gratuit. Tu pourras ajouter ton premier concert juste après.",
      other: { question: "Déjà inscrit ?", label: "Se connecter" },
    },
  },
  en: {
    site: { title: "Gigs: all your gigs in one place", description: "Keep a list of all your gigs, see which bands you have seen the most and check your stats.", locale: "en_GB" },
    privacy: "Your history is private, unless you choose to show it.",
    home: {
      logIn: "Log in", signUp: "Sign up",
      title: "All your gigs", titleEnd: "in one place",
      text: "Write down the dates, bands, venues and prices of your gigs. Gigs turns them into stats and rankings.",
      start: "Start for free",
      featuresTitle: "What you can do with Gigs",
      features: [
        { title: "Your list", text: "Date, artists, venue, price and rating. Add them one by one, or import your Excel or CSV file." },
        { title: "Your stats", text: "Gigs per year, most-seen artists, venues, countries and spending." },
        { title: "Your feed", text: "Follow your friends, see where they are going and find who was at the same gig as you." },
      ],
      startTitle: "Start with your latest gig",
      footer: "Your gig diary.",
    },
    login: {
      metadata: { title: "Log in", description: "Log in to Gigs to see your gigs." },
      title: "Welcome back", text: "Log in to see your gigs.",
      other: { question: "No account yet?", label: "Create an account" },
      notices: {
        registered: "Your account is created. Click the link we emailed you to confirm your address.",
        reset: "Your password has been changed. Log in with the new one.",
        deleted: "Your account and all your gigs have been deleted.",
      } as Record<string, string>,
      membersOnly: "Profiles are for members only. Log in or create an account to continue.",
    },
    register: {
      metadata: { title: "Create an account", description: "Create your Gigs account and keep a list of your gigs." },
      title: "Create your Gigs account", text: "It's free. You can add your first gig right after.",
      other: { question: "Already have an account?", label: "Log in" },
    },
  },
} as const;
