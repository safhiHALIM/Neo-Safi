# 🚀 Guide de Démarrage Rapide - NeoSafi avec MySQL

## Option 1: Avec XAMPP (Recommandé pour débuter)

### 1. Installer XAMPP
- Téléchargez : https://www.apachefriends.org/
- Installez et démarrez Apache + MySQL

### 2. Créer la base de données
- Ouvrez http://localhost/phpmyadmin
- Créez une base nommée `neosafi_db`

### 3. Configurer et démarrer
```bash
# Tester la connexion
npm run test-db

# Initialiser la base de données
npm run init-db

# Démarrer le serveur
npm run dev
```

### 4. Accéder à l'application
- **Site web** : http://localhost:3000
- **Admin** : http://localhost:3000/admin
- **Identifiants admin** : admin@neosafi.com / admin123

---

## Option 2: Installation MySQL directe

### 1. Installer MySQL
```powershell
# Exécuter en tant qu'administrateur
./install-mysql-windows.ps1
```

### 2. Configurer MySQL
```sql
mysql -u root -p

CREATE DATABASE neosafi_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'neosafi_user'@'localhost' IDENTIFIED BY 'neosafi123';
GRANT ALL PRIVILEGES ON neosafi_db.* TO 'neosafi_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3. Mettre à jour .env
```env
DB_USER=neosafi_user
DB_PASSWORD=neosafi123
```

### 4. Démarrer l'application
```bash
npm run test-db
npm run init-db
npm run dev
```

---

## 🔧 Commandes utiles

```bash
# Tester la connexion MySQL
npm run test-db

# Réinitialiser la base de données
npm run init-db

# Démarrer en mode développement
npm run dev

# Démarrer en mode production
npm start
```

---

## 🎯 Fonctionnalités disponibles

### Dashboard Admin
- ✅ Authentification sécurisée
- ✅ Gestion des produits (affichage, activation/désactivation, suppression)
- ✅ Gestion des catégories (affichage, suppression)
- ✅ Statistiques en temps réel
- 🔄 Interface d'ajout/modification (en cours)

### API REST
- ✅ Authentification JWT
- ✅ CRUD complet pour produits et catégories
- ✅ Validation des données
- ✅ Sécurité (CORS, rate limiting, etc.)

---

## 🐛 Résolution de problèmes

### Erreur de connexion MySQL
```bash
# Vérifier que MySQL fonctionne
npm run test-db
```

### Port déjà utilisé
Modifiez `PORT=3001` dans le fichier `.env`

### Erreur "Table doesn't exist"
```bash
npm run init-db
```

---

## 📞 Support

1. Vérifiez les logs dans la console
2. Consultez `README-MYSQL.md` pour plus de détails
3. Testez la connexion avec `npm run test-db`