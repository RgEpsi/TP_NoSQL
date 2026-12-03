# Noël solidaire

Petite application réalisée en cours de NoSQL pour suivre une collecte de jouets.

Elle permet de consulter le nombre de souhaits des enfants, les dix produits les plus demandés, le classement des catégories et la quantité de jouets collectés. Un formulaire permet d'enregistrer un don avec son donneur, son produit, sa catégorie et sa quantité. La date de réception est ajoutée automatiquement.

## Technologies

Node.js, Express, MongoDB, HTML, CSS et JavaScript.

## Préparer la base

MongoDB, Node.js et npm doivent être installés.

Le premier TP utilise les données du dépôt [dataset-mongodb-liste-noel](https://github.com/SixCamille/dataset-mongodb-liste-noel). Importer ses 407 lettres dans `noel_solidaire.lettres` avec le script d'import du premier TP.

Dans MongoDB Compass, se connecter à `mongodb://localhost:27017`, ouvrir la base `noel_solidaire` et créer la collection `dons`. Dans l'onglet **Validation**, coller le contenu de `schema-dons.json`, choisir le comportement **Error**, puis enregistrer la règle. La collection peut être vide au départ.

## Lancer l'application sur macOS

Depuis le dossier du projet, installer les dépendances.

```bash
npm install
```

Démarrer MongoDB puis le serveur web.

```bash
brew services run mongodb-community
node serveur.js
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Fichiers principaux

- `serveur.js` contient les routes Express et les requêtes MongoDB.
- `public/index.html`, `public/style.css` et `public/script.js` composent l'interface.
- `schema-dons.json` contient la règle de validation des dons.
