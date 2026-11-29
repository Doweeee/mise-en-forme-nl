# Constitution — Éditeur de newsletter Pause IA

Principes non négociables du projet. Toute spécification, tout plan et toute modification doivent les respecter.
En cas de conflit, la constitution l'emporte ; la modifier demande une décision explicite, notée en bas de ce fichier.

## I. Fidélité au template CiviCRM

Le HTML exporté doit rester conforme au template de newsletter Pause IA utilisé dans CiviCRM :
mêmes blocs, mêmes styles en ligne, mêmes jetons CiviCRM (`{action.unsubscribeUrl}`, `{mailing.viewUrl}`, `{domain.address}`…).
Toute évolution du rendu passe par le générateur unique (`js/nl-render.js`), qui sert à la fois à l'aperçu éditable et à l'export.

## II. Mise en forme calibrée, pas libre

L'outil n'est pas un éditeur de texte riche généraliste. Seules les marques de la charte sont permises :
gras, liens, quatre couleurs (orange, noir, gris, blanc), sous-titres, puces, citations, boutons, emplacements d'image.
Tout ce que le navigateur ajoute d'autre (collage, styles) est nettoyé (`js/nl-sanitize.js`).

## III. Statique et sans installation

Le site est un ensemble de fichiers statiques (HTML, CSS, JavaScript sans compilation ni dépendance npm),
publié tel quel par GitHub Pages et utilisable en ouvrant simplement l'adresse dans un navigateur récent.

## IV. Les données restent chez l'utilisateur

Aucun serveur, aucun envoi de données. La newsletter en cours est stockée dans le navigateur (localStorage)
et peut être téléchargée en `.html`. Aucun secret, identifiant ou donnée personnelle dans le dépôt.

## V. En français, accessible

Interface et documentation en français. Contrôles utilisables au clavier, libellés (`aria-label`) sur les boutons-icônes,
contrastes suffisants, respect de `prefers-reduced-motion` et du thème clair / sombre du système.

## VI. Simplicité d'abord

Pas de framework tant qu'il n'est pas nécessaire. Chaque fichier JavaScript a un rôle unique, listé dans le README.
Une fonctionnalité ajoutée doit d'abord être décrite dans `specs/`, puis testée à la main avec la recette de `quickstart.md`.

---

**Version** : 1.0.0 · **Ratifiée** : 2026-11-29 · **Dernière modification** : 2026-11-29
