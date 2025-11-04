import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// Configuration des chemins pour ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Données de démonstration
const demoData = {
    user: {
        id: 1,
        username: 'admin',
        email: 'admin@neosafi.com',
        role: 'admin'
    },
    products: [
        {
            id: 1,
            name: 'Site Web Professionnel',
            description: 'Création de sites web modernes et responsives',
            price: 2500.00,
            category_id: 1,
            category_name: 'Web Development',
            image_url: '/img/product/website.jpg',
            features: ['Design responsive', 'SEO optimisé', 'CMS intégré'],
            is_active: true,
            created_at: '2024-01-01T00:00:00Z'
        },
        {
            id: 2,
            name: 'Application Mobile',
            description: 'Développement d\'applications iOS et Android',
            price: 5000.00,
            category_id: 2,
            category_name: 'Mobile Apps',
            image_url: '/img/product/mobile-app.jpg',
            features: ['iOS & Android', 'Interface native', 'API intégrée'],
            is_active: true,
            created_at: '2024-01-02T00:00:00Z'
        }
    ],
    categories: [
        {
            id: 1,
            name: 'Web Development',
            description: 'Services de développement web',
            image_url: '/img/web-dev.jpg',
            product_count: 1,
            created_at: '2024-01-01T00:00:00Z'
        },
        {
            id: 2,
            name: 'Mobile Apps',
            description: 'Applications mobiles',
            image_url: '/img/mobile-apps.jpg',
            product_count: 1,
            created_at: '2024-01-01T00:00:00Z'
        }
    ]
};

// Routes de démonstration
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    
    if (email === 'admin@neosafi.com' && password === 'admin123') {
        res.json({
            success: true,
            message: 'Connexion réussie',
            data: {
                user: demoData.user,
                token: 'demo-jwt-token-123',
                refreshToken: 'demo-refresh-token-456'
            }
        });
    } else {
        res.status(401).json({
            success: false,
            message: 'Email ou mot de passe incorrect'
        });
    }
});

app.get('/api/auth/profile', (req, res) => {
    res.json({
        success: true,
        data: {
            user: demoData.user
        }
    });
});

app.get('/api/products', (req, res) => {
    res.json({
        success: true,
        data: {
            products: demoData.products
        }
    });
});

app.get('/api/categories', (req, res) => {
    res.json({
        success: true,
        data: {
            categories: demoData.categories
        }
    });
});

app.patch('/api/products/:id/toggle', (req, res) => {
    const id = parseInt(req.params.id);
    const product = demoData.products.find(p => p.id === id);
    
    if (product) {
        product.is_active = !product.is_active;
        res.json({
            success: true,
            message: `Produit ${product.is_active ? 'activé' : 'désactivé'} avec succès`,
            data: { product }
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Produit non trouvé'
        });
    }
});

app.delete('/api/products/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = demoData.products.findIndex(p => p.id === id);
    
    if (index !== -1) {
        demoData.products.splice(index, 1);
        res.json({
            success: true,
            message: 'Produit supprimé avec succès'
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Produit non trouvé'
        });
    }
});

app.delete('/api/categories/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = demoData.categories.findIndex(c => c.id === id);
    
    if (index !== -1) {
        demoData.categories.splice(index, 1);
        res.json({
            success: true,
            message: 'Catégorie supprimée avec succès'
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Catégorie non trouvée'
        });
    }
});

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Serveur de démonstration en fonctionnement',
        data: {
            server: 'OK',
            database: 'DEMO MODE',
            timestamp: new Date().toISOString()
        }
    });
});

// Routes pour servir les pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'index.html'));
});

app.get('/admin/*', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'index.html'));
});

// Middleware 404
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

// Démarrage du serveur
app.listen(PORT, () => {
    console.log('🚀 Serveur de démonstration NeoSafi démarré !');
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`🔧 API: http://localhost:${PORT}/api`);
    console.log(`👨‍💼 Admin: http://localhost:${PORT}/admin`);
    console.log('🎭 Mode: DÉMONSTRATION (sans MySQL)');
    console.log('\n📝 Identifiants admin:');
    console.log('   Email: admin@neosafi.com');
    console.log('   Mot de passe: admin123');
    console.log('\n💡 Pour utiliser MySQL, configurez votre base de données et utilisez "npm run dev"');
});