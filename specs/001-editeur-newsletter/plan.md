# Plan technique : éditeur de newsletter Pause IA

**Spécification** : [spec.md](spec.md) · **Date** : 2026-11-29

## Résumé

Site statique d'une page (`index.html`) qui charge une feuille de style et sept scripts classiques, dans un ordre fixe.
Le code de l'éditeur est repris tel quel du prototype ; seules la coquille (liste, navigation, sauvegarde) et l'import / export sont nouveaux.

## Contexte technique

| Élément | Choix |
|---|---|
| Langage | JavaScript (ES2020), HTML, CSS — sans compilation |
| Dépendances | Aucune (polices IBM Plex via Google Fonts pour l'interface) |
| Stockage | `localStorage`, clé `pauseia-nl-editeur-v1` |
| Hébergement | GitHub Pages, branche `main`, dossier racine |
| Tests | Recette manuelle ([quickstart.md](quickstart.md)) ; serveur local `tools/serve.ps1` |
| Cible | Navigateurs récents, écran d'ordinateur (l'aperçu fait 620 px + marge d'outils) |

## Vérification de la constitution

- I. Fidélité CiviCRM : le générateur `blockRows` / `nlExport` n'a pas été modifié. ✅
- II. Mise en forme calibrée : `sanInline` / `sanZone` inchangés. ✅
- III. Statique : aucun outil de build, publication directe. ✅
- IV. Données locales : pas de requête réseau hors polices. ✅
- V. Français, accessible : libellés repris du prototype. ✅
- VI. Simplicité : scripts classiques partageant des globales, un rôle par fichier. ✅

## Structure

```text
index.html               Coquille de la page, ordre de chargement des scripts
css/app.css              Styles (repris du prototype, règles utiles à l'éditeur uniquement)
js/utils.js              $, esc, dates, toast, téléchargement, curseur
js/store.js              État, sauvegarde localStorage, newsletter en cours, registre ACT
js/nl-model.js           Constantes du template, création des blocs et des modèles
js/nl-sanitize.js        Nettoyage des zones éditables (marques autorisées)
js/nl-render.js          Générateur unique : aperçu éditable et HTML CiviCRM, vérifications
js/nl-editor.js          Vue d'édition, barre de mise en forme, glisser-déposer, actions des blocs
js/app.js                Affichage, délégation des événements, démarrage
tools/serve.ps1          Serveur local de test (PowerShell, sans installation)
```

## Décisions

- **Scripts classiques plutôt que modules ES** : le code du prototype repose sur des fonctions globales ; le découper en modules aurait demandé de le réécrire, au risque de changer le rendu. Les déclarations `const` / `function` de premier niveau sont partagées entre scripts classiques.
- **Une seule page, une seule newsletter en cours** : pas de routage. Le stockage garde un tableau `docs` pour pouvoir réintroduire plusieurs newsletters plus tard sans migration.
