# Consignes pour Claude Code

Éditeur de newsletter Pause IA : site statique (HTML/CSS/JS sans build), publié par GitHub Pages depuis `main`.

- Lire d'abord `.specify/memory/constitution.md` ; elle prime sur tout le reste.
- Le rendu du mail (`js/nl-render.js`) et le nettoyage (`js/nl-sanitize.js`) sont calibrés sur le template CiviCRM : ne pas les modifier sans demande explicite, et vérifier que le HTML exporté reste identique pour les cas non concernés.
- Scripts classiques chargés dans l'ordre de `index.html` ; ils partagent des globales. Pas de modules ES, pas de dépendance npm.
- Interface, messages et documentation en français. Typographie : pas de tiret cadratin.
- Nouvelle fonctionnalité : `specs/NNN-nom/` (spec.md → plan.md → tasks.md) sur une branche `NNN-nom`.
- Tester avec le serveur `editeur-nl` de `.claude/launch.json` (ou `tools/serve.ps1`) et la recette `specs/001-editeur-newsletter/quickstart.md`.
- Ne jamais committer de données de newsletter réelles ni de fichier `.json` d'export.
- À chaque modification de `css/` ou `js/`, incrémenter le numéro `?v=` de toutes les balises `<link>` / `<script>` de `index.html` (GitHub Pages met les fichiers en cache 10 minutes).
