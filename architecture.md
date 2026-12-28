# WCB — Architecture technique
## Stack, organisation du code et stratégie de déploiement

**Version :** 1.0  
**Statut :** Architecture cible du MVP  
**Objectif financier :** 0 $/mois avec les offres gratuites disponibles  
**Document associé :** `concept.md`

---

## 1. Objectif de cette architecture

Ce document définit les choix techniques de la première version de **WCB (Word Chain Battle)** : framework, langage, interface, moteur multijoueur, validation des mots, hébergement, organisation du projet et stratégie d'évolution.

La priorité est de construire un jeu web :
- simple à développer et à maintenir ;
- fluide sur ordinateur et mobile ;
- multijoueur en temps réel ;
- sécurisé côté serveur ;
- déployable sans payer ;
- évolutif sans devoir réécrire le moteur du jeu.

### Décision centrale

**WCB sera une application Next.js full-stack, exécutée comme un serveur Node.js persistant sur Render.**

Le serveur Next.js hébergera à la fois :
- l'interface web ;
- les Route Handlers/API nécessaires ;
- le serveur Socket.IO ;
- le moteur et l'état des parties en cours.

Il n'y aura **pas de backend Express séparé**.

---

## 2. Stack technique retenue

| Domaine | Technologie | Rôle |
|---|---|---|
| Framework | Next.js | Application web full-stack |
| UI | React | Composants et interfaces |
| Langage | TypeScript | Typage du client et du serveur |
| Styles | Tailwind CSS | Mise en forme responsive |
| Composants | Composants React maison | UI cohérente et maîtrisée |
| Temps réel | Socket.IO | Échanges instantanés entre joueurs |
| Runtime serveur | Node.js | Exécution de Next.js et Socket.IO |
| Validation | Zod | Validation des données entrantes |
| Identifiants | `crypto.randomUUID()` / identifiants aléatoires sécurisés | Identifiants de session et de salle |
| État MVP | Mémoire du processus Node.js | Salles et parties actives |
| Hébergement | Render Web Service | Exécution de l'application |
| Dictionnaire | Lexique anglais local, versionné | Validation rapide et indépendante d'une API externe |
| Base de données future | Neon PostgreSQL | Statistiques et données persistantes, si nécessaires |
| Cache futur | Upstash Redis | État partagé entre plusieurs instances, si nécessaire |

Les dépendances doivent être installées dans des versions stables et compatibles au moment de l'initialisation du projet. Les versions exactes seront figées dans le lockfile du gestionnaire de paquets.

### 2.1 Gestionnaire de paquets

Utiliser **pnpm** pour :
- installer les dépendances ;
- exécuter les scripts ;
- maintenir un lockfile reproductible ;
- éviter les installations incohérentes entre développement et déploiement.

Le fichier `pnpm-lock.yaml` doit être versionné dans Git.

---

## 3. Architecture d'exécution

### 3.1 Vue d'ensemble

```text
Navigateur du joueur
        |
        | HTTPS / WSS
        v
Render — un seul Web Service Node.js
        |
        +---- Next.js
        |       +---- Pages et composants React
        |       +---- Route Handlers
        |       +---- Fichiers statiques
        |
        +---- Socket.IO
        |       +---- Connexions des joueurs
        |       +---- Événements de salle
        |       +---- Synchronisation du jeu
        |
        +---- Moteur WCB
        |       +---- Matchmaking
        |       +---- Gestion des tours
        |       +---- Chronomètres
        |       +---- Dictionnaire
        |       +---- Bonus et malus
        |       +---- LK et classement
        |
        +---- État temporaire en mémoire
                +---- Salles
                +---- Joueurs
                +---- Historique des mots
                +---- Réserves de temps
                +---- Effets actifs
```

### 3.2 Pourquoi un seul serveur ?

Pour le MVP, un seul processus Node.js simplifie fortement le projet :
- pas de backend supplémentaire ;
- pas de communication inter-services ;
- pas de Redis obligatoire ;
- pas de synchronisation entre plusieurs serveurs ;
- coûts et configuration réduits.

Le serveur doit être exécuté comme un **Web Service Render**, et non comme un site statique ou une fonction serverless.

### 3.3 Next.js et Socket.IO

Socket.IO sera attaché au serveur HTTP Node.js qui sert Next.js. L'application utilisera un point d'entrée serveur personnalisé.

Ce choix permet de conserver Next.js pour l'ensemble du produit sans introduire Express.

Le point d'entrée devra :
1. créer le serveur HTTP ;
2. initialiser Next.js ;
3. attendre que Next.js soit prêt ;
4. attacher Socket.IO au serveur HTTP ;
5. écouter sur le port fourni par Render (`process.env.PORT`) ;
6. gérer proprement l'arrêt du processus.

**Important :** l'intégration Socket.IO avec un serveur personnalisé doit être testée avec la version de Next.js retenue. Le déploiement devra exécuter le serveur Node.js personnalisé, et non le démarrage standard qui ne connaît pas Socket.IO.

---

## 4. Hébergement et objectif 0 $

### 4.1 Render — hébergement du MVP

**Service :** Render Web Service, offre gratuite si elle est toujours disponible et adaptée au projet au moment du déploiement.

Render héberge le processus Node.js qui exécute Next.js et Socket.IO.

Configuration de principe :
- dépôt GitHub connecté à Render ;
- environnement Node ;
- commande d'installation avec pnpm ;
- commande de build Next.js ;
- commande de démarrage du serveur personnalisé ;
- port fourni par Render ;
- variables d'environnement configurées dans le tableau de bord Render.

Le serveur doit écouter sur `0.0.0.0` et utiliser le port injecté par Render.

### 4.2 Limites du gratuit Render

L'offre gratuite peut notamment :
- mettre le service en veille après une période sans trafic ;
- provoquer un délai de réveil lors de la première visite ;
- limiter le CPU, la mémoire et les heures mensuelles ;
- redémarrer ou remplacer le processus ;
- ne pas offrir de garantie de disponibilité.

Conséquences pour WCB :
- la première visite après une période d'inactivité peut être lente ;
- une partie en cours peut être perdue si le serveur redémarre ;
- le MVP doit accepter cette limite et informer clairement les joueurs en cas d'interruption ;
- ne jamais présenter l'offre gratuite comme une infrastructure de production à disponibilité garantie.

Les quotas et conditions exacts doivent être vérifiés sur la page officielle de Render avant chaque mise en production : https://render.com/pricing

### 4.3 Une seule instance

Le MVP doit fonctionner avec **une seule instance active**.

Ne pas activer plusieurs instances ou le scaling horizontal tant que l'état des parties est stocké uniquement en mémoire. Deux processus auraient des états différents et ne partageraient pas automatiquement leurs salles Socket.IO.

### 4.4 Services volontairement absents au lancement

| Service | Décision MVP | Raison |
|---|---|---|
| Neon PostgreSQL | Non requis | Pas de compte ni de données persistantes nécessaires au cœur du jeu |
| Upstash Redis | Non requis | Une seule instance et état en mémoire |
| Railway | Non utilisé | Render héberge déjà l'application et Socket.IO |
| Firebase | Non utilisé | Pas nécessaire au modèle de jeu |
| MongoDB | Non utilisé | Pas de besoin documentaire spécifique |
| Service d'authentification | Non utilisé | Accès par pseudonyme et session temporaire |

**Objectif de coût : 0 $/mois**, sous réserve des quotas gratuits, des conditions des fournisseurs et de l'absence d'options payantes activées.

Aucun service ne doit être configuré avec une facturation automatique sans décision explicite.

---

## 5. État des parties et cycle de vie

### 5.1 Stockage en mémoire

Pendant le MVP, l'état des salles sera conservé dans la mémoire du processus Node.js.

Il comprend notamment :
- l'identifiant de la salle ;
- son état (`WAITING`, `STARTING`, `PLAYING`, `FINISHED`) ;
- les joueurs et leur statut ;
- l'ordre de jeu et le sens de rotation ;
- le joueur actif ;
- le mot précédent et la lettre attendue ;
- l'ensemble des mots déjà utilisés ;
- les réserves de temps ;
- les bonus et malus ;
- les points LK ;
- les horodatages nécessaires au chronométrage.

Le serveur est la seule autorité qui modifie cet état.

### 5.2 Pas de sauvegarde automatique en base

Les parties ne sont pas enregistrées durablement dans le MVP.

Un redémarrage du serveur entraîne la perte des parties actives. Les clients doivent alors recevoir une erreur de connexion et revenir à l'accueil ou rejoindre une nouvelle partie.

Ce compromis est acceptable pour valider le gameplay, mais il devra être réévalué si WCB vise des parties longues ou une disponibilité élevée.

### 5.3 Nettoyage des salles

Prévoir un nettoyage serveur :
- supprimer les salles d'attente abandonnées après un délai raisonnable ;
- supprimer les salles terminées après l'affichage des résultats ;
- supprimer les joueurs dont la période de reconnexion est expirée ;
- libérer les références aux sockets et aux temporisateurs ;
- éviter toute croissance infinie de la mémoire.

Les délais doivent être centralisés dans une configuration, pas dispersés dans le code.

---

## 6. Temps réel avec Socket.IO

### 6.1 Rôle de Socket.IO

Socket.IO assure :
- la connexion et la déconnexion des joueurs ;
- l'entrée dans une salle ;
- la diffusion de l'état de la partie ;
- la réception des mots ;
- la notification des tours ;
- les annonces de bonus et de malus ;
- les éliminations ;
- les résultats.

Le transport WebSocket est privilégié lorsqu'il est disponible. Socket.IO peut utiliser ses mécanismes de repli selon la configuration du client et du serveur.

### 6.2 Événements indicatifs

**Client vers serveur**
- `queue:join`
- `room:leave`
- `game:submit-word`
- `game:request-state`
- `player:reconnect`

**Serveur vers client**
- `queue:matched`
- `room:updated`
- `game:starting`
- `game:turn-started`
- `game:word-accepted`
- `game:word-rejected`
- `game:effect-triggered`
- `player:eliminated`
- `game:finished`
- `server:error`

Les noms sont une convention de départ. Ils pourront être affinés pendant l'implémentation, mais devront rester centralisés dans un module partagé.

### 6.3 Validation des événements

Chaque événement entrant doit être validé :
- identité de session ;
- appartenance à la salle ;
- état courant de la partie ;
- autorisation du joueur à agir ;
- format et taille du contenu ;
- fréquence des messages.

Les données envoyées par le navigateur ne sont jamais considérées comme fiables.

### 6.4 Accusés de réception

Les actions importantes, notamment `game:submit-word`, doivent utiliser un accusé de réception Socket.IO ou une réponse serveur corrélée à l'action.

Le client doit distinguer :
- une proposition envoyée ;
- une proposition reçue par le serveur ;
- une proposition validée ;
- une proposition refusée.

Une animation de validation ne doit pas annoncer un succès avant la réponse officielle du serveur.

---

## 7. Moteur de jeu

Le moteur de jeu doit être indépendant des composants React et de la présentation.

Il reçoit des actions, vérifie les règles et produit un nouvel état ainsi que les événements à diffuser.

### 7.1 Responsabilités

Le moteur est responsable de :
- créer et démarrer une partie ;
- déterminer l'ordre des joueurs ;
- calculer la lettre attendue ;
- normaliser et valider les mots ;
- empêcher la réutilisation des mots ;
- mesurer le temps consommé ;
- calculer les réserves ;
- appliquer les bonus et malus ;
- attribuer les LK ;
- éliminer les joueurs ;
- terminer la manche et établir le classement.

### 7.2 Chronométrage serveur

Le chronomètre affiché par le navigateur n'est qu'une représentation.

Le serveur doit :
- enregistrer l'heure de début effective de chaque tour ;
- calculer le temps écoulé à partir d'une horloge monotone ;
- prendre en compte le Gel du chrono ;
- vérifier le délai au moment de la réception d'une proposition ;
- traiter l'expiration même si aucun message n'arrive.

Ne pas faire confiance à un compte à rebours envoyé par le navigateur.

Pour les délais, utiliser une horloge monotone telle que `performance.now()` côté Node.js. Les horodatages muraux peuvent être conservés pour les journaux, mais pas utilisés seuls pour mesurer une durée.

### 7.3 Temporisateurs

Les temporisateurs doivent être créés et nettoyés par le moteur de jeu. Chaque temporisateur doit être associé à un identifiant de tour ou à une version de tour pour éviter qu'un ancien callback élimine un joueur après le démarrage d'un nouveau tour.

Le serveur doit revérifier l'état et l'échéance avant de résoudre une expiration.

### 7.4 Résolution déterministe

La résolution d'un mot doit suivre un ordre unique et documenté. Les effets ne doivent pas être calculés dans les composants d'interface.

Les fonctions du moteur doivent être testables sans navigateur ni connexion Socket.IO.

---

## 8. Dictionnaire anglais

### 8.1 Validation locale

Le dictionnaire doit être disponible côté serveur, dans un fichier ou un paquet local versionné.

Ne pas appeler une API publique de dictionnaire à chaque tour :
- la latence serait variable ;
- une panne externe pourrait bloquer une partie ;
- le résultat pourrait différer entre deux validations ;
- une limite de requêtes pourrait perturber le jeu.

### 8.2 Politique lexicale

Le lexique retenu doit respecter la politique du document `concept.md` :
- anglais uniquement ;
- lettres ASCII A à Z ;
- mots communs et formes lexicales présentes dans la source retenue ;
- exclusion des noms propres, marques, sigles et abréviations selon la politique définie ;
- normalisation en majuscules ;
- unicité insensible à la casse.

La source, la licence, la version et les règles d'inclusion du dictionnaire doivent être documentées avant le lancement public.

### 8.3 Performance

Charger le dictionnaire une fois au démarrage du processus et utiliser une structure de recherche rapide, par exemple un `Set<string>`.

Ne pas lire et parser le fichier complet à chaque proposition.

---

## 9. Frontend et expérience utilisateur

### 9.1 Next.js

Next.js gère :
- la page d'accueil ;
- la saisie du pseudonyme ;
- l'attente et le matchmaking ;
- l'interface de jeu ;
- l'écran de résultats ;
- les pages de règles et d'informations.

Le rendu serveur peut être utilisé pour les pages statiques ou informatives. L'interface de jeu sera interactive côté client.

### 9.2 React et TypeScript

Les composants doivent rester petits et spécialisés.

Séparer :
- les composants visuels ;
- les hooks de connexion temps réel ;
- les types partagés ;
- les fonctions de formatage ;
- les données d'interface ;
- les règles officielles du moteur serveur.

Le client ne doit pas contenir une seconde implémentation indépendante des règles. Il peut afficher des aperçus, mais le serveur décide.

### 9.3 Tailwind CSS

Tailwind CSS sera utilisé pour construire un système de styles cohérent.

Les couleurs, espacements, rayons, tailles typographiques et états doivent être centralisés dans les tokens du design. Éviter les valeurs arbitraires répétées dans tous les composants.

Le design sera défini dans un document séparé avant l'implémentation visuelle.

### 9.4 Accessibilité et responsive

L'interface doit :
- fonctionner sur écran étroit et large ;
- garder la zone de saisie accessible sur mobile ;
- être utilisable au clavier ;
- proposer des libellés accessibles ;
- ne pas communiquer une information uniquement par la couleur ;
- respecter `prefers-reduced-motion` ;
- conserver des contrastes lisibles.

---

## 10. Organisation du projet

Organisation indicative à adapter au point d'entrée personnalisé choisi :

```text
wcb/
├── public/
│   ├── fonts/
│   ├── sounds/
│   └── images/
│
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── play/
│   │   │   └── page.tsx
│   │   ├── rules/
│   │   │   └── page.tsx
│   │   ├── result/
│   │   │   └── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── home/
│   │   ├── lobby/
│   │   ├── game/
│   │   ├── results/
│   │   └── ui/
│   │
│   ├── hooks/
│   │   ├── use-game-socket.ts
│   │   └── use-game-state.ts
│   │
│   ├── lib/
│   │   ├── socket/
│   │   │   ├── client.ts
│   │   │   ├── events.ts
│   │   │   └── schemas.ts
│   │   ├── validation/
│   │   │   ├── normalize-word.ts
│   │   │   └── dictionary.ts
│   │   └── shared/
│   │       ├── types.ts
│   │       └── constants.ts
│   │
│   └── server/
│       ├── index.ts
│       ├── socket/
│       │   ├── register-handlers.ts
│       │   └── middleware.ts
│       ├── matchmaking/
│       │   └── queue.ts
│       ├── game/
│       │   ├── game-engine.ts
│       │   ├── game-state.ts
│       │   ├── turn-manager.ts
│       │   ├── timer-manager.ts
│       │   ├── effects.ts
│       │   ├── scoring.ts
│       │   └── elimination.ts
│       └── rooms/
│           └── room-store.ts
│
├── tests/
│   ├── game/
│   ├── scoring/
│   ├── dictionary/
│   └── matchmaking/
│
├── scripts/
├── concept.md
├── architecture.md
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── next.config.ts
└── .env.example
```

Cette arborescence est une proposition d'organisation, pas une obligation de créer tous les fichiers dès le premier commit.

### 10.1 Règles d'organisation

- `app/` : routes et composition des pages.
- `components/` : interface réutilisable.
- `hooks/` : logique client réutilisable.
- `lib/` : code partagé ou utilitaires sans état de partie.
- `server/` : code exclusivement serveur.
- `tests/` : tests automatisés.
- `public/` : ressources statiques.

Ne jamais importer un module `server/` dans un composant client.

---

## 11. Configuration et variables d'environnement

Le fichier `.env.example` documente les variables nécessaires sans contenir de secrets.

Variables possibles :

```env
NODE_ENV=development
PORT=3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

En production, Render fournit le port d'écoute. Le code doit utiliser `process.env.PORT` et prévoir une valeur locale par défaut en développement.

Règles :
- ne jamais exposer de secret avec le préfixe `NEXT_PUBLIC_` ;
- ne jamais committer `.env.local` ;
- conserver les secrets dans les variables d'environnement Render ;
- valider la configuration au démarrage ;
- ne pas ajouter de variables Neon ou Upstash tant que ces services ne sont pas utilisés.

---

## 12. Développement local

Le développement doit permettre de lancer Next.js et Socket.IO avec une seule commande de démarrage.

Scripts indicatifs dans `package.json` :

```json
{
  "scripts": {
    "dev": "tsx watch src/server/index.ts",
    "build": "next build",
    "start": "node dist/server/index.js",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "test": "vitest run"
  }
}
```

Le script `start` ci-dessus est indicatif : le mécanisme de compilation du serveur personnalisé devra être choisi et configuré explicitement. Il faut s'assurer que le fichier généré existe après le build et que Next.js est démarré dans le bon mode de production.

Ne pas supposer qu'un fichier TypeScript serveur peut être exécuté directement par Node.js sans compilation ou runtime adapté.

En local :
- le serveur écoute sur le port 3000, sauf configuration différente ;
- le navigateur se connecte au même hôte pour Next.js et Socket.IO ;
- les données des parties restent en mémoire ;
- plusieurs fenêtres de navigateur peuvent simuler plusieurs joueurs.

---

## 13. Tests et qualité

### 13.1 Tests unitaires du moteur

Tester au minimum :
- normalisation des mots ;
- lettre attendue ;
- mots déjà utilisés ;
- calcul des réserves de temps ;
- plafond de 50 secondes ;
- déclenchement de chaque bonus et malus ;
- cumul des effets ;
- inversion du sens ;
- élimination et protection par Bouclier ;
- attribution des LK ;
- détermination du vainqueur.

### 13.2 Tests d'intégration temps réel

Tester :
- création et remplissage d'une salle ;
- refus d'un sixième joueur ;
- passage des tours ;
- propositions envoyées hors tour ;
- expiration d'un chronomètre ;
- déconnexion et reconnexion ;
- fin de partie ;
- plusieurs salles simultanées dans le même processus.

### 13.3 Tests manuels multi-clients

Utiliser plusieurs onglets ou navigateurs pour vérifier :
- synchronisation des joueurs ;
- ordre des tours ;
- affichage des effets ;
- comportement du chronomètre ;
- perte et reprise de connexion ;
- expérience mobile.

### 13.4 Vérifications avant déploiement

Avant chaque déploiement :
1. `pnpm typecheck`
2. `pnpm lint`
3. `pnpm test`
4. `pnpm build`
5. test local du serveur de production ;
6. test de connexion Socket.IO ;
7. test de deux clients dans une même partie.

---

## 14. Sécurité et robustesse

- Le serveur est l'autorité unique sur les règles.
- Les événements Socket.IO sont validés par schéma.
- Les pseudonymes et contenus sont nettoyés et limités.
- Les messages sont limités en taille et en fréquence.
- Les propositions hors tour sont rejetées.
- Les identifiants de salle ne doivent pas être prévisibles.
- Les erreurs internes et traces serveur ne sont jamais envoyées directement aux joueurs.
- Les dépendances sont maintenues à jour.
- Les logs ne doivent pas contenir de secrets ou de données inutiles.
- Les opérations sensibles sont idempotentes lorsque nécessaire.
- Les anciens temporisateurs sont invalidés lors d'un changement de tour.

Le blocage du copier-coller côté navigateur est seulement dissuasif. Il ne constitue pas une protection anti-triche fiable.

---

## 15. Évolution après le MVP

L'architecture doit pouvoir évoluer sans ajouter des services avant d'en avoir besoin.

### Étape 1 — MVP gratuit

- Next.js + TypeScript.
- Socket.IO intégré au serveur Node.js.
- Render Web Service gratuit.
- État des parties en mémoire.
- Dictionnaire local.
- Aucun compte.
- Aucune base de données obligatoire.

### Étape 2 — Statistiques persistantes

Lorsque le jeu nécessite des statistiques conservées entre les sessions :
- ajouter Neon PostgreSQL ;
- définir les tables et migrations ;
- enregistrer uniquement les résultats utiles ;
- ne pas stocker les états éphémères de chaque frappe ou seconde ;
- conserver le moteur de jeu indépendant de la base.

Site : https://neon.tech

### Étape 3 — Plusieurs instances

Lorsque le trafic impose plusieurs instances :
- ajouter Redis managé, par exemple Upstash ;
- partager l'état ou les mécanismes nécessaires entre instances ;
- utiliser l'adaptateur Socket.IO Redis approprié ;
- revoir le matchmaking et la présence ;
- ne pas se contenter de lancer plusieurs copies du serveur avec des états locaux indépendants.

Site : https://upstash.com

Le passage à plusieurs instances demande une vraie conception de la cohérence et de la propriété des parties. Redis n'est pas, à lui seul, une solution automatique à tous les problèmes de synchronisation.

### Étape 4 — Disponibilité renforcée

Si WCB devient un produit utilisé régulièrement :
- envisager un hébergement payant ou une infrastructure avec disponibilité garantie ;
- mettre en place des sauvegardes ;
- ajouter une supervision et des alertes ;
- envisager une récupération après interruption ;
- définir une politique de conservation des données.

Ces étapes ne font pas partie du MVP gratuit.

---

## 16. Décisions techniques à ne pas remettre en question sans raison

1. **Next.js reste le framework principal.** Aucun backend Express séparé n'est prévu.
2. **Socket.IO est intégré au même serveur Node.js** pour le MVP.
3. **Render héberge l'application complète** comme Web Service persistant.
4. **Une seule instance** tant que les parties sont en mémoire.
5. **Pas de Redis au lancement.**
6. **Pas de PostgreSQL au lancement** tant qu'aucune donnée persistante n'est nécessaire.
7. **Le moteur de jeu est indépendant de l'UI.**
8. **Le serveur décide de tout ce qui concerne le jeu.**
9. **Le dictionnaire est local et versionné.**
10. **Le coût visé est de 0 $/mois**, sans garantie que les offres gratuites restent inchangées.

---

## 17. Références officielles

- Next.js : https://nextjs.org/docs
- Next.js — Custom Server : https://nextjs.org/docs/pages/building-your-application/configuring/custom-server
- Socket.IO : https://socket.io/docs/v4/
- Render — Pricing : https://render.com/pricing
- Render — Web Services : https://render.com/docs/web-services
- Neon — Pricing : https://neon.tech/pricing
- Upstash — Redis Pricing : https://upstash.com/pricing/redis
- Tailwind CSS : https://tailwindcss.com/docs
- TypeScript : https://www.typescriptlang.org/docs/
- Zod : https://zod.dev/

---

## 18. Résumé

**Stack MVP :** Next.js + React + TypeScript + Tailwind CSS + Socket.IO + Node.js.

**Hébergement :** un Render Web Service exécutant le serveur personnalisé Next.js/Socket.IO.

**État des parties :** mémoire du processus Node.js, une seule instance.

**Données persistantes :** aucune base obligatoire au lancement.

**Évolutions possibles :** Neon pour PostgreSQL, Upstash pour Redis lorsque le besoin est réel.

**Objectif financier :** commencer à 0 $/mois, en acceptant les limites des offres gratuites.

**Principe d'architecture :** construire le minimum nécessaire, garder le moteur de jeu propre et indépendant, et ne payer pour une infrastructure supplémentaire que lorsqu'un besoin concret le justifie.
