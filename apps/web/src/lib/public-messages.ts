/** Texts of the pages for visitors. Kept apart from `messages`, which browsers download: only the server reads these. */
export const publicMessages = {
  fr: {
    site: { title: "Gigs : tous tes concerts au même endroit", description: "Garde la liste de tous tes concerts, retrouve tes groupes les plus vus et regarde tes stats.", locale: "fr_FR" },
    privacy: "Ton historique est privé, sauf si tu choisis de le montrer.",
    diary: "TON CARNET DE CONCERTS",
    home: {
      navFeatures: "Fonctionnalités", navStart: "Pour commencer", logIn: "Connexion", signUp: "Créer mon compte",
      eyebrow: "TON CARNET DE CONCERTS EN LIGNE", title: "Tous tes concerts", titleEnd: "au même endroit",
      text: "Note les dates, les groupes, les lieux et les prix de tes concerts. Gigs en tire tes stats et tes classements.",
      start: "Commencer gratuitement", discover: "Découvrir Gigs",
      sample: "APERÇU · DONNÉES FICTIVES", sampleTitle: "Ton année en live", sampleText: "Exemple d'une année de concerts.", gigs: "CONCERTS", bands: "GROUPES", countries: "PAYS",
      featuresTitle: "Ce que tu peux faire avec Gigs", featuresText: "Ajoute tes concerts, retrouve-les facilement et regarde tes stats.",
      features: [
        { icon: "🎟️", title: "Tous tes concerts dans une liste", text: "Date, groupes, lieu, ville, prix et note : tout est au même endroit." },
        { icon: "📊", title: "Tes stats", text: "Concerts par année, groupes les plus vus, lieux, pays et dépenses." },
        { icon: "🌍", title: "Tes anciens concerts aussi", text: "Ajoute-les un par un, ou importe ta liste depuis un fichier Excel ou CSV." },
      ],
      startEyebrow: "POUR COMMENCER", startTitle: "Commence par ton dernier concert", startText: "Ajoute-le, puis complète avec les autres quand tu veux.", startAction: "Créer mon espace Gigs",
      footer: "Ton carnet de concerts.",
    },
    login: {
      metadata: { title: "Connexion", description: "Connecte-toi à ton espace Gigs pour retrouver tes concerts." },
      pitch: {
        title: "Retrouve tous tes concerts",
        text: "Gigs est ton carnet de concerts personnel. Note les groupes que tu as vus, les lieux et les villes, puis regarde tes stats.",
        points: [
          { icon: "🎟️", text: "Tous tes concerts au même endroit" },
          { icon: "📊", text: "Tes stats par année, groupe et lieu" },
          { icon: "🌍", text: "Les pays où tu as vu des concerts" },
        ],
      },
      card: { eyebrow: "CONNEXION", title: "Content de te revoir", text: "Connecte-toi pour voir tes concerts." },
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
      pitch: {
        title: "Garde la liste de tous tes concerts",
        text: "Ajoute tes concerts, anciens ou récents. Gigs calcule tes groupes les plus vus, tes stats par année et ce que tu as dépensé.",
        points: [
          { icon: "🎫", text: "Ajoute date, artistes, lieu et prix" },
          { icon: "📈", text: "Suis tes chiffres et tes classements" },
          { icon: "⭐", text: "Note tes concerts sur 5 étoiles" },
        ],
      },
      card: { eyebrow: "INSCRIPTION", title: "Crée ton compte Gigs", text: "C'est gratuit. Tu pourras ajouter ton premier concert juste après." },
      other: { question: "Déjà inscrit ?", label: "Se connecter" },
    },
  },
  en: {
    site: { title: "Gigs: all your gigs in one place", description: "Keep a list of all your gigs, see which bands you have seen the most and check your stats.", locale: "en_GB" },
    privacy: "Your history is private, unless you choose to show it.",
    diary: "YOUR GIG DIARY",
    home: {
      navFeatures: "Features", navStart: "Getting started", logIn: "Log in", signUp: "Sign up",
      eyebrow: "YOUR ONLINE GIG DIARY", title: "All your gigs", titleEnd: "in one place",
      text: "Write down the dates, bands, venues and prices of your gigs. Gigs turns them into stats and rankings.",
      start: "Start for free", discover: "See what it does",
      sample: "PREVIEW · SAMPLE DATA", sampleTitle: "Your year in gigs", sampleText: "An example of a year of gigs.", gigs: "GIGS", bands: "BANDS", countries: "COUNTRIES",
      featuresTitle: "What you can do with Gigs", featuresText: "Add your gigs, find them easily and check your stats.",
      features: [
        { icon: "🎟️", title: "All your gigs in one list", text: "Date, bands, venue, city, price and rating: everything is in the same place." },
        { icon: "📊", title: "Your stats", text: "Gigs per year, most-seen bands, venues, countries and spending." },
        { icon: "🌍", title: "Your older gigs too", text: "Add them one by one, or import your list from an Excel or CSV file." },
      ],
      startEyebrow: "GETTING STARTED", startTitle: "Start with your latest gig", startText: "Add it, then fill in the others whenever you want.", startAction: "Create my account",
      footer: "Your gig diary.",
    },
    login: {
      metadata: { title: "Log in", description: "Log in to Gigs to see your gigs." },
      pitch: {
        title: "Find all your gigs",
        text: "Gigs is your personal gig diary. Write down the bands you have seen, the venues and the cities, then check your stats.",
        points: [
          { icon: "🎟️", text: "All your gigs in one place" },
          { icon: "📊", text: "Your stats by year, band and venue" },
          { icon: "🌍", text: "The countries where you have been to gigs" },
        ],
      },
      card: { eyebrow: "LOG IN", title: "Welcome back", text: "Log in to see your gigs." },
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
      pitch: {
        title: "Keep a list of all your gigs",
        text: "Add your gigs, old or recent. Gigs works out your most-seen bands, your stats per year and how much you have spent.",
        points: [
          { icon: "🎫", text: "Add the date, artists, venue and price" },
          { icon: "📈", text: "Follow your numbers and rankings" },
          { icon: "⭐", text: "Rate your gigs out of 5 stars" },
        ],
      },
      card: { eyebrow: "SIGN UP", title: "Create your Gigs account", text: "It's free. You can add your first gig right after." },
      other: { question: "Already have an account?", label: "Log in" },
    },
  },
} as const;
