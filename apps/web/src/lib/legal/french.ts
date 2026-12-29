import type { LegalDocument, LegalName } from "./documents";
import { IDENTITY, WEB_HOST, type Identity } from "./identity";

const LABELS: Record<keyof Identity, string> = {
  name: "nom", status: "statut", address: "adresse postale", email: "adresse email", phone: "téléphone", registration: "numéro SIREN et registre", vat: "TVA",
  publicationDirector: "directeur de la publication", mediator: "médiateur de la consommation", databaseHost: "hébergeur de la base de données et pays", emailHost: "service d'envoi des emails et pays",
};
const known = (key: keyof Identity) => IDENTITY[key] ?? `[[à compléter : ${LABELS[key]}]]`;

export const frenchDocuments: Record<LegalName, LegalDocument> = {
  notice: {
    title: "Mentions légales",
    description: "Informations sur l'éditeur et l'hébergement de Showmory.",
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
        "Les notes et les avis sont écrits par les membres. Pour signaler un contenu illicite, écris à l'adresse email de l'éditeur en indiquant la page, le contenu et la raison.",
        "La carte des concerts utilise la liste de villes de [GeoNames](https://www.geonames.org/), adaptée pour Showmory, sous licence [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/), et les contours des pays de Natural Earth, qui sont dans le domaine public.",
      ] },
      { title: "Autres documents", content: ["Consulte également les [conditions d'utilisation](/legal/terms) et la [politique de confidentialité](/legal/privacy)."] },
    ],
  },
  terms: {
    title: "Conditions d'utilisation",
    description: "Les règles d'utilisation du service gratuit Showmory.",
    sections: [
      { title: "1. Éditeur et contact", content: [
        `Showmory est édité par ${known("name")}, ${known("status")}, ${known("address")}, ${known("registration")}.`,
        `Pour toute question concernant le service ou pour signaler un problème, tu peux contacter l'éditeur à ${known("email")}.`,
      ] },
      { title: "2. Le service", content: [
        "Showmory est un service en ligne gratuit qui permet de tenir un carnet de concerts, de consulter ses statistiques et, si l'utilisateur le choisit, de partager son profil et certaines activités avec les autres membres.",
        "Le service est fourni sans garantie de disponibilité permanente. Il peut être interrompu temporairement pour maintenance, évolution ou incident technique. L'éditeur s'efforce de rétablir le service dans les meilleurs délais.",
      ] },
      { title: "3. Compte utilisateur", content: [
        "Tu dois fournir une adresse email valide et garder tes identifiants confidentiels. Tu es responsable de l'utilisation de ton compte et dois nous signaler toute utilisation non autorisée.",
        "Tu peux supprimer ton compte depuis les paramètres. La suppression entraîne l'effacement des données associées, sous réserve des délais techniques applicables aux sauvegardes et des obligations légales.",
      ] },
      { title: "4. Contenus et communauté", content: [
        "Tu restes responsable des informations, notes et avis que tu publies. Tu ne dois pas publier de contenu illicite, injurieux, menaçant, trompeur, publicitaire non sollicité ou révélant les données personnelles d'une autre personne sans autorisation.",
        "Les concerts restent privés par défaut. Si tu rends ton profil public, les informations que tu as choisi de partager peuvent être consultées par les autres membres et visiteurs.",
        "L'éditeur peut retirer un contenu manifestement illicite et prendre des mesures proportionnées en cas d'abus, en informant le membre concerné lorsque cela est possible.",
      ] },
      { title: "5. Propriété intellectuelle", content: [
        "Showmory, son nom, son identité visuelle, ses textes et ses éléments logiciels sont protégés par les règles applicables de propriété intellectuelle. Les noms d'artistes, de salles et autres marques appartiennent à leurs titulaires respectifs.",
      ] },
      { title: "6. Données personnelles", content: [
        "Les traitements de données personnelles sont décrits dans la [politique de confidentialité](/legal/privacy), qui précise notamment les données utilisées, leurs finalités, leur durée de conservation et les droits des utilisateurs.",
      ] },
      { title: "7. Droit applicable", content: [
        "Les présentes conditions sont soumises au droit français, sans priver les utilisateurs résidant à l'étranger des dispositions impératives plus protectrices qui leur seraient applicables.",
      ] },
    ],
  },
  privacy: {
    title: "Politique de confidentialité",
    description: "Les données utilisées par Showmory, leurs finalités et tes droits.",
    sections: [
      { title: "Responsable du traitement", content: [
        `${known("name")}, ${known("address")}. Pour toute question relative à tes données personnelles : ${known("email")}.`,
      ] },
      { title: "Données utilisées et finalités", content: [[
        "Compte : identifiant, adresse email, mot de passe sous forme hachée, langue, devise et thème. Ces données sont nécessaires à la création et à la gestion du compte.",
        "Concerts : dates, artistes, salles, villes, pays, prix, notes et avis saisis par l'utilisateur. Ces données permettent de fournir le carnet de concerts, les statistiques et les fonctions communautaires choisies.",
        "Profil et communauté : paramètres de visibilité, abonnements à d'autres membres et interactions nécessaires au fonctionnement du fil d'actualité et des profils publics.",
        "Données techniques : adresse IP et journaux techniques nécessaires à la sécurité, à la prévention des abus et au diagnostic des incidents.",
        "Emails de service : adresse email et informations strictement nécessaires à la confirmation du compte et à la réinitialisation du mot de passe.",
      ]] },
      { title: "Destinataires et hébergement", content: [
        "Les données sont accessibles uniquement à l'éditeur et aux prestataires techniques nécessaires au fonctionnement du service :",
        [
          `${WEB_HOST.name} : hébergement du site et du serveur, avec des serveurs situés en Belgique.`,
          `Hébergement de la base de données : ${known("databaseHost")}.`,
          `Envoi des emails de service : ${known("emailHost")}.`,
        ],
        "Les prestataires peuvent traiter certaines données depuis des pays situés hors de l'Union européenne. Le cas échéant, ces transferts doivent être encadrés par un mécanisme reconnu par le RGPD.",
        "Showmory ne vend pas les données personnelles et n'utilise pas de publicité ciblée.",
      ] },
      { title: "Durées de conservation", content: [[
        "Données du compte, concerts, avis, profil et relations : jusqu'à la suppression du compte, sous réserve des délais techniques des sauvegardes.",
        "Liens de confirmation d'adresse email : 24 heures. Liens de réinitialisation du mot de passe : 30 minutes.",
        "Journaux techniques : 30 jours.",
        "Sauvegardes de la base : 40 jours au plus. Les données supprimées peuvent y subsister jusqu'à leur expiration ; elles ne sont utilisées qu'en cas de restauration technique.",
      ]] },
      { title: "Cookies", content: [
        "Showmory utilise uniquement des cookies nécessaires au fonctionnement et à la sécurité du service : session de connexion, reconnaissance d'un navigateur pour protéger le compte, mémorisation de la langue et du thème.",
        "Aucun cookie publicitaire ou de suivi d'audience n'est utilisé.",
      ] },
      { title: "Tes droits", content: [
        "Conformément au RGPD, tu peux demander l'accès à tes données, leur rectification, leur effacement, la limitation du traitement, leur portabilité ou t'opposer à certains traitements lorsque les conditions légales sont réunies.",
        `Tu peux exercer tes droits en écrivant à ${known("email")}. Une réponse sera apportée dans un délai d'un mois, sous réserve des prolongations prévues par le RGPD.`,
        "Tu peux également introduire une réclamation auprès de la [CNIL](https://www.cnil.fr/fr/plaintes).",
      ] },
    ],
  },
};
