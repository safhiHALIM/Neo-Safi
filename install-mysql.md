# Installation de MySQL

## Option 1: Installation directe de MySQL

1. Téléchargez MySQL Community Server depuis: https://dev.mysql.com/downloads/mysql/
2. Suivez l'assistant d'installation
3. Définissez un mot de passe root
4. Démarrez le service MySQL

## Option 2: Utilisation de XAMPP (Recommandé pour le développement)

1. Téléchargez XAMPP depuis: https://www.apachefriends.org/
2. Installez XAMPP
3. Démarrez Apache et MySQL depuis le panneau de contrôle XAMPP
4. Accédez à phpMyAdmin via http://localhost/phpmyadmin

## Configuration après installation

1. Créez une base de données nommée `neosafi_db`
2. Créez un utilisateur pour l'application:
   ```sql
   CREATE USER 'neosafi_user'@'localhost' IDENTIFIED BY 'your_password';
   GRANT ALL PRIVILEGES ON neosafi_db.* TO 'neosafi_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

## Variables d'environnement

Créez un fichier `.env` avec:
```
DB_HOST=localhost
DB_USER=neosafi_user
DB_PASSWORD=your_password
DB_NAME=neosafi_db
DB_PORT=3306
JWT_SECRET=your_jwt_secret_key
```