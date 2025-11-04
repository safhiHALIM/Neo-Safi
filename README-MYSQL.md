# NeoSafi Landing Page avec MySQL Backend

## 🚀 Installation et Configuration

### Prérequis
- Node.js (version 16 ou supérieure)
- MySQL Server (version 8.0 ou supérieure)
- Git

### 1. Installation de MySQL

#### Option A: Installation directe
1. Téléchargez MySQL Community Server depuis https://dev.mysql.com/downloads/mysql/
2. Suivez l'assistant d'installation
3. Définissez un mot de passe root sécurisé
4. Démarrez le service MySQL

#### Option B: Utilisation de XAMPP (Recommandé pour le développement)
1. Téléchargez XAMPP depuis https://www.apachefriends.org/
2. Installez XAMPP
3. Démarrez Apache et MySQL depuis le panneau de contrôle XAMPP

### 2. Configuration de la base de données

1. Accédez à MySQL (via phpMyAdmin ou ligne de commande)
2. Créez une base de données :
   ```sql
   CREATE DATABASE neosafi_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

3. Créez un utilisateur pour l'application :
   ```sql
   CREATE USER 'neosafi_user'@'localhost' IDENTIFIED BY 'votre_mot_de_passe_securise';
   GRANT ALL PRIVILEGES ON neosafi_db.* TO 'neosafi_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

### 3. Configuration du projet

1. Installez les dépendances Node.js :
   ```bash
   npm install
   ```

2. Créez le fichier `.env` à partir de l'exemple :
   ```bash
   cp .env.example .env
   ```

3. Modifiez le fichier `.env` avec vos paramètres :
   ```env
   DB_HOST=localhost
   DB_USER=neosafi_user
   DB_PASSWORD=votre_mot_de_passe_securise
   DB_NAME=neosafi_db
   DB_PORT=3306
   JWT_SECRET=votre_cle_secrete_jwt_tres_longue_et_aleatoire
   PORT=3000
   NODE_ENV=development
   ```

### 4. Initialisation de la base de données

Exécutez le script d'initialisation pour créer les tables et insérer les données par défaut :

```bash
npm run init-db
```

Ce script va :
- Créer toutes les tables nécessaires
- Insérer un utilisateur admin par défaut
- Ajouter des catégories et produits d'exemple

### 5. Démarrage du serveur

#### Mode développement (avec rechargement automatique) :
```bash
npm run dev
```

#### Mode production :
```bash
npm start
```

Le serveur sera accessible sur : http://localhost:3000

## 🔐 Accès Admin

### Identifiants par défaut
- **URL Admin** : http://localhost:3000/admin
- **Email** : admin@neosafi.com
- **Mot de passe** : admin123

⚠️ **Important** : Changez ces identifiants en production !

## 📊 Fonctionnalités du Dashboard Admin

### Gestion des Produits
- ✅ Affichage de tous les produits
- ✅ Activation/désactivation des produits
- ✅ Suppression des produits
- 🔄 Ajout/modification de produits (en cours)

### Gestion des Catégories
- ✅ Affichage de toutes les catégories
- ✅ Suppression des catégories (si aucun produit associé)
- 🔄 Ajout/modification de catégories (en cours)

### Authentification
- ✅ Connexion sécurisée avec JWT
- ✅ Vérification des permissions admin
- ✅ Déconnexion automatique si token expiré

### Statistiques
- ✅ Nombre total de produits
- ✅ Nombre total de catégories
- 🔄 Graphiques d'activité (en cours)

## 🛠️ API Endpoints

### Authentification
- `POST /api/auth/login` - Connexion
- `POST /api/auth/register` - Inscription
- `GET /api/auth/profile` - Profil utilisateur
- `PUT /api/auth/profile` - Mise à jour du profil
- `PUT /api/auth/change-password` - Changement de mot de passe

### Produits
- `GET /api/products` - Liste des produits
- `GET /api/products/:id` - Détails d'un produit
- `POST /api/products` - Créer un produit (Admin)
- `PUT /api/products/:id` - Modifier un produit (Admin)
- `DELETE /api/products/:id` - Supprimer un produit (Admin)
- `PATCH /api/products/:id/toggle` - Activer/désactiver (Admin)

### Catégories
- `GET /api/categories` - Liste des catégories
- `GET /api/categories/:id` - Détails d'une catégorie
- `GET /api/categories/:id/products` - Produits d'une catégorie
- `POST /api/categories` - Créer une catégorie (Admin)
- `PUT /api/categories/:id` - Modifier une catégorie (Admin)
- `DELETE /api/categories/:id` - Supprimer une catégorie (Admin)

### Santé du système
- `GET /api/health` - État du serveur et de la base de données

## 🔧 Scripts NPM

- `npm start` - Démarrer le serveur en mode production
- `npm run dev` - Démarrer en mode développement avec nodemon
- `npm run init-db` - Initialiser la base de données

## 📁 Structure du Projet

```
e:/landingp/
├── config/
│   └── database.js          # Configuration MySQL
├── models/
│   ├── User.js             # Modèle utilisateur
│   ├── Product.js          # Modèle produit
│   └── Category.js         # Modèle catégorie
├── routes/
│   ├── auth.js             # Routes d'authentification
│   ├── products.js         # Routes des produits
│   └── categories.js       # Routes des catégories
├── middleware/
│   └── auth.js             # Middleware d'authentification
├── scripts/
│   └── init-database.js    # Script d'initialisation DB
├── admin/
│   ├── login.html          # Page de connexion admin
│   ├── dashboard.html      # Dashboard admin
│   └── js/
│       └── admin-dashboard.js # JavaScript du dashboard
├── server.js               # Serveur principal
├── package.json            # Dépendances Node.js
└── .env                    # Variables d'environnement
```

## 🔒 Sécurité

- Mots de passe hashés avec bcrypt (12 rounds)
- Authentification JWT avec expiration
- Validation des données d'entrée
- Protection CORS configurée
- Limitation du taux de requêtes
- Headers de sécurité avec Helmet

## 🐛 Dépannage

### Erreur de connexion à MySQL
1. Vérifiez que MySQL est démarré
2. Vérifiez les paramètres dans le fichier `.env`
3. Testez la connexion avec : `mysql -u neosafi_user -p neosafi_db`

### Erreur "Table doesn't exist"
Exécutez le script d'initialisation : `npm run init-db`

### Erreur de permissions
Vérifiez que l'utilisateur MySQL a les bonnes permissions :
```sql
SHOW GRANTS FOR 'neosafi_user'@'localhost';
```

### Port déjà utilisé
Changez le port dans le fichier `.env` :
```env
PORT=3001
```

## 📞 Support

Pour toute question ou problème :
1. Vérifiez les logs du serveur dans la console
2. Consultez les logs MySQL
3. Vérifiez la configuration dans `.env`

## 🚀 Prochaines Fonctionnalités

- [ ] Interface complète d'ajout/modification de produits
- [ ] Interface complète d'ajout/modification de catégories
- [ ] Gestion des utilisateurs
- [ ] Système de messages de contact
- [ ] Upload d'images
- [ ] Statistiques avancées avec graphiques
- [ ] Système de notifications
- [ ] Sauvegarde automatique de la base de données