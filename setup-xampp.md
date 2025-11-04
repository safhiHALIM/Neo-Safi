# Configuration avec XAMPP (Recommandé pour le développement)

## 1. Installation de XAMPP

1. Téléchargez XAMPP depuis : https://www.apachefriends.org/download.html
2. Installez XAMPP (choisissez Apache, MySQL, PHP, phpMyAdmin)
3. Démarrez le panneau de contrôle XAMPP

## 2. Démarrage des services

1. Dans le panneau XAMPP, cliquez sur "Start" pour :
   - Apache
   - MySQL

## 3. Configuration de la base de données

1. Ouvrez votre navigateur et allez sur : http://localhost/phpmyadmin
2. Cliquez sur "Nouvelle base de données"
3. Nom de la base : `neosafi_db`
4. Interclassement : `utf8mb4_unicode_ci`
5. Cliquez sur "Créer"

## 4. Création de l'utilisateur (Optionnel)

Si vous voulez créer un utilisateur spécifique :

1. Dans phpMyAdmin, cliquez sur "Comptes d'utilisateurs"
2. Cliquez sur "Ajouter un compte d'utilisateur"
3. Nom d'utilisateur : `neosafi_user`
4. Nom d'hôte : `localhost`
5. Mot de passe : `neosafi123`
6. Cochez "Créer une base de données portant son nom et accorder tous les privilèges"

## 5. Mise à jour du fichier .env

Modifiez votre fichier `.env` :

```env
# Pour XAMPP avec utilisateur root (par défaut)
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=neosafi_db
DB_PORT=3306

# OU avec utilisateur personnalisé
DB_HOST=localhost
DB_USER=neosafi_user
DB_PASSWORD=neosafi123
DB_NAME=neosafi_db
DB_PORT=3306
```

## 6. Test de la connexion

Une fois XAMPP configuré, testez avec :

```bash
npm run init-db
```

Puis démarrez le serveur :

```bash
npm run dev
```