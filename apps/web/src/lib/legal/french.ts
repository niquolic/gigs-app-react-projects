import type { LegalDocument, LegalName } from "./documents";
import { IDENTITY, WEB_HOST, type Identity } from "./identity";

const LABELS: Record<keyof Identity, string> = {
  name: "nom", status: "statut", address: "adresse postale", email: "adresse email", phone: "téléphone", registration: "numéro SIREN et registre", vat: "TVA",
  publicationDirector: "directeur de la publication", mediator: "médiateur de la consommation", databaseHost: "hébergeur de la base de données et pays", emailHost: "service d'envoi des emails et pays",
};
const known = (key: keyof Identity) => IDENTITY[key] ?? `[[à compléter : ${LABELS[key]}]]`;

const WITHDRAW = "[Renoncer à mon abonnement (14 jours)](/dashboard/subscription/withdraw)";
const CANCEL = "[Résilier mon abonnement](/dashboard/subscription/cancel)";

export const frenchDocuments: Record<LegalName, LegalDocument> = {
  notice: {
    title: "Mentions légales",
    description: "Qui publie et qui héberge le site Showmory.",
    sections: [
      { title: "Éditeur du site", content: [[
        `Nom : ${known("name")}`, `Statut : ${known("status")}`, `Adresse : ${known("address")}`, `Email : ${known("email")}`, `Téléphone : ${known("phone")}`,
        `Immatriculation : ${known("registration")}`, known("vat"), `Directeur de la publication : ${known("publicationDirector")}`,
      ]] },
      { title: "Hébergement", content: [
        `Le site et son serveur sont hébergés par ${WEB_HOST.name}, ${WEB_HOST.address}, téléphone ${WEB_HOST.phone}. Les serveurs utilisés sont en Belgique.`,
        `La base de données est hébergée par ${known("databaseHost")}.`,
      ] },
      { title: "Contenus", content: [
        "Le nom Showmory, les textes et le graphisme du site ne peuvent pas être repris sans accord. Les noms des artistes et des salles appartiennent à leurs titulaires.",
        "Les notes et les avis sont écrits par les membres. Pour signaler un contenu illicite, écris à l'adresse email ci-dessus en indiquant la page, le contenu et la raison.",
        "La carte des concerts utilise la liste de villes de [GeoNames](https://www.geonames.org/), adaptée pour Showmory, sous licence [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/), et les contours des pays de Natural Earth, qui sont dans le domaine public.",
      ] },
      { title: "Autres documents", content: ["Lis aussi les [conditions d'utilisation et de vente](/legal/terms) et la [politique de confidentialité](/legal/privacy)."] },
    ],
  },
  terms: {
    title: "Conditions d'utilisation et de vente",
    description: "Les règles du site Showmory et de l'abonnement Showmory Premium.",
    sections: [
      { title: "1. Qui sommes-nous", content: [
        `Showmory est édité par ${known("name")}, ${known("status")}, ${known("address")}, ${known("registration")}. Contact : ${known("email")}, ${known("phone")}.`,
        "Ces conditions s'appliquent à tous les membres. Les articles 4 à 10 concernent l'abonnement payant.",
      ] },
      { title: "2. Le service gratuit", content: [
        "Showmory sert à garder la liste de ses concerts, à voir ses statistiques et à suivre d'autres membres. La création d'un compte est gratuite.",
        "Tu gardes ton mot de passe secret et tu es responsable de ce qui est fait avec ton compte. Tu peux supprimer ton compte à tout moment depuis « Mon compte ».",
      ] },
      { title: "3. Ce que tu publies", content: [
        "Tes concerts sont privés, sauf si tu choisis de montrer ton profil. Tes notes et tes avis visibles doivent rester respectueux et légaux : ni injures, ni menaces, ni données personnelles d'autrui, ni publicité.",
        "Un contenu illicite peut être retiré, et un compte qui en publie malgré un avertissement peut être fermé. Tu es informé de la raison et tu peux la contester par email.",
      ] },
      { title: "4. L'abonnement Showmory Premium", content: [
        "Showmory Premium est un service numérique en ligne. Il donne accès au récap de l'année, aux stats avancées, à la carte de tes concerts, aux thèmes de couleurs Agrumes, Rétro, et Bleu et corail, aux stories personnalisées, à l'affiche des concerts de l'année à imprimer, au badge « Soutien » et à l'export des concerts dans un classeur Excel, et il aide à financer le projet. Il fonctionne dans un navigateur récent, avec une connexion internet et un compte Showmory.",
        "Il est réservé aux personnes majeures, ou aux mineurs avec l'accord de leurs parents.",
      ] },
      { title: "5. Prix et paiement", content: [
        ["Formule mensuelle : 1,99 € par mois (ou 1,99 $ ou 1,99 £)", "Formule annuelle : 11,99 € par an (ou 11,99 $ ou 11,99 £)"],
        `Les prix sont donnés toutes taxes comprises. ${known("vat")}.`,
        "Le paiement se fait par carte sur la page sécurisée de Stripe. Avant de payer, tu vois la formule, le prix et la devise, et tu peux revenir en arrière. L'accès s'ouvre dès que le paiement est accepté, et une confirmation est envoyée par email.",
        "Si tu gardes le même abonnement, son prix ne change pas. Un nouveau prix ne concerne que les nouveaux abonnements.",
      ] },
      { title: "6. Durée et renouvellement", content: [
        "L'abonnement dure un mois ou un an selon la formule. Il se renouvelle ensuite tout seul pour la même durée, et le prix est prélevé sur ta carte, jusqu'à ce que tu le résilies.",
        "Si un paiement échoue, il est présenté à nouveau pendant quelques jours, puis l'abonnement s'arrête.",
        "Pour la formule annuelle, tu es prévenu par email entre trois mois et un mois avant le renouvellement. Sans ce rappel, tu peux mettre fin à l'abonnement à tout moment après le renouvellement, et tu es remboursé de la période restante.",
      ] },
      { title: "7. Résilier", content: [
        `Tu peux résilier à tout moment, sans frais et sans raison : ${CANCEL}. Tu peux aussi écrire à ${known("email")}.`,
        "Tu gardes ton accès jusqu'à la fin de la période payée, puis plus rien n'est prélevé. Par exemple, si tu résilies le 10 et que ton abonnement devait se renouveler le 20, tu en profites jusqu'au 20. La période en cours n'est pas remboursée.",
        "Supprimer ton compte arrête l'abonnement tout de suite, sans remboursement. Pour profiter de la période payée, résilie d'abord et supprime ton compte ensuite.",
      ] },
      { title: "8. Changer d'avis : le droit de rétractation", content: [
        "Tu as 14 jours après ta commande pour te rétracter, sans donner de raison. Si le délai se termine un samedi, un dimanche ou un jour férié, il va jusqu'au jour ouvrable suivant.",
        `Le plus simple est de le faire en ligne : ${WITHDRAW}. Tu reçois aussitôt un accusé de réception par email. Tu peux aussi envoyer le formulaire ci-dessous, ou toute déclaration claire, à ${known("email")} ou à ${known("address")}.`,
        "Tu demandes que l'accès commence tout de suite. Malgré cela, nous te remboursons la totalité de ce que tu as payé, sur le même moyen de paiement, au plus tard 14 jours après ta déclaration. L'accès s'arrête dès la rétractation.",
        "Formulaire de rétractation, à recopier si tu préfères écrire :",
        [`À l'attention de ${known("name")}, ${known("address")}, ${known("email")} :`, "Je vous notifie par la présente ma rétractation du contrat portant sur l'abonnement Showmory Premium.", "Commandé le :", "Nom du consommateur :", "Adresse du consommateur :", "Date, et signature si le formulaire est envoyé sur papier :"],
      ] },
      { title: "9. Garanties légales", content: [
        "Le consommateur a droit à la mise en œuvre de la garantie légale de conformité si un défaut de conformité apparaît pendant toute la durée de fourniture du service numérique. Pendant cette durée, il doit seulement établir l'existence du défaut, et non sa date d'apparition.",
        "Cette garantie comprend les mises à jour nécessaires au maintien de la conformité du service. Elle donne droit à la mise en conformité sans retard injustifié, sans frais et sans inconvénient majeur.",
        "Le consommateur peut obtenir une réduction du prix, ou mettre fin au contrat et être remboursé, si :",
        ["le professionnel refuse de mettre le service en conformité ;", "la mise en conformité est retardée de manière injustifiée ;", "elle impose des frais au consommateur ;", "elle lui cause un inconvénient majeur ;", "le défaut persiste malgré une tentative de mise en conformité."],
        "Il y a droit tout de suite si le défaut est très grave. Il ne peut pas mettre fin au contrat si le défaut est mineur, ce que le professionnel doit démontrer. Ces droits résultent des articles L. 224-25-1 à L. 224-25-31 du code de la consommation. Le professionnel qui y fait obstacle de mauvaise foi encourt une amende civile, jusqu'à 300 000 euros ou 10 % de son chiffre d'affaires annuel moyen (article L. 242-18-1).",
        "Le consommateur bénéficie aussi de la garantie légale des vices cachés (articles 1641 à 1649 du code civil), pendant deux ans à partir de la découverte du défaut.",
        `Pour faire jouer une garantie, écris à ${known("email")}.`,
      ] },
      { title: "10. Réclamation et médiation", content: [
        `En cas de problème, écris d'abord à ${known("email")}. Si la réponse ne te convient pas, tu peux saisir gratuitement le médiateur de la consommation : ${known("mediator")}.`,
      ] },
      { title: "11. Disponibilité et responsabilité", content: [
        "Le service peut être interrompu pour une mise à jour ou une panne. Nous le rétablissons dès que possible. Abonné ou non, tu peux demander une copie gratuite de tes données, comme l'explique la page Confidentialité.",
        "Rien dans ces conditions ne limite les droits que la loi donne aux consommateurs.",
      ] },
      { title: "12. Droit applicable et modifications", content: [
        "Ces conditions suivent le droit français. Si tu habites dans un autre pays, tu gardes la protection des règles obligatoires de ton pays. En cas de litige, tu peux saisir le tribunal de ton domicile.",
        "Si ces conditions changent, la nouvelle version est publiée ici avec sa date. Les membres abonnés sont prévenus par email avant tout changement important.",
      ] },
    ],
  },
  privacy: {
    title: "Politique de confidentialité",
    description: "Les données que Showmory garde sur toi, pourquoi, et comment les supprimer.",
    sections: [
      { title: "Responsable de tes données", content: [`${known("name")}, ${known("address")}, ${known("email")}. Écris à cette adresse pour toute question sur tes données.`] },
      { title: "Ce que nous gardons, et pourquoi", content: [
        [
          "Ton compte : identifiant, adresse email, mot de passe (sous une forme qui ne permet pas de le lire), langue, devise et thème. C'est nécessaire pour te fournir le service (contrat).",
          "Tes concerts : dates, artistes, lieux, prix, notes et avis. Ils servent à faire ta liste et tes statistiques (contrat).",
          "Ta carte de concerts, avec Showmory Premium : la ville de départ que tu choisis, si tu en choisis une, et les villes que tu précises. Elles servent à placer tes concerts et à estimer tes kilomètres (contrat). Personne d'autre ne les voit, et la carte n'envoie rien à un autre site. Tu peux retirer ta ville de départ depuis la carte, ou nous écrire pour la faire retirer si ton abonnement est terminé.",
          "Ton profil et les membres que tu suis : ils servent aux pages entre membres (contrat). Ton profil reste privé tant que tu ne choisis pas de le montrer. Si tu es abonné à Showmory Premium, un badge « Soutien » le dit sur ton profil visible ; tu peux le masquer dans ton compte. Tes prix et ton adresse email ne sont jamais montrés aux autres membres.",
          "Ton abonnement : formule, prix, devise, dates et état du paiement (contrat). Tes factures sont gardées par obligation légale. Le numéro de ta carte est saisi chez Stripe : nous ne le voyons jamais.",
          "Des journaux techniques du serveur, dont l'adresse IP : ils servent à la sécurité et à la correction des pannes (intérêt légitime).",
        ],
        "Une adresse email est demandée à l'inscription pour retrouver ton compte. Nous ne vendons aucune donnée, et le site n'a ni publicité ni mesure d'audience.",
      ] },
      { title: "Qui les reçoit", content: [
        "Seulement les prestataires dont le service a besoin :",
        [
          `${WEB_HOST.name} : hébergement du site, du serveur et des sauvegardes de la base, en Belgique.`,
          `Hébergement de la base de données : ${known("databaseHost")}.`,
          `Envoi des emails : ${known("emailHost")}.`,
          "Stripe Payments Europe, Limited (Irlande) : paiement, seulement si tu t'abonnes. Lis la [politique de confidentialité de Stripe](https://stripe.com/fr/privacy).",
        ],
        "Certains de ces prestataires appartiennent à des groupes américains et peuvent traiter des données hors de l'Union européenne. Ces transferts sont encadrés par les clauses types de la Commission européenne ou par une décision d'adéquation.",
      ] },
      { title: "Combien de temps", content: [[
        "Compte, concerts, notes, avis et villes de ta carte : jusqu'à ce que tu supprimes ton compte. Ils sont alors effacés tout de suite.",
        "Liens envoyés par email : 24 heures pour confirmer une adresse, 30 minutes pour changer un mot de passe.",
        "Factures et preuves de paiement ou de rétractation, chez Stripe : 10 ans, comme la loi le demande pour la comptabilité.",
        "Journaux techniques : 30 jours.",
        "Sauvegardes de la base : 40 jours au plus. Ce que tu supprimes y reste pendant ce temps. Elles ne servent qu'à réparer une panne, et un compte supprimé est effacé à nouveau si l'une d'elles est restaurée.",
      ]] },
      { title: "Cookies", content: [
        "Le site n'utilise que des cookies nécessaires à son fonctionnement. Ils ne demandent pas de consentement, et aucun ne sert à te suivre.",
        [
          "showmory_token : garde ta session ouverte, 30 jours.",
          "showmory_device : reconnaît un navigateur où tu t'es déjà connecté, pour protéger ton compte, un an.",
          "showmory_language et showmory_theme : gardent ta langue et ton thème, un an.",
        ],
        "La page de paiement de Stripe utilise ses propres cookies.",
      ] },
      { title: "Tes droits", content: [
        "Tu peux demander à voir tes données, à les corriger, à les effacer, à les récupérer, à limiter leur usage ou à t'y opposer. Dans « Mon compte », tu peux déjà les modifier et supprimer ton compte.",
        `Abonné ou non, tu peux obtenir gratuitement une copie de toutes tes données, dont tes concerts, dans un fichier facile à réutiliser. Demande-la à ${known("email")} : l'export Excel de l'abonnement est un raccourci, pas une condition.`,
        `Pour le reste, écris à ${known("email")}. Nous répondons dans un délai d'un mois. Tu peux aussi adresser une réclamation à la [CNIL](https://www.cnil.fr/fr/plaintes).`,
      ] },
    ],
  },
};
