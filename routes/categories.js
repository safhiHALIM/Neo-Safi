import express from 'express';
import { body, validationResult, param } from 'express-validator';
import { Category } from '../models/Category.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Validation pour les catégories
const categoryValidation = [
    body('name')
        .isLength({ min: 1, max: 100 })
        .withMessage('Le nom de la catégorie est requis (max 100 caractères)'),
    body('description')
        .optional()
        .isLength({ max: 500 })
        .withMessage('La description ne peut pas dépasser 500 caractères'),
    body('image_url')
        .optional()
        .isURL()
        .withMessage('URL d\'image invalide')
];

// GET /api/categories - Obtenir toutes les catégories
router.get('/', async (req, res) => {
    try {
        const { withCount } = req.query;
        const categories = await Category.findAll(withCount === 'true');

        res.json({
            success: true,
            data: {
                categories: categories.map(category => category.toJSON())
            }
        });

    } catch (error) {
        console.error('Erreur lors de la récupération des catégories:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

// GET /api/categories/:id - Obtenir une catégorie par ID
router.get('/:id', [
    param('id').isInt({ min: 1 }).withMessage('ID de catégorie invalide')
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

        const category = await Category.findById(req.params.id);
        
        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Catégorie non trouvée'
            });
        }

        res.json({
            success: true,
            data: {
                category: category.toJSON()
            }
        });

    } catch (error) {
        console.error('Erreur lors de la récupération de la catégorie:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

// GET /api/categories/:id/products - Obtenir les produits d'une catégorie
router.get('/:id/products', [
    param('id').isInt({ min: 1 }).withMessage('ID de catégorie invalide')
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

        const category = await Category.findById(req.params.id);
        
        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Catégorie non trouvée'
            });
        }

        const products = await category.getProducts();

        res.json({
            success: true,
            data: {
                category: category.toJSON(),
                products
            }
        });

    } catch (error) {
        console.error('Erreur lors de la récupération des produits de la catégorie:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

// POST /api/categories - Créer une nouvelle catégorie (Admin seulement)
router.post('/', authenticateToken, requireAdmin, categoryValidation, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Données invalides',
                errors: errors.array()
            });
        }

        const { name, description, image_url } = req.body;

        // Vérifier si une catégorie avec ce nom existe déjà
        const existingCategory = await Category.findByName(name);
        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: 'Une catégorie avec ce nom existe déjà'
            });
        }

        const categoryId = await Category.create({
            name,
            description,
            image_url
        });

        const newCategory = await Category.findById(categoryId);

        res.status(201).json({
            success: true,
            message: 'Catégorie créée avec succès',
            data: {
                category: newCategory.toJSON()
            }
        });

    } catch (error) {
        console.error('Erreur lors de la création de la catégorie:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

// PUT /api/categories/:id - Mettre à jour une catégorie (Admin seulement)
router.put('/:id', authenticateToken, requireAdmin, [
    param('id').isInt({ min: 1 }).withMessage('ID de catégorie invalide'),
    ...categoryValidation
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

        const category = await Category.findById(req.params.id);
        
        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Catégorie non trouvée'
            });
        }

        const { name, description, image_url } = req.body;

        // Vérifier si une autre catégorie avec ce nom existe déjà
        if (name !== category.name) {
            const existingCategory = await Category.findByName(name);
            if (existingCategory) {
                return res.status(409).json({
                    success: false,
                    message: 'Une catégorie avec ce nom existe déjà'
                });
            }
        }

        await category.update({
            name,
            description,
            image_url
        });

        res.json({
            success: true,
            message: 'Catégorie mise à jour avec succès',
            data: {
                category: category.toJSON()
            }
        });

    } catch (error) {
        console.error('Erreur lors de la mise à jour de la catégorie:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

// DELETE /api/categories/:id - Supprimer une catégorie (Admin seulement)
router.delete('/:id', authenticateToken, requireAdmin, [
    param('id').isInt({ min: 1 }).withMessage('ID de catégorie invalide')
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

        const category = await Category.findById(req.params.id);
        
        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Catégorie non trouvée'
            });
        }

        try {
            await category.delete();
        } catch (error) {
            if (error.message.includes('produits')) {
                return res.status(400).json({
                    success: false,
                    message: 'Impossible de supprimer une catégorie qui contient des produits'
                });
            }
            throw error;
        }

        res.json({
            success: true,
            message: 'Catégorie supprimée avec succès'
        });

    } catch (error) {
        console.error('Erreur lors de la suppression de la catégorie:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

export default router;