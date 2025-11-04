import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Import des routes
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import categoryRoutes from './routes/categories.js';
import usersRoutes from './routes/users.js';
import partnersRoutes from './routes/partners.js';
import ordersRoutes from './routes/orders.js';
import referencesRoutes from './routes/references.js';

// Import de la configuration de la base de données
import { testConnection } from './config/database.js';

// Configuration des variables d'environnement
dotenv.config();

// Configuration des chemins pour ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware de sécurité
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
            imgSrc: ["'self'", "data:", "https:"],
            fontSrc: ["'self'", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
            connectSrc: ["'self'", "https://cdn.jsdelivr.net"]
        }
    }
}));

// Configuration CORS
app.use(cors({
    origin: process.env.NODE_ENV === 'production' 
        ? ['https://yourdomain.com'] 
        : ['http://localhost:3000', 'http://127.0.0.1:5500', 'http://localhost:5500'],
    credentials: true
}));

// Limitation du taux de requêtes
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limite chaque IP à 100 requêtes par windowMs
    message: {
        success: false,
        message: 'Trop de requêtes depuis cette IP, veuillez réessayer plus tard.'
    }
});

app.use('/api/', limiter);

// Middleware pour parser le JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Servir les fichiers statiques
app.use(express.static(path.join(__dirname)));

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/partners', partnersRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/references', referencesRoutes);

// Route de santé
app.get('/api/health', async (req, res) => {
    try {
        const dbStatus = await testConnection();
        res.json({
            success: true,
            message: 'Serveur en fonctionnement',
            data: {
                server: 'OK',
                database: dbStatus ? 'OK' : 'ERROR',
                timestamp: new Date().toISOString()
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Erreur du serveur',
            data: {
                server: 'OK',
                database: 'ERROR',
                timestamp: new Date().toISOString()
            }
        });
    }
});

// Route pour servir l'index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Route pour servir les pages admin
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'index.html'));
});

app.get('/admin/*', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'index.html'));
});

// Middleware de gestion des erreurs 404
app.use('*', (req, res) => {
    if (req.originalUrl.startsWith('/api/')) {
        res.status(404).json({
            success: false,
            message: 'Route API non trouvée'
        });
    } else {
        res.status(404).sendFile(path.join(__dirname, 'index.html'));
    }
});

// Middleware de gestion des erreurs globales
app.use((error, req, res, next) => {
    console.error('Erreur non gérée:', error);
    
    res.status(error.status || 500).json({
        success: false,
        message: process.env.NODE_ENV === 'production' 
            ? 'Erreur interne du serveur' 
            : error.message,
        ...(process.env.NODE_ENV !== 'production' && { stack: error.stack })
    });
});

// Démarrage du serveur
const startServer = async () => {
    try {
        // Tester la connexion à la base de données
        console.log('🔍 Test de la connexion à la base de données...');
        const dbConnected = await testConnection();
        
        if (!dbConnected) {
            console.error('❌ Impossible de se connecter à la base de données');
            console.log('💡 Assurez-vous que MySQL est démarré et que les paramètres de connexion sont corrects');
            process.exit(1);
        }

        // Démarrer le serveur
        app.listen(PORT, () => {
            console.log('🚀 Serveur NeoSafi démarré avec succès !');
            console.log(`📍 URL: http://localhost:${PORT}`);
            console.log(`🔧 API: http://localhost:${PORT}/api`);
            console.log(`👨‍💼 Admin: http://localhost:${PORT}/admin`);
            console.log(`🏥 Health Check: http://localhost:${PORT}/api/health`);
            console.log('📊 Base de données: Connectée');
            
            if (process.env.NODE_ENV !== 'production') {
                console.log('\n📝 Comptes par défaut:');
                console.log('   Admin: admin / admin123');
            }
        });

    } catch (error) {
        console.error('❌ Erreur lors du démarrage du serveur:', error);
        process.exit(1);
    }
};

// Gestion des signaux de fermeture
process.on('SIGTERM', () => {
    console.log('🛑 Signal SIGTERM reçu, fermeture du serveur...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('🛑 Signal SIGINT reçu, fermeture du serveur...');
    process.exit(0);
});

// Démarrer le serveur
startServer();