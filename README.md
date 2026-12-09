# Parlé

Parlé est une application web personnelle pour apprendre l’anglais de A1 à C1. Au premier lancement, un test facultatif de 15 questions propose un niveau de départ. « Passer le test » ouvre le parcours A1.

L’[accueil](http://127.0.0.1:3210/) affiche l’unité en cours. De A1 à C1, chaque niveau propose cinq unités de deux leçons et une révision, puis un bilan. Les leçons mêlent lecture, écoute, écrit et phrases à répéter. Les questions manquées reviennent une fois en fin de séance. Les activités se débloquent dans l’ordre et les leçons terminées restent rejouables. Les bilans déjà entamés restent accessibles depuis le suivi.

L’objectif quotidien est réglable, avec 30 minutes par défaut. Il cumule le temps des exercices et l’oral de l’[Atelier](http://127.0.0.1:3210/atelier) dans l’onglet actif. Le compteur se met en pause en arrière-plan ou après une minute d’inactivité et repart chaque jour. L’Atelier donne accès à la conversation libre, aux situations du quotidien et à l’anglais professionnel. Le [suivi](http://127.0.0.1:3210/suivi) présente les résultats et donne accès au carnet de révision, à l’historique et au diagnostic.

Les objectifs reformulent les [descripteurs du Conseil de l’Europe](https://www.coe.int/fr/web/common-european-framework-reference-languages/cefr-descriptors). Les tâches et leurs seuils ont été conçus pour Parlé. Le bilan comporte six questions de compréhension et d’écrit guidé, une production écrite et une production orale. Le passage au niveau suivant demande 5 bonnes réponses sur 6 et la validation de chaque production, avec la consigne remplie et au moins 2 critères sur 3. Les résultats d’un ancien bilan écrit restent visibles dans le suivi.

## Lancer l’atelier

Prérequis de développement : Node.js 20.9 ou plus récent et pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev --port 3210
```

Ouvre [Parlé en local](http://127.0.0.1:3210/).

## Utiliser Codex avec ChatGPT

Le serveur local cherche la commande `codex`. Si `codex login status` affiche « Logged in using ChatGPT », Parlé utilise cette session pour la conversation, les corrections, le diagnostic libre et les productions du bilan. Aucune clé API n’est nécessaire. Si Codex est absent du PATH du serveur, indique le chemin du binaire via `PARLE_CODEX_BIN` dans `.env.local` et redémarre le serveur. La conversation et la correction des productions nécessitent un coach connecté. Tu peux vérifier sa disponibilité depuis la séance ou les réglages.

Dans Chrome, sélectionne « Micro », autorise l’accès, puis parle. Le micro et la voix de Codex passent en continu par WebRTC dans les conversations. La transcription s’affiche au fil de l’échange et tu peux reprendre la parole pendant que le coach répond. Clique de nouveau sur « Micro » ou sur « Clavier » pour couper la capture. Le diagnostic, la répétition de phrases et la production orale utilisent la dictée du navigateur. Dans le bilan, la correction évalue la tâche, l’organisation et l’anglais à partir de la transcription. La répétition sert à pratiquer la prononciation.

Au clavier, les mots du coach s’affichent à mesure qu’ils arrivent. Parlé réutilise la même session Codex pendant l’échange et la ferme après 75 secondes d’inactivité.

La connexion Codex est réservée au serveur de cet ordinateur, sur l’interface de boucle locale. La voix utilise le protocole expérimental de Codex App Server, vérifié avec la version distribuée par l’app ChatGPT sur ce Mac. L’audio va à Codex par WebRTC. Les préférences, la progression et les éléments que tu choisis de conserver restent dans le navigateur. L’application ne stocke aucun enregistrement.

Sur une installation sans session Codex, la configuration facultative de `.env.example` permet encore d’utiliser OpenAI Realtime via WebRTC et Azure Speech pour l’évaluation acoustique.

## Serveur

Les routes locales couvrent le coach Codex, le diagnostic, les sessions WebRTC, les corrections du carnet et le jeton Azure Speech. Les demandes trop volumineuses ou invalides sont rejetées avant d’appeler le coach. Le serveur distingue les refus d’accès, les limites d’utilisation et les délais d’attente.

`pnpm test` vérifie la correction des exercices, la progression par niveau et les contrats des routes avec des réponses simulées aux frontières OpenAI et Azure. La compilation et ces tests ne consomment aucun quota.

## Maquettes et vérification

Le [projet Google Stitch](https://stitch.google.com/projects/13837705555360714281) contient les écrans de référence. Le système visuel est documenté dans [DESIGN.md](design/DESIGN.md). L’atelier et ses panneaux reprennent les tokens Tailwind et les polices de l’export Stitch. Le catalogue des scènes utilise les photos intégrées localement.

```sh
pnpm test
pnpm typecheck
pnpm build
```
