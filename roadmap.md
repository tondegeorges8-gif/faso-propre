# Roadmap

## Espace Autorités / Agents
- [x] Ajouter l’accès dédié `/autorites` et protéger le tableau de bord par une vérification serveur du rôle et de la structure.
- [x] Afficher les signalements de la structure avec médias privés, service, lieu, GPS, date, description et statut.
- [x] Ajouter filtres par structure et statut, recherche, gestion du statut et actualisation en temps réel.
- [x] Tester les filtres, les refus d’accès et le tableau de bord (37 tests réussis, compilation et affichage mobile de la connexion vérifiés).
- [ ] Vérifier la connexion avec un vrai compte agent — création d’un compte de test non autorisée et aucun compte agent rattaché à une structure actuellement.

## Confidentialité des données et fichiers
- [x] Supprimer les accès universels, limiter les données et fichiers aux propriétaires authentifiés et vérifier les accès directs et indirects (12 tests réels réussis, profil connecté vérifié, aucun droit anonyme ni règle publique).

## Administration privée
- [x] Séparer le bouton Paramètres (luxeeternel98@gmail.com) et la connexion sécurisée Admin (tondegeorges8@gmail.com), avec mot de passe obligatoire et redirection des autres identités (22 tests réussis).
- [ ] Vérifier le parcours complet depuis luxeeternel98@gmail.com avec connexion par mot de passe — session de ce compte non autorisée précédemment, identifiants non disponibles.
- [x] Masquer et protéger les accès Admin pour tous sauf le compte autorisé, avec contrôle serveur.
- [x] Afficher tous les inscrits, compteur, filtre mensuel, recherche et date d’inscription ; tableau réel, recherche vide et filtre mensuel vérifiés avec le compte Admin.
- [x] Vérifier les autorisations et le parcours d’accès administrateur (11 tests, redirection sans connexion, accès du propriétaire dans l’aperçu).

## En cours
- [x] Créer src/config/appConfig.ts (chemins alignés sur les routes réelles)
- [x] Bouton « Voir ma boutique » dans Faso Yaar pour les marchands
- [x] Visibilité restreinte des nouveaux produits (flux organique) puis diffusion large après pub payante — brancher l'affichage
- [x] Même logique pour la section Vente / Troquer (annonces_occasion)
- [x] Clic sur l'image d'un produit/annonce pour l'ouvrir en grand format
- [x] Bouton « Visiter la boutique » sur la fiche produit
- [x] Accès aux autres annonces d'un vendeur dans Vente / Troquer
- [x] Uniformiser Orange Money, Moov Africa et Wave dans tous les écrans transactionnels
- [x] Audit des sections manquantes + parcours client Faso Yaar (Partie 1)
- [x] Afficher CHOISIR et COMMANDER directement sur les produits et vérifier leur accès.

## Retrait réversible
- [x] Retirer annuaire, Faso Yaar, panier et accès associés sans supprimer leurs données.
- [x] Conserver les versions originales et les consignes de restauration.
- [x] Vérifier les accès et la navigation après retrait.
