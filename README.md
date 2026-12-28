# WCB (Word Chain Battle)

Jeu de mots multijoueur en temps réel, de 2 à 5 joueurs, sans compte. Le serveur fait autorité sur l'état de la partie.

Stack : Next.js, React, TypeScript, Tailwind CSS et Socket.IO, dans un seul serveur Node personnalisé. L'état des parties est en mémoire et le dictionnaire est local.

## Prérequis

- Node.js 20 ou plus
- pnpm

## Installation

```bash
pnpm install
```

Si pnpm bloque les scripts de build (esbuild, sharp) :

```bash
pnpm approve-builds --all
```

## Variables d'environnement

Copie le modèle :

```bash
cp .env.example .env
```

| Variable | Défaut | Rôle |
| --- | --- | --- |
| `PORT` | `3000` | Port d'écoute du serveur HTTP et Socket.IO |
| `NODE_ENV` | `development` | `production` active le serveur Next en mode production |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | URL publique de l'app (présente dans le modèle, non lue par le code actuel) |

## Lancer le projet

Développement, avec rechargement du serveur :

```bash
pnpm dev
```

Ouvre ensuite `http://127.0.0.1:3000`.

Build de production :

```bash
pnpm build
```

Démarrer le build :

```bash
pnpm start
```

## Vérifications

Typecheck :

```bash
pnpm typecheck
```

Tests :

```bash
pnpm test
```

## Documentation

Les règles du jeu sont dans `concept.md`, les choix techniques dans `architecture.md` et les règles d'interface dans `design.md`. La page `/rules` présente aussi le jeu aux joueurs.
