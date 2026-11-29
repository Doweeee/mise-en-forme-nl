# Spécification : éditeur de newsletter Pause IA

**Branche** : `001-editeur-newsletter` · **Créée** : 2026-11-29 · **Statut** : livrée (v1)
**Origine** : extraction du module « Newsletter » du prototype *Outil de publication Pause IA* (artifact Claude), sans modifier sa mise en forme.

## Contexte

Pause IA envoie une newsletter mensuelle via CiviCRM. Rédiger directement dans le HTML du template est long et fragile.
L'éditeur permet de composer la newsletter par blocs, dans un aperçu fidèle au mail final, puis de copier le HTML prêt à coller dans CiviCRM.

## Scénarios utilisateur

### P1 — Composer une newsletter et l'envoyer dans CiviCRM

En tant que rédacteur·rice, je crée une newsletter à partir d'un modèle, je remplis les blocs dans l'aperçu, puis je copie le HTML pour CiviCRM.

**Critères d'acceptation**
1. En ouvrant la page, l'éditeur affiche la newsletter en cours, prête à être modifiée.
2. Quand j'écris dans un bloc, le texte est enregistré automatiquement (rechargement de la page sans perte).
3. Quand je clique « Copier le HTML pour CiviCRM », le HTML complet du template (en-tête, blocs, pied de page, jetons CiviCRM) est dans le presse-papiers.
4. « Télécharger .html » produit le même HTML dans un fichier `pauseia-newsletter-<mois>-<année>.html`.

### P1 — Mettre en forme selon la charte

1. Quand je place le curseur dans une zone de texte, une barre propose : gras, lien, sans lien, quatre couleurs, supprimer, texte / sous-titre / puce, + image.
2. Un texte collé est réduit au texte brut (pas de styles étrangers).
3. Dans le HTML exporté, la typographie française est appliquée (espaces insécables avant `: ! ? »`, apostrophes typographiques).

### P2 — Organiser les blocs et les encarts

1. Chaque bloc a une marge latérale avec son nom, ↑ / ↓ pour le déplacer et ✕ pour le supprimer (avec « Annuler »).
2. Le « + » sous un bloc ajoute un encart : paragraphe, sous-titre, citation, bouton (ou titre / actu Pause IA selon le bloc).
3. Les encarts d'une zone se déplacent par glisser-déposer (poignée ⋮⋮ à gauche).
4. « + Ajouter un bloc » ajoute : introduction, appel à l'action, sommaire, article, actualités Pause IA.
5. Le sommaire se construit seul à partir des articles (titres courts modifiables) ; il a un style clair ou sombre. L'appel à l'action a un fond sombre ou clair.

### P2 — Vérifier avant envoi

1. Un indicateur affiche « Prête pour CiviCRM » ou « N points à vérifier » (objet vide, titre vide, article sans texte, bouton sans lien ou sans libellé, citation vide, image sans adresse, tiret cadratin).
2. L'onglet « Mobile » montre l'aperçu du HTML final dans un cadre de 390 px de large.

### P3 — Une seule page

1. La page affiche un titre « Newsletters », une phrase d'explication avec un lien vers les newsletters déjà publiées (https://pauseia.fr/fr/newsletters), puis directement l'outil de mise en page.
2. Il n'y a qu'une newsletter en cours ; au premier lancement c'est le modèle vierge « Actualité en IA ». Pas d'état (brouillon / prête) ni de date d'envoi : le bandeau prend le mois en cours. On change de modèle avec le menu « Modèle ».
3. En haut à droite, « Repartir du modèle vierge » remplace la newsletter en cours par la séquence de blocs vide du modèle choisi (nom, objet, date effacés), avec « Annuler » pendant quelques secondes.
4. En haut à droite, un bouton soleil / lune bascule entre thème clair et sombre ; le choix est mémorisé, sinon le thème du système s'applique. L'aperçu du mail reste toujours clair.

## Exigences

- **E-001** Le HTML exporté est identique à celui du prototype pour une même newsletter.
- **E-002** Le bandeau orange suit par défaut « Newsletter - <Mois Année en cours> - <Modèle> » ; il se met à jour avec le mois et le modèle tant qu'il n'a pas été modifié à la main.
- **E-003** Les images ne sont pas hébergées par l'outil : un emplacement `[URL_IMAGE_n]` est réservé, à remplacer par l'adresse CiviCRM de l'image.
- **E-004** Les données restent dans le navigateur (voir constitution, principe IV).
- **E-005** Fonctionne dans les versions récentes de Chrome, Edge, Firefox et Safari, servi en HTTPS par GitHub Pages.

## Hors périmètre (v1)

- La gestion de plusieurs newsletters (liste, duplication, suppression) et l'import / export `.json`, retirés à la demande avant publication.
- Les autres modules du prototype : veille d'actus, posts réseaux sociaux, calendrier, publications, éditeur d'images, documents génériques.
- Le préremplissage d'un article « Depuis une actu… » et le champ « Relecture » (dépendaient de ces modules).
- L'envoi direct vers CiviCRM (API), la collaboration à plusieurs en temps réel, l'hébergement des images.
