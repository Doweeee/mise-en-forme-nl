# Mise en forme NL · Pause IA

Éditeur par blocs des newsletters Pause IA. On compose la newsletter dans un aperçu fidèle au mail,
puis on copie le HTML prêt à coller dans CiviCRM (éditeur en mode source).

**Ouvrir l'outil : https://doweeee.github.io/mise-en-forme-nl/**

## Utilisation

1. L'éditeur s'ouvre sur la newsletter en cours. Le menu **Modèle** choisit entre **Actualité en IA** et **Actualité de Pause IA**.
2. Écrivez directement dans l'aperçu. Le curseur dans un texte fait apparaître la barre de mise en forme
   (gras, lien, couleurs de la charte, sous-titre, puce, image).
3. La marge à droite de chaque bloc permet de le déplacer (↑ ↓) ou de le supprimer (✕) ; le **+** sous un bloc ajoute un encart.
4. **Repartir du modèle vierge** (en haut à droite) vide la newsletter en cours pour en commencer une nouvelle ; « Annuler » est proposé quelques secondes. Le bouton lune / soleil à côté change le thème clair / sombre.
5. Quand l'indicateur affiche **Prête pour CiviCRM**, cliquez **Copier le HTML pour CiviCRM**.
6. Les images ne sont pas hébergées ici : remplacez `[URL_IMAGE_n]` par l'adresse de l'image téléversée dans CiviCRM.

> La newsletter en cours est enregistrée **dans votre navigateur** uniquement (une seule à la fois).
> Pour la garder ou la transmettre, utilisez **Télécharger .html**.
>
> Newsletters déjà publiées : https://pauseia.fr/fr/newsletters

## Développement

Aucune installation ni compilation : ce sont des fichiers statiques.

```powershell
powershell -ExecutionPolicy Bypass -File tools/serve.ps1
```

puis ouvrir http://localhost:8080/. La recette de test est dans [specs/001-editeur-newsletter/quickstart.md](specs/001-editeur-newsletter/quickstart.md).

| Fichier | Rôle |
|---|---|
| `index.html` | Page et ordre de chargement des scripts |
| `css/app.css` | Styles |
| `js/utils.js` | Utilitaires (échappement, dates, notifications, curseur) |
| `js/store.js` | Sauvegarde locale de la newsletter en cours |
| `js/nl-model.js` | Blocs et modèles du template CiviCRM |
| `js/nl-sanitize.js` | Nettoyage du texte saisi ou collé |
| `js/nl-render.js` | Générateur unique : aperçu éditable et HTML final |
| `js/nl-editor.js` | Vue d'édition, barre de mise en forme, glisser-déposer |
| `js/app.js` | Affichage, événements, démarrage |

## Méthode

Le projet suit la démarche [Spec Kit](https://github.com/github/spec-kit) (développement guidé par les spécifications) :

- [`.specify/memory/constitution.md`](.specify/memory/constitution.md) : principes du projet ;
- [`specs/001-editeur-newsletter/`](specs/001-editeur-newsletter/) : spécification, plan, modèle de données, tâches, recette.

Pour une nouvelle fonctionnalité : créer `specs/002-<nom>/spec.md`, puis `plan.md` et `tasks.md`, sur une branche `002-<nom>`.

## Origine

Extrait du prototype *Outil de publication Pause IA* (module Newsletter), mise en forme conservée à l'identique.
