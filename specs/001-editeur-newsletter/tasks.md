# Tâches : éditeur de newsletter Pause IA

Entrées : [spec.md](spec.md), [plan.md](plan.md), [data-model.md](data-model.md). `[P]` = parallélisable.

## Phase 1 — Mise en place

- [x] T001 Créer la structure (`index.html`, `css/`, `js/`, `tools/`, `specs/`, `.specify/`)
- [x] T002 [P] Rédiger la constitution (`.specify/memory/constitution.md`)
- [x] T003 [P] Ajouter `.gitignore`, `.editorconfig`, `README.md`, `CLAUDE.md`

## Phase 2 — Extraction du prototype (sans changement de rendu)

- [x] T004 Extraire les styles utiles à l'éditeur dans `css/app.css`
- [x] T005 [P] Extraire le modèle (`js/nl-model.js`), le nettoyage (`js/nl-sanitize.js`), le rendu (`js/nl-render.js`)
- [x] T006 Extraire la vue d'édition et ses événements (`js/nl-editor.js`)
- [x] T007 Retirer les dépendances aux autres modules : « Depuis une actu… », « Relecture », bibliothèque d'images

## Phase 3 — Coquille autonome (P1, P3)

- [x] T008 État, sauvegarde et routage (`js/store.js`)
- [x] T009 Page unique : en-tête « Newsletters » avec lien vers les newsletters publiées, puis l'éditeur (`index.html`, `js/app.js`)
- [x] T010 ~~Liste, duplication, suppression, export / import JSON~~ : retirés avant publication (demande du 2026-11-29)
- [x] T011 Modèle vierge « Actualité en IA » au premier lancement (plus d'exemple ni d'état / date d'envoi)
- [x] T011b Boutons en haut à droite : thème clair / sombre, « Repartir du modèle vierge »

## Phase 4 — Vérification et publication

- [x] T012 Recette manuelle complète ([quickstart.md](quickstart.md))
- [x] T013 Dépôt GitHub et publication GitHub Pages

## Pistes (non planifiées)

- [ ] Charger Montserrat / Roboto Slab / Saira Condensed dans l'aperçu pour qu'il ressemble au rendu des clients mail qui les affichent
- [ ] Tests automatisés du HTML exporté (comparaison avec un HTML de référence)
- [ ] Import d'un HTML CiviCRM existant pour le rééditer
