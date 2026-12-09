# Parlé

Parlé est un atelier web personnel pour pratiquer l’anglais au micro ou au clavier. Le parcours CECRL propose deux leçons guidées par niveau, d’A1 à C1. Le même sélecteur organise les scènes du quotidien, l’anglais professionnel et les phrases de prononciation. Le niveau du diagnostic ouvre directement le parcours correspondant. « Utiliser ce niveau » enregistre ton choix pour les prochaines visites.

## Lancer l’atelier

Prérequis de développement : Node.js 20.9 ou plus récent et pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev --port 3210
```

Ouvre [Parlé en local](http://127.0.0.1:3210/).

## Utiliser Codex avec ChatGPT

Le serveur local cherche la commande `codex`. Si `codex login status` affiche « Logged in using ChatGPT », Parlé utilise cette session pour la conversation, les corrections et le diagnostic. Aucune clé API n’est nécessaire. Si Codex est absent du PATH du serveur, indique le chemin du binaire via `PARLE_CODEX_BIN` dans `.env.local` et redémarre le serveur. La conversation nécessite un coach connecté. Tu peux vérifier sa disponibilité depuis la séance ou les réglages.

Dans Chrome, sélectionne « Micro », autorise l’accès, puis parle. Le micro et la voix de Codex passent en continu par WebRTC. La transcription s’affiche au fil de l’échange et tu peux reprendre la parole pendant que le coach répond. Clique de nouveau sur « Micro » ou sur « Clavier » pour couper la capture. Le diagnostic et la répétition de phrases utilisent la dictée du navigateur. La répétition compare les mots reconnus à la phrase modèle.

Au clavier, les mots du coach s’affichent à mesure qu’ils arrivent. Parlé réutilise la même session Codex pendant l’échange et la ferme après 75 secondes d’inactivité.

La connexion Codex est réservée au serveur de cet ordinateur, sur l’interface de boucle locale. La voix utilise le protocole expérimental de Codex App Server, vérifié avec la version distribuée par l’app ChatGPT sur ce Mac. L’audio va à Codex par WebRTC. Les préférences, la progression et les éléments que tu choisis de conserver restent dans le navigateur. L’application ne stocke aucun enregistrement.

Sur une installation sans session Codex, la configuration facultative de `.env.example` permet encore d’utiliser OpenAI Realtime via WebRTC et Azure Speech pour l’évaluation acoustique.

## Serveur

Les routes locales couvrent le coach Codex, le diagnostic, les sessions WebRTC, les corrections du carnet et le jeton Azure Speech. Les demandes trop volumineuses ou invalides sont rejetées avant d’appeler le coach. Le serveur distingue les refus d’accès, les limites d’utilisation et les délais d’attente.

`pnpm test` vérifie les contrats des routes avec des réponses simulées aux frontières OpenAI et Azure. La compilation et ces tests ne consomment aucun quota.

## Maquettes et vérification

Le [projet Google Stitch](https://stitch.google.com/projects/13837705555360714281) contient le parcours de référence. Le système visuel est documenté dans [DESIGN.md](design/DESIGN.md). L’interface reprend les neuf écrans de l’export Stitch V2 actualisé, ses tokens Tailwind et ses polices. Les quatre photos affichées dans Stitch sont intégrées localement. Les valeurs d’exemple sont remplacées par le niveau, la progression et les réponses réels.

```sh
pnpm test
pnpm typecheck
pnpm build
```
