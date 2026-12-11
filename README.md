# Parlé

Parlé est une application web personnelle pour apprendre l’anglais de A1 à C1. Au premier lancement, un test facultatif de 15 questions propose un niveau de départ. « Passer le test » ouvre le parcours A1.

L’[accueil](http://127.0.0.1:3210/) affiche l’unité en cours. De A1 à C1, chaque niveau propose cinq unités de deux leçons et une révision, puis un bilan. Les leçons mêlent lecture, écoute, écrit et phrases à répéter. Les questions manquées reviennent une fois en fin de séance. Les activités se débloquent dans l’ordre et les leçons terminées restent rejouables. Les bilans déjà entamés restent accessibles depuis le suivi.

L’objectif quotidien est réglable, avec 30 minutes par défaut. Pour l’atteindre, il faut du temps de pratique actif, une leçon ou un exercice réussi et un échange oral d’au moins trois réponses avec le coach. Le compteur se met en pause en arrière-plan ou après une minute d’inactivité et repart chaque jour. Les résultats du jour sont conservés dans SQLite selon le réglage de confidentialité. L’[Atelier](http://127.0.0.1:3210/atelier) donne accès à la conversation libre, aux situations du quotidien, à l’anglais professionnel et aux exercices book2. Le [suivi](http://127.0.0.1:3210/suivi) présente les résultats et donne accès au carnet de révision, à l’historique et au diagnostic.

En conversation libre, le coach réagit à ce que tu racontes et pose des questions liées au sujet quand elles font avancer l’échange. Il peut te laisser chercher tes mots, expliquer brièvement une erreur en français, proposer une formulation naturelle en anglais et t’aider en français quand tu bloques, puis reprendre la conversation. L’atelier fonctionne au micro avec Codex connecté, ou au clavier.

Les objectifs reformulent les [descripteurs du Conseil de l’Europe](https://www.coe.int/fr/web/common-european-framework-reference-languages/cefr-descriptors). Les tâches et leurs seuils ont été conçus pour Parlé. Le bilan comporte six questions de compréhension et d’écrit guidé, une production écrite et une production orale. Le passage au niveau suivant demande 5 bonnes réponses sur 6 et la validation de chaque production, avec la consigne remplie et au moins 2 critères sur 3. Les résultats d’un ancien bilan écrit restent visibles dans le suivi.

Le module [book2](http://127.0.0.1:3210/book2) propose quatre leçons sélectionnées du guide français → anglais UK : faire connaissance, boissons, arrivée à l’hôtel et restaurant. Les phrases book2 servent à des exercices natifs de traduction, d’ordre des mots, de dictée et de répétition. La lecture audio utilise la synthèse vocale du navigateur ; aucun enregistrement book2 n’est redistribué. Les sources et les droits des textes figurent dans [BOOK2-NOTICE.md](BOOK2-NOTICE.md).

## Lancer l’atelier

Parlé utilise le module [`node:sqlite`](https://nodejs.org/download/release/v24.22.1/docs/api/sqlite.html) intégré à Node pour enregistrer les données locales. Le développement manuel demande Node.js 24.15 ou plus récent et pnpm. Sur Windows, le lanceur prépare ces outils localement si nécessaire. La version installée de Next.js reste celle du dépôt et `pnpm` reste le gestionnaire défini par `pnpm-lock.yaml`.

### Ouvrir sans IDE sur Windows

Après un nouveau clone du dépôt, double-clique sur **Parle.cmd** ou **Installer Parlé.cmd** : l’application s’ouvre directement et son icône **Parlé** est créée sur le Bureau. Ensuite, utilise cette icône pour la rouvrir. Le raccourci est propre à chaque ordinateur et pointe vers le dossier du clone sur cet ordinateur ; il n’est pas transporté par Git. Si Node.js, pnpm ou Codex CLI manque, le premier lancement installe une copie locale de [Node.js 24.22.1](https://nodejs.org/en/download/archive/v24.22.1), pnpm 11.25.0 et Codex CLI 0.177.1. Il installe ensuite les dépendances et prépare le build. Une connexion Internet est nécessaire à cette première préparation, qui peut prendre plusieurs minutes. Après une mise à jour du dépôt, le raccourci reconstruit et redémarre le serveur si les sources ont changé.

Double-clique sur `Arrêter Parlé.cmd` pour arrêter le serveur lancé par le raccourci. Si le raccourci manque après un déplacement du dossier, recrée-le avec `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/create-shortcut.ps1`. Ajoute `-Desktop` à cette commande pour le placer sur le Bureau. Le port 3210 doit être libre ; ferme un éventuel serveur de développement avant d’utiliser le raccourci.

### Développement

```sh
pnpm install --frozen-lockfile
pnpm dev --port 3210
```

Ouvre [Parlé en local](http://127.0.0.1:3210/).

## Utiliser Codex avec ChatGPT

Le lanceur Windows prépare Codex CLI localement quand Parlé ne détecte pas de session, puis lance la [connexion ChatGPT](https://learn.chatgpt.com/docs/auth) si elle manque. Termine cette validation dans le navigateur une fois sur chaque ordinateur ; les lancements suivants réutilisent la session. Parlé vérifie ensuite automatiquement la connexion, y compris si elle est établie pendant qu’il est ouvert. Aucune clé API n’est nécessaire pour le coach Codex. Hors lanceur Windows, [installe Codex CLI](https://learn.chatgpt.com/docs/codex/cli) puis exécute `codex login`. Si l’installation est ailleurs, indique le chemin du programme via `PARLE_CODEX_BIN` dans `.env.local` et redémarre Parlé. Une session ChatGPT ne peut pas être transférée par le dépôt d’une machine à l’autre. La conversation et la correction des productions nécessitent un coach connecté. Tu peux vérifier sa disponibilité depuis la séance ou les réglages.

Dans Chrome, sélectionne « Micro », autorise l’accès, puis parle. Le micro et la voix de Codex passent en continu par WebRTC dans les conversations. La transcription s’affiche au fil de l’échange et tu peux reprendre la parole pendant que le coach répond. « Rectifier » permet de reprendre une phrase mal comprise au clavier. Clique de nouveau sur « Micro » ou sur « Clavier » pour couper la capture. Le diagnostic, la répétition de phrases et la production orale utilisent la dictée du navigateur. Dans le bilan, tu peux corriger la transcription avant de demander une évaluation. La répétition vérifie les mots reconnus, sans mesurer la qualité de l’accent.

Au clavier, les mots du coach s’affichent à mesure qu’ils arrivent. Parlé réutilise la même session Codex pendant l’échange et la ferme après 75 secondes d’inactivité.

La connexion Codex est réservée au serveur de cet ordinateur, sur l’interface de boucle locale. La voix utilise le protocole expérimental de Codex App Server ; sa disponibilité dépend de la version de Codex installée. L’audio va à Codex par WebRTC. L’application ne stocke aucun enregistrement.

La progression, l’objectif quotidien, les corrections et l’historique choisi sont conservés dans `%LOCALAPPDATA%\Parlé\parle.sqlite` sur Windows. `PARLE_DATA_DIR` permet de choisir un autre dossier avant de lancer Parlé. Au premier démarrage avec SQLite, les données déjà présentes dans le navigateur sont reprises automatiquement. Le navigateur garde une copie pour synchroniser les onglets ouverts ; SQLite fait foi au chargement. Le réglage « Niveau uniquement » supprime les résultats, l’historique et le temps de pratique. « Effacer l’historique » efface également la base locale. Pour sauvegarder manuellement les données, arrête Parlé puis copie le fichier SQLite.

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
