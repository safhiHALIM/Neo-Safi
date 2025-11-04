import express from 'express';
import { body, validationResult } from 'express-validator';
import { User } from '../models/User.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Validation for users
const userValidation = [
    body('username')
        .isLength({ min: 1, max: 50 })
        .withMessage('Le nom d\'utilisateur est requis (max 50 caractères)'),
    body('email')
        .isEmail()
        .withMessage('Email invalide'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Le mot de passe doit contenir au moins 6 caractères'),
    body('role')
        .optional()
        .isIn(['admin', 'user'])
        .withMessage('Rôle invalide')
];

// GET /api/users - Get all users (Admin only)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const users = await User.findAll();
        res.json({
            success: true,
            data: {
                users: users.map(user => user.toJSON())
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des utilisateurs:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

// POST /api/users - Create a new user (Admin only)
router.post('/', authenticateToken, requireAdmin, userValidation, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Données invalides',
                errors: errors.array()
            });
        }

        const { username, email, password, role } = req.body;

        const userId = await User.create({
            username,
            email,
            password,
            role
        });

        const newUser = await User.findById(userId);

        res.status(201).json({
            success: true,
            message: 'Utilisateur créé avec succès',
            data: {
                user: newUser.toJSON()
            }
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'Cet email ou nom d\'utilisateur est déjà utilisé'
            });
        }
        console.error('Erreur lors de la création de l\'utilisateur:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

// PUT /api/users/:id - Update a user (Admin or self)
router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { username, password } = req.body;

        // Authorization: Admin or the user themselves
        if (req.user.role !== 'admin' && req.user.id !== parseInt(id)) {
            return res.status(403).json({ success: false, message: 'Accès non autorisé' });
        }

        const updateData = {};
        if (username) updateData.username = username;
        if (password) updateData.password = password;

        await User.update(id, updateData);

        const updatedUser = await User.findById(id);

        res.json({
            success: true,
            message: 'Utilisateur mis à jour avec succès',
            data: {
                user: updatedUser.toJSON()
            }
        });

    } catch (error) {
        console.error('Erreur lors de la mise à jour de l\'utilisateur:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

// DELETE /api/users/:id - Delete a user (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        await User.delete(id);

        res.json({
            success: true,
            message: 'Utilisateur supprimé avec succès'
        });

    } catch (error) {
        console.error('Erreur lors de la suppression de l\'utilisateur:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

export default router;
