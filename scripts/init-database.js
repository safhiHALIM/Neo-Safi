import { executeQuery, testConnection } from '../config/database.js';
import bcrypt from 'bcryptjs';

const initDatabase = async () => {
    console.log('🚀 Initialisation de la base de données...');
    
    // Tester la connexion
    const isConnected = await testConnection();
    if (!isConnected) {
        console.error('❌ Impossible de se connecter à la base de données');
        process.exit(1);
    }

    try {
        // Créer la table des utilisateurs
        await executeQuery(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('admin', 'user') DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Créer la table des catégories
        await executeQuery(`
            CREATE TABLE IF NOT EXISTS categories (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                description TEXT,
                image_url VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Créer la table des produits
        await executeQuery(`
            CREATE TABLE IF NOT EXISTS products (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(200) NOT NULL,
                description TEXT,
                price DECIMAL(10, 2) NOT NULL,
                category_id INT,
                image_url VARCHAR(255),
                features JSON,
                tags JSON,
                stock_quantity INT DEFAULT 0,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
            )
        `);

        await executeQuery(`
            ALTER TABLE products
            ADD COLUMN IF NOT EXISTS stock_quantity INT DEFAULT 0
        `);

        // Créer la table des contacts
        await executeQuery(`
            CREATE TABLE IF NOT EXISTS contacts (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL,
                subject VARCHAR(200),
                message TEXT NOT NULL,
                status ENUM('new', 'read', 'replied') DEFAULT 'new',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Créer la table des partenaires
        await executeQuery(`
            CREATE TABLE IF NOT EXISTS partners (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                logo_url VARCHAR(255),
                website_url VARCHAR(255),
                description TEXT,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await executeQuery(`
            CREATE TABLE IF NOT EXISTS orders (
                id INT AUTO_INCREMENT PRIMARY KEY,
                customer VARCHAR(100) NOT NULL,
                product VARCHAR(100) NOT NULL,
                amount DECIMAL(10, 2) NOT NULL,
                status VARCHAR(50) NOT NULL,
                payment VARCHAR(50) NOT NULL,
                date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await executeQuery(
            'CREATE TABLE IF NOT EXISTS `references` (\n' +
                'id INT AUTO_INCREMENT PRIMARY KEY,\n' +
                'title VARCHAR(100) NOT NULL,\n' +
                'logo_url VARCHAR(255),\n' +
                'created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,\n' +
                'updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP\n' +
            ')'
        );

        console.log('✅ Tables créées avec succès');

        // Créer un utilisateur admin par défaut
        const adminPassword = await bcrypt.hash('admin123', 12);
        
        try {
            await executeQuery(`
                INSERT INTO users (username, email, password, role) 
                VALUES (?, ?, ?, ?)
            `, ['admin', 'admin@neosafi.com', adminPassword, 'admin']);
            console.log('✅ Utilisateur admin créé (admin@neosafi.com / admin123)');
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                console.log('ℹ️ Utilisateur admin existe déjà');
            } else {
                throw error;
            }
        }

        // Insérer des catégories par défaut
        const categories = [
            ['Web Development', 'Services de développement web', '/img/web-dev.jpg'],
            ['Mobile Apps', 'Applications mobiles', '/img/mobile-apps.jpg'],
            ['Cloud Solutions', 'Solutions cloud', '/img/cloud.jpg'],
            ['AI & Analytics', 'Intelligence artificielle et analytique', '/img/ai.jpg']
        ];

        for (const [name, description, image_url] of categories) {
            try {
                await executeQuery(`
                    INSERT INTO categories (name, description, image_url) 
                    VALUES (?, ?, ?)
                `, [name, description, image_url]);
            } catch (error) {
                if (error.code !== 'ER_DUP_ENTRY') {
                    console.error('Erreur lors de l\'insertion de la catégorie:', error);
                }
            }
        }

        // Insérer des produits par défaut
        const products = [
            [
                'Site Web Professionnel',
                'Création de sites web modernes et responsives',
                2500.00,
                1,
                '/img/product/website.jpg',
                JSON.stringify(['Design responsive', 'SEO optimisé', 'CMS intégré'])
            ],
            [
                'Application Mobile',
                'Développement d\'applications iOS et Android',
                5000.00,
                2,
                '/img/product/mobile-app.jpg',
                JSON.stringify(['iOS & Android', 'Interface native', 'API intégrée'])
            ],
            [
                'Solution Cloud',
                'Migration et hébergement cloud',
                3000.00,
                3,
                '/img/product/cloud.jpg',
                JSON.stringify(['Haute disponibilité', 'Sécurisé', 'Scalable'])
            ]
        ];

        for (const [name, description, price, category_id, image_url, features] of products) {
            try {
                await executeQuery(`
                    INSERT INTO products (name, description, price, category_id, image_url, features) 
                    VALUES (?, ?, ?, ?, ?, ?)
                `, [name, description, price, category_id, image_url, features]);
            } catch (error) {
                if (error.code !== 'ER_DUP_ENTRY') {
                    console.error('Erreur lors de l\'insertion du produit:', error);
                }
            }
        }

        console.log('✅ Données par défaut insérées');
        console.log('🎉 Base de données initialisée avec succès !');
        
    } catch (error) {
        console.error('❌ Erreur lors de l\'initialisation:', error);
        process.exit(1);
    }
};

// Exécuter l'initialisation
initDatabase();
