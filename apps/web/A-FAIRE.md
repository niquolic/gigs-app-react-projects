# À faire côté site

État au 29 décembre 2026. Ce qui concerne le serveur (base, emails, déploiement, Stripe) est dans `backend-gigs-app/A-FAIRE.md`, noté **[back]** ici. L'ordre général des deux fichiers est au début de celui du back.

**Où on en est :** le site Showmory est sur `main`, avec les derniers ajouts (carte des concerts, thèmes, badge, stories, affiche, carrousel, étoiles, langue dans « Mon compte »). Rien de tout ça n'est encore en ligne.

## 1. Réserver le nom (aujourd'hui)

- [x] Chercher « Showmory » exact à l'INPI : aucun résultat en France, en Europe et à l'international, le 29 décembre.
- [ ] Chercher les noms proches dans la [base des marques de l'INPI](https://www.inpi.fr/base-marques), surtout en classes 9 (applications), 41 (divertissement) et 42 (services en ligne).
- [ ] Réserver `showmory.com`, `showmory.fr` et `showmory.app`. Les trois étaient libres le 28 décembre au soir.
- [ ] Activer la protection des données du propriétaire chez le vendeur, pour que ton adresse ne soit pas publique.
- [ ] Choisir le domaine principal. Je conseille `showmory.com`, car le site est en français et en anglais. Les autres doivent rediriger vers lui, avec une redirection permanente (301).
- [ ] Créer une adresse email sur ce domaine, par exemple `contact@`, et vérifier que tu reçois bien les messages.

## 2. Compléter les informations avant d'ouvrir

Tout se remplit dans `src/lib/legal/identity.ts`. La TVA est remplie. Les dix autres valeurs sont encore vides, et le site affiche « à compléter » dans les mentions légales, les conditions et la confidentialité. Après un changement, il faut reconstruire le site.

**Pour la bêta gratuite :**

- [ ] `email` : l'adresse de contact. Sans elle, un membre ne peut ni demander ses données, ni signaler un contenu.
- [ ] `databaseHost` : Neon, avec le pays du serveur (Francfort, Allemagne).
- [ ] `emailHost` : Brevo, avec son pays. C'est le service qui envoie les emails du site à ta place.
- [ ] `name` : qui gère les données. La page de confidentialité doit le dire, même si le site est gratuit.
- [ ] Décider quoi afficher pour le reste. Un éditeur non professionnel peut rester anonyme si son hébergeur connaît son identité. Les pages actuelles sont écrites pour un vendeur, donc il faudra une version adaptée à la bêta.
- [ ] Changer la date dans `src/lib/legal/documents.ts` à chaque modification des textes.

**À ajouter avant le premier vrai paiement :** `status`, `address`, `phone`, `registration`, `publicationDirector` et `mediator`. Voir la partie 6.

Ce fichier part sur GitHub et sur le site : n'y mets que ce qui peut être public, donc **pas ton adresse personnelle**.

## 3. Corriger ce qui reste sur les écrans

- [x] **Filtres coupés sur téléphone.** Libellés raccourcis : « Années », « Notes », « Artistes » et « Lieux ».
- [x] **Page d'erreur.** Vérifiée avec le nouveau design. Le bouton « Réessayer », qui ne rechargeait pas la page après une erreur du serveur, est réparé.
- [x] **Icône.** Validée. Elle est prête aussi pour Android et les anciens navigateurs.
- [x] **Tes concerts.** Les trois erreurs (SCH, Scorpions et Bryan Adams) sont corrigées, en local et en ligne.
- [ ] **Affiche.** Imprimer une fois le PDF du récap : il a été vérifié à l'écran, jamais sur papier.

## 4. Mettre en ligne

Il faut d'abord la sauvegarde et les emails **[back]**, parties 1 et 3.

- [ ] Relier le domaine au service `gigs-web`. Le plus simple est l'[association de domaine de Cloud Run](https://docs.cloud.google.com/run/docs/mapping-custom-domains). Google la garde en version d'essai et la déconseille pour un vrai service en production. Pour la bêta, ça me paraît acceptable, puisque tu passeras ensuite sur OVH.
- [ ] Attendre que `https://` réponde, puis construire le site avec cette adresse dans `WEB_URL`. Elle est figée au moment de la construction.
- [ ] Déployer dans l'ordre du fichier **[back]**, partie 4.

**À vérifier une fois en ligne :**

- [ ] Inscription, email de confirmation, mot de passe oublié.
- [ ] Ajout, modification et suppression d'un concert, puis import d'un fichier.
- [ ] Bouton « Partager » depuis ton téléphone. Il ne marche qu'en HTTPS, donc il n'a été que simulé jusqu'ici. L'essayer depuis l'accueil et depuis le récap.
- [ ] Carte des concerts : tes villes sont bien placées, et celles qui sont ambiguës te sont demandées. Il faut un abonnement, donc Stripe en mode test.
- [ ] Export, puis ouverture du fichier dans Google Sheets, jamais essayée. Il faut un abonnement, donc Stripe en mode test.
- [ ] Image et titre affichés quand tu envoies le lien du site dans une conversation.
- [ ] `/sitemap.xml` et `/robots.txt` : ils doivent contenir le vrai domaine, pas `localhost`.
- [ ] Les autres domaines redirigent bien vers le principal.

**Ensuite, le référencement :**

- [ ] Déclarer le site dans [Google Search Console](https://search.google.com/search-console), puis y envoyer `/sitemap.xml`.
- [ ] Faire de même dans [Bing Webmaster Tools](https://www.bing.com/webmasters).
- [ ] Obtenir des liens depuis des blogs, des forums et tes réseaux. Compte plusieurs semaines avant de juger le résultat.

## 5. Ouvrir la bêta gratuite

- [ ] Vérifier que la sauvegarde quotidienne tourne **[back]**, partie 6.
- [ ] Laisser l'abonnement fermé : sans clé Stripe sur le serveur, la page dit qu'il n'est pas encore ouvert.
- [ ] Faire essayer le parcours complet à deux ou trois proches, sur leur téléphone.
- [ ] Préparer si tu veux une liste d'artistes et de lieux, pour que les suggestions ne soient pas vides au début. Il faudra développer de quoi la charger.
- [ ] Inviter 20 à 50 fans de concerts, de styles différents, et leur dire où envoyer leurs retours.
- [ ] Après un mois, regarder combien reviennent. C'est le moment de décider si l'abonnement vaut la peine.

## 6. Avant le premier vrai paiement

Dès que tu encaisses, tu deviens un vendeur professionnel. Les points marqués **à valider** demandent l'avis d'un professionnel (juriste, comptable) : je ne peux pas te les garantir.

**Ton entreprise**

- [ ] Vérifier que ta micro-entreprise couvre la vente d'abonnements à un service en ligne. Sinon, ajouter l'activité sur le [guichet de l'INPI](https://procedures.inpi.fr). **À valider.**
- [ ] Trouver une adresse professionnelle, pour ne pas publier la tienne. La piste est une société de domiciliation agréée. Attention, elles [refusent souvent les entreprises individuelles](https://www.justice.fr/fiche/domicilier-votre-entreprise-individuelle-votre-activite) : demande avant de choisir. Fais aussi confirmer que cette adresse suffit dans les mentions légales. **À valider.**
- [ ] Demander à [masquer ton adresse](https://www.justice.fr/fiche/rendre-donnees-entreprise-non-diffusibles-entreprise-individuelle-micro-entreprise-publiquement) dans le registre public des entreprises, où elle est peut-être déjà visible.
- [ ] Ouvrir un compte bancaire réservé à cette activité. Il est [obligatoire pour une activité commerciale](https://entreprendre.service-public.gouv.fr/vosdroits/F35991?lang=fr), quel que soit le montant.
- [ ] Déclarer à l'Urssaf ce que les clients ont payé, avant les frais de Stripe.

**La TVA**

- [x] Ta micro-entreprise ne paie pas de TVA. Le site affiche donc « TVA non applicable, article 293 B du CGI », déjà rempli dans `identity.ts`.
- [ ] Surveiller le seuil. En 2026, cette dispense s'arrête au-delà de [37 500 € par an](https://www.service-public.gouv.fr/entreprendre/vosdroits/F21746) pour des services, en comptant tout ce que gagne ta micro-entreprise. Regarde s'il change en 2027.
- [ ] Demander ce qui s'applique aux clients d'autres pays, car le site vend aussi en dollars et en livres. Aucun calcul de taxe n'est branché. **À valider.**

**Les textes et le parcours**

- [ ] Choisir un médiateur de la consommation. C'est une personne ou un organisme extérieur, qui aide à régler gratuitement pour le client un désaccord que vous n'avez pas résolu à deux, par exemple un remboursement. Ce n'est pas quelqu'un de ton entreprise : [même seul, tu dois en avoir un](https://entreprendre.service-public.gouv.fr/vosdroits/F33338?lang=fr) dès que tu vends à des particuliers.
  1. En choisir un dans la [liste officielle](https://www.economie.gouv.fr/mediation-conso/mediateurs-references), qui accepte les services en ligne.
  2. Comparer les tarifs, puis signer l'adhésion.
  3. Mettre son nom, son adresse et son site dans `mediator`.

  Pas besoin pour la bêta gratuite. Une fois que tu vends, l'oubli peut coûter 3 000 € d'amende.
- [ ] Remplir le reste de `identity.ts`.
- [ ] Faire relire `src/lib/legal/french.ts` et `english.ts`. **À valider**, en particulier :
  - la liste des avantages de l'abonnement (article 4), complétée le 29 décembre ;
  - la confidentialité, qui parle maintenant de la carte, de la ville de départ et du badge ;
  - la confidentialité encore, qui annonce des sauvegardes gardées 40 jours au plus, chez Google en Belgique ;
  - les garanties légales (article 9), écrites de mémoire et à comparer au texte officiel ;
  - le lien « Renoncer à mon abonnement (14 jours) », affiché seulement à un abonné connecté encore dans le délai. Il est aussi dans les conditions de vente et l'email de confirmation ;
  - les libellés « Résilier mon abonnement » et « Renoncer à mon abonnement (14 jours) », qui remplacent les formules proposées par la loi.
- [ ] Reconstruire et redéployer le site, puis vérifier qu'il ne reste aucun « à compléter ».
- [ ] Passer Stripe en réel **[back]**, partie 8.

## 7. Finir les vérifications automatiques (dès maintenant)

Les fichiers sont dans `.github`, commités et poussés sur `main`.

- [ ] Ouvrir l'onglet **Actions** du dépôt sur GitHub : tout doit être vert.
- [x] Dependabot activé.
- [ ] Facultatif, après un premier passage vert : une règle qui interdit de modifier `main` si une vérification échoue.

Aucun secret n'est à ajouter, et rien n'est mis en ligne automatiquement.

## 8. Plus tard

- [ ] **Carrousel de l'accueil.** Ses images sont des captures fixes : les refaire quand le design de l'app change (`src/assets/screens`).
- [x] **Node 26** remplace Node 22 dans le code : `apps/web/Dockerfile`, vérifications automatiques et `package.json`. Il est maintenu jusqu'au 30 avril 2029. Le site en ligne changera au prochain déploiement.
- [x] **Node 26 sur ton Mac** : version 26.15.1.
- [ ] Relancer `npm install` à la racine de `gigs-app-react-native`, si ce n'est pas fait depuis le passage à Node 26.
- [ ] **App mobile**, avant de la reprendre : elle demande Expo 57 avec des modules d'Expo 58, et ne s'assemble plus. Ses dépendances avaient aussi des failles connues le 28 décembre. Dependabot en a mis plusieurs à jour depuis : relancer `npm audit` pour voir ce qui reste. Le site en ligne n'est pas touché.
