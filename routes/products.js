import express from 'express';
import { body, validationResult, param } from 'express-validator';
import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';

const router = express.Router();

// Multer configuration for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/products/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// Validation pour les produits
const productValidation = [
    body('name')
        .isLength({ min: 1, max: 200 })
        .withMessage('Le nom du produit est requis (max 200 caractères)'),
    body('description')
        .optional()
        .isLength({ max: 1000 })
        .withMessage('La description ne peut pas dépasser 1000 caractères'),
    body('price')
        .isFloat({ min: 0 })
        .withMessage('Le prix doit être un nombre positif'),
    body('category_id')
        .optional()
        .isInt({ min: 1 })
        .withMessage('ID de catégorie invalide'),
    body('features').customSanitizer(value => {
        try {
            return JSON.parse(value);
        } catch (e) {
            return value;
        }
    }).optional().isArray().withMessage('Les fonctionnalités doivent être un tableau'),
    body('is_active')
        .optional()
        .isBoolean()
        .withMessage('is_active doit être un booléen')
];

// GET /api/products - Obtenir tous les produits
router.get('/', async (req, res) => {
    try {
        const { category, search, active } = req.query;
        let products;

        if (search) {
            products = await Product.search(search);
        } else if (category) {
            products = await Product.findByCategory(category);
        } else {
            const includeInactive = active === 'all';
            products = await Product.findAll(includeInactive);
        }

        res.json({
            success: true,
            data: {
                products: products.map(product => product.toJSON())
            }
        });

    } catch (error) {
        console.error('Erreur lors de la récupération des produits:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

// GET /api/products/:id - Obtenir un produit par ID
router.get('/:id', [
    param('id').isInt({ min: 1 }).withMessage('ID de produit invalide')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Données invalides',
                errors: errors.array()
            });
        }

        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Produit non trouvé'
            });
        }

        res.json({
            success: true,
            data: {
                product: product.toJSON()
            }
        });

    } catch (error) {
        console.error('Erreur lors de la récupération du produit:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

// POST /api/products - Créer un nouveau produit (Admin seulement)
router.post('/', authenticateToken, requireAdmin, upload.single('image'), productValidation, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Données invalides',
                errors: errors.array()
            });
        }

        const { name, description, price, category_id, features, is_active } = req.body;
        const image_url = req.file ? `/public/uploads/products/${req.file.filename}` : null;

        // Vérifier que la catégorie existe si fournie
        if (category_id) {
            const category = await Category.findById(category_id);
            if (!category) {
                return res.status(400).json({
                    success: false,
                    message: 'Catégorie non trouvée'
                });
            }
        }

        const productId = await Product.create({
            name,
            description,
            price,
            category_id,
            image_url,
            features,
            is_active
        });

        const newProduct = await Product.findById(productId);

        res.status(201).json({
            success: true,
            message: 'Produit créé avec succès',
            data: {
                product: newProduct.toJSON()
            }
        });

    } catch (error) {
        console.error('Erreur lors de la création du produit:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

export default router;