# MixageVolley
Régie sonore publique du Montmorency Volleyball Club. Ouvrir https://mixagevolley.vercel.app et attendre « 6 sons prêts ». Toucher une case pour lancer ou relancer le jingle. STOP coupe la lecture. Le volume initial est de 80 %.

## Personnaliser une case
Dans Paramètres, choisir un emplacement, nommer le bouton et sélectionner un MP3, WAV, M4A ou OGG compatible (30 Mo maximum). Saisir le début et la fin en secondes, préécouter puis enregistrer. La zone violette de la forme d’onde représente la sélection. Seul l’extrait découpé est conservé. Pour récupérer une portion extérieure à cet extrait, réimporter le fichier original.

Les extraits sont stockés dans IndexedDB sur cet appareil, pour cette adresse et ce navigateur. Le volume est conservé dans localStorage. La commande de réinitialisation demande confirmation.

## Remplacer un jingle permanent
1. Préparer un fichier autorisé de 60 secondes maximum et le placer dans audio/.
2. Ouvrir config.json. Dans l’entrée concernée, modifier file, label et attribution, en conservant id et position. Le champ reference documente le Short de référence.
3. Vérifier le chargement des six sons et tester le bouton. Après remplacement de tous les sons provisoires, actualiser la mention de démonstration dans index.html. Le monogramme MVB y figure également.
4. Redéployer les fichiers du projet statique sur Vercel. Aucun framework, commande de compilation, dépendance ou variable secrète. Répertoire publié à la racine. Le déploiement initial utilise les fichiers directement. Le projet Vercel mixagevolley est désormais relié au dépôt GitHub Mokaight/MixageVolley. Pour publier une mise à jour, intégrer les fichiers modifiés dans la branche main.

## Exécuter localement
Depuis ce dossier, lancer `python -m http.server 8000`, puis ouvrir http://localhost:8000. Servir les modules JavaScript via HTTP.

## Moteur
Les buffers décodés résident en mémoire. Chaque déclenchement coupe la source précédente et crée une source unique. Un compteur invalide les demandes de lecture en attente. L’analyse calcule le niveau RMS des échantillons dépassant un seuil de 0,008 en amplitude absolue. La cible est 0,15 RMS, le gain maximal ×4 et la crête maximale 0,94. Cette méthode limite les écarts de niveau moyen. La perception varie avec le spectre et le système de diffusion. La latence acoustique dépend notamment de la sortie et du Bluetooth.

## Recette
L’URL publique a été ouverte dans un navigateur. Les neuf positions, les deux cases vides, le volume initial et le passage de la préparation à « 6 sons prêts » ont été observés. « Viser la lune » a pris l’état actif, puis Super Spike et STOP ont été déclenchés. Aucune case active après STOP. La fenêtre des paramètres s’ouvre et se ferme.
La latence audible, la sonorisation du gymnase, les appareils mobiles physiques, le parcours complet d’import et de persistance et les cas de panne restent à valider en conditions réelles. Les six WAV sont des jingles synthétiques originaux de démonstration. Le logo officiel et les extraits définitifs autorisés restent à intégrer.
