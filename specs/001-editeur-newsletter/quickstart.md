# Recette manuelle (à refaire avant chaque publication)

Lancer le serveur local, puis ouvrir http://localhost:8080/ :

```powershell
powershell -ExecutionPolicy Bypass -File tools/serve.ps1
```

1. **Page** : le titre « Newsletters », la phrase d'explication et le lien « Newsletters déjà publiées » sont au-dessus de l'éditeur. Thème clair et sombre lisibles.
2. **Thème** : le bouton lune / soleil en haut à droite bascule clair / sombre ; recharger la page garde le choix.
3. **Remise à zéro** : « Repartir du modèle vierge » vide la newsletter (séquence du modèle choisi) ; « Annuler » la restaure.
4. **Premier lancement** (navigateur vierge ou fenêtre privée) : l'éditeur affiche le modèle vierge « Actualité en IA » (nom et objet vides), sans menu d'état ni date d'envoi.
5. **Saisie** : écrire dans un article, recharger la page : le texte est toujours là.
6. **Barre de mise en forme** : sélectionner un mot → Gras, couleur orange, Lien (saisir une adresse) ; Sous-titre et Puce sur un paragraphe ; « + Image » réserve un emplacement.
7. **Collage** : coller un texte depuis Word ou une page web : seul le texte brut arrive.
8. **Blocs** : ↑ / ↓ / ✕ dans la marge ; « Annuler » après suppression ; « + » sous un bloc ; « + Ajouter un bloc ».
9. **Glisser-déposer** : survoler un paragraphe, attraper ⋮⋮ et le déposer dans une autre zone.
10. **Sommaire** : modifier un titre d'article → la ligne du sommaire suit ; basculer Clair / Sombre.
11. **Vérifications** : vider l'objet → « points à vérifier » ; tout remplir → « Prête pour CiviCRM ».
12. **Mobile** : l'onglet Mobile affiche l'aperçu 390 px, retour à « Ordinateur ».
13. **Export** : « Copier le HTML pour CiviCRM » puis coller dans un éditeur de texte : le document commence par `<meta charset="UTF-8">` et contient `{action.unsubscribeUrl}`. « Télécharger .html » donne le même contenu.
