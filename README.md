# Showmory, le site et l'app mobile

Showmory est un carnet de concerts en ligne : dates, artistes, salles, prix, notes et statistiques. Ce dépôt contient le site, l'app mobile et le code qu'ils partagent. L'API et la base sont dans l'autre dépôt, `backend-gigs-app`.

| Dossier | Contenu | État |
|---|---|---|
| `apps/web` | Le site : Next.js, React, Tailwind CSS, TypeScript | Développé activement |
| `apps/mobile` | L'app Expo / React Native | En pause, voir [App mobile](#app-mobile) |
| `packages/shared` | Types, appels à l'API et traductions utilisés par les deux | Le modifier peut casser l'app mobile |

| Tu veux | Va à |
|---|---|
| Relancer le site sur un ordinateur | [Reprendre le projet](#reprendre-le-projet) |
| Retrouver où est le code | [Organisation du site](#organisation-du-site) |
| Ajouter ou changer quelque chose | [Modifier le site](#modifier-le-site) |
| Mettre en ligne | [Mettre en ligne](#mettre-en-ligne) |
| Savoir ce qu'il reste à faire | [apps/web/A-FAIRE.md](apps/web/A-FAIRE.md) |

## Reprendre le projet

Il faut Node.js 26 ou plus récent, qui installe aussi npm. Après un changement de version de Node, relancer `npm ci`. Toutes les commandes partent de la racine de ce dépôt.

```bash
npm ci
npm run dev:web:local
```

Le site répond sur http://localhost:3000 et utilise un backend lancé sur `http://localhost:8080`. Pour le démarrer, suivre « Reprendre le projet » dans le README de `backend-gigs-app`.

> **Attention :** `npm run dev:web`, sans `:local`, utilise le backend de `GIGS_API_URL`. Sans cette variable, c'est celui de **production** : tout ce que tu ajoutes ou supprimes touche les vraies données.

Aucun fichier de configuration n'est nécessaire en local. Les deux variables utiles sont dans `apps/web/.env.example`, à copier en `apps/web/.env.local` pour les changer :

| Variable | Rôle | Par défaut |
|---|---|---|
| `GIGS_API_URL` | Adresse du backend. `dev:web:local` la remplace | Le backend de production |
| `NEXT_PUBLIC_SITE_URL` | Adresse publique du site, figée au moment du build | `http://localhost:3000` |

### Commandes

| Commande | Rôle |
|---|---|
| `npm run dev:web:local` | Site avec le backend local |
| `npm run dev:web` | Site avec le backend de `GIGS_API_URL`, la production par défaut |
| `npm run typecheck:web` | Vérifier les types |
| `npm run test:web` | Lancer les tests |
| `npm run test:web -- gig-editor` | Lancer les tests d'un seul fichier |
| `npm run build:web` | Construire la version de production |
| `npm run typecheck:mobile` | Vérifier que l'app mobile accepte un changement de `packages/shared` |

### Si ça ne marche pas

| Symptôme | Cause probable |
|---|---|
| « Le serveur est momentanément indisponible » | Le backend n'est pas lancé, ou `GIGS_API_URL` est fausse |
| Un appel répond 404 `Endpoint not found.` | La route manque dans la liste `ROUTES` (voir [Appeler une nouvelle route](#appeler-une-nouvelle-route-du-backend)) |
| Connexion impossible sur Safari avec l'image Docker en local | Le cookie de session demande HTTPS : utiliser Chrome ou Firefox |
| L'ancien domaine apparaît encore dans les pages | `NEXT_PUBLIC_SITE_URL` est figée au build : reconstruire le site |

## Organisation du site

Tout est dans `apps/web/src` :

| Chemin | Contenu |
|---|---|
| `app/page.tsx` et les dossiers en français | Pages publiques : accueil, guides, connexion, textes légaux |
| `app/(member)` | Pages des membres : `/dashboard/...` et les profils `/u/...` |
| `app/ui` | Composants réutilisables |
| `app/api` | Serveur du site : connexion, langue, thème et appels au backend |
| `lib` | Tout ce qui n'est pas un composant : appels, formats, textes, import, dessin des images |
| `proxy.ts` | Choisit la langue et ajoute la politique de sécurité à chaque page |

Une page de membre est en deux fichiers : `page.tsx`, rendu par le serveur, et `...-view.tsx`, qui charge les données et les affiche.

### Le trajet d'une demande

```
page (…-view.tsx) → lib/api.ts → /api/backend/… (serveur du site) → backend
```

Le navigateur ne reçoit jamais le jeton de connexion. Le serveur du site le garde dans un cookie `HttpOnly` et l'ajoute lui-même aux appels. Il refuse toute route absente de sa liste et toute modification venue d'un autre site.

### Composants à réutiliser

Avant d'en écrire un nouveau, regarder dans `app/ui` :

| Besoin | Composant |
|---|---|
| Bouton, ou lien qui y ressemble | `Button`, `ButtonLink` |
| Champ de formulaire | `Field`, `LabelledInput`, `Select`, `Checkbox` |
| Champ avec suggestions | `Combobox`, `SharedCombobox` (noms saisis par tous) |
| Fenêtre | `Dialog`, `ImageDialog` |
| Haut de page, partie, largeur, deux colonnes | `PageHeader`, `Section`, `Container`, `Columns` |
| Billet | `Ticket` dans une liste, `TicketCard` pour une page courte |
| Erreur, information, chargement d'une page | `Alert`, `Notice`, `LoadStatus` |
| Liste ou classement page par page | `PagedList`, `Ranking` |
| Page réservée aux abonnés | `PremiumPage` |

Et dans `lib` : `useLoaded` pour charger les données d'une page, `useAction` pour un bouton qui appelle le serveur, `errorMessage` pour traduire une erreur.

## Modifier le site

### Changer un texte

Chaque texte existe en français et en anglais, sous la même clé.

| Textes | Fichier |
|---|---|
| Espace des membres et formulaires | `lib/messages.ts` |
| Pages publiques | `lib/public-messages.ts` |
| Mentions légales, conditions, confidentialité | `lib/legal/french.ts` et `english.ts` |
| Éditeur, contact, hébergeurs | `lib/legal/identity.ts` |
| Nom du site | `lib/site.ts` |

`packages/shared/src/i18n/translations.ts` est partagé avec l'app mobile.

### Ajouter une page de membre

1. Créer son dossier dans `app/(member)/dashboard`, avec `page.tsx` et une vue, sur le modèle de `dashboard/stats`.
2. Partir de `PageHeader`, `Container` et `useLoaded`, ou de `PremiumPage` si elle est payante. Le backend doit aussi refuser les non-abonnés.
3. Ajouter ses textes, puis choisir la couleur du haut de page et l'onglet actif dans `dashboard-shell.tsx`.

### Ajouter une page publique

Les pages publiques sont dans `lib/public-paths.ts`, avec leur adresse dans chaque langue : le français à la racine, l'anglais sous `/en`. Le plan du site, les adresses officielles et les liens entre les langues en viennent.

1. Ajouter la page à cette liste.
2. Créer son dossier sous son adresse française. L'adresse anglaise mène au même fichier.
3. Écrire ses textes dans `public-messages.ts`.

Les adresses de `PRIVATE_PATHS` sont envoyées avec `X-Robots-Tag: noindex`. Ne pas les bloquer dans `robots.ts` : un moteur de recherche doit pouvoir ouvrir une page pour lire qu'il ne doit pas la montrer.

### Appeler une nouvelle route du backend

1. L'ajouter à `ROUTES`, dans `app/api/backend/[...path]/route.ts`, avec les méthodes autorisées.
2. Ajouter la fonction et ses types dans `lib/api.ts`.
3. Si elle renvoie un nouveau code d'erreur, lui donner un message dans `lib/error-message.ts`.

### Changer les couleurs

Les cinq thèmes sont dans `app/globals.css` et `lib/theme.ts`, sous le même nom. Les composants n'utilisent que les noms de couleurs définis là, jamais une couleur écrite en dur : ils marchent ainsi dans tous les thèmes. Un test vérifie que les textes restent lisibles. Un nouveau thème demande aussi un changement dans le backend.

### Refaire les images et les données fixes

- Images de l'app sur la page d'accueil : `src/assets/screens`, déclarées dans `lib/app-screens.ts`.
- Fond de la carte : `src/assets/world-map.json`, fabriqué par `apps/web/scripts/build-world-map.mjs`. La commande est en tête du fichier.

### Tests

Les tests (Vitest et Testing Library) sont à côté du fichier vérifié, en `*.test.ts` ou `*.test.tsx`. `stubBackend`, dans `apps/web/test/backend.ts`, remplace le serveur : un appel non prévu fait échouer le test.

Avant de pousser : `npm run typecheck`, `npm run test:web` et `npm run build:web`.

À chaque push sur `main`, GitHub vérifie les types du site et de l'app mobile, lance les tests, construit l'image du site et la démarre, puis cherche les failles connues. **Rien n'est mis en ligne automatiquement.**

## Mettre en ligne

Tout est dans le README de `backend-gigs-app`, pour les deux projets : variables, construction des images, déploiement, logs et retour en arrière. Le site tourne sur Google Cloud Run, dans le service `gigs-web`.

Trois points à retenir :

- Déployer le backend avant le site : le site utilise ses routes les plus récentes.
- `NEXT_PUBLIC_SITE_URL` est figée au build. Changer de domaine oblige à reconstruire l'image.
- L'image se construit depuis la racine de ce dépôt, avec `-f apps/web/Dockerfile`.

## App mobile

L'app ne s'assemble plus : elle demande Expo 57 avec des modules d'Expo 58. Il faut d'abord aligner ces versions, dans `apps/mobile/package.json`. Ses types restent vérifiés, pour qu'un changement de `packages/shared` ne l'abîme pas davantage.

Elle se lance avec `npm run dev:mobile`. L'adresse du backend est dans `apps/mobile/src/config/env.ts` : en développement, y mettre l'adresse de l'ordinateur sur le réseau local, car un téléphone ne peut pas joindre `localhost`. Son [README](apps/mobile/README.md) date du début du projet et n'est pas à jour.
