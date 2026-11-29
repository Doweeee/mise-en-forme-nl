# Modèle de données

## Stockage (`localStorage['pauseia-nl-editeur-v1']`)

```js
{ nextId: 2, docs: [ Document ] }
```

Seul le premier document (`docs[0]`) est affiché et modifié.

## Document

| Champ | Type | Rôle |
|---|---|---|
| `id` | nombre | Identifiant local |
| `title` | texte | Nom interne, non envoyé |
| `updated` | `AAAA-MM-JJTHH:MM` | Dernière modification |
| `statut` | `brouillon` \| `pret` | État |
| `prevu` | `AAAA-MM-JJ` ou vide | Envoi prévu (sert au bandeau) |
| `nl` | Newsletter | Contenu |

## Newsletter

| Champ | Type | Rôle |
|---|---|---|
| `tpl` | `actu` \| `pauseia` | Modèle (« Actualité en IA » : en-tête sombre, articles numérotés ; « Actualité de Pause IA » : en-tête clair) |
| `objet` | texte | Objet du mail, à reporter dans CiviCRM |
| `tagline` | texte | Bandeau orange |
| `blocks` | Bloc[] | Corps de la newsletter, dans l'ordre |

## Blocs (`t`)

| `t` | Champs |
|---|---|
| `hero` | `titre` (riche), `accroche` |
| `intro` | `etiquette`, `titre`, `corps` (Zone) |
| `cta` | `fond` (`sombre`/`clair`), `titre`, `corps` |
| `sommaire` | `style` (`clair`/`sombre`), `label`, `intro` — les lignes viennent des articles |
| `article` | `titre` (riche, `null` = retiré), `court` (titre court du sommaire), `corps` |
| `pauseia` | `actus`: [{ `titre`, `court`, `corps` }] |
| `don` | `contexte`, `fort` |

## Zone (`corps`) : liste d'encarts

| `t` | Champs |
|---|---|
| `p`, `h3`, `li` | `h` : HTML limité à `<strong>`, `<a href>`, `<span data-c="orange|noir|gris|blanc">`, `<br>` |
| `quote` | `texte`, `auteur` |
| `btn` | `texte`, `lien` |
| `img` | `src` (vide → `[URL_IMAGE_n]` dans l'export) |
