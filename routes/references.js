import express from 'express';
import multer from 'multer';
import path from 'path';
import { Reference } from '../models/Reference.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Multer configuration for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'img/product/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// GET /api/references - Get all references
router.get('/', async (req, res) => {
    try {
        const references = await Reference.findAll();
        res.json({
            success: true,
            data: {
                references: references.map(ref => ref.toJSON())
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des références:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

// POST /api/references - Create a new reference
router.post('/', authenticateToken, requireAdmin, upload.single('logo'), async (req, res) => {
    try {
        const { title } = req.body;
        const logo_url = req.file ? `/img/product/${req.file.filename}` : null;
        
        const referenceId = await Reference.create({ title, logo_url });
        const newReference = await Reference.findById(referenceId);
        res.status(201).json({
            success: true,
            message: 'Référence créée avec succès',
            data: {
                reference: newReference.toJSON()
            }
        });
    } catch (error) {
        console.error('Erreur lors de la création de la référence:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

// PUT /api/references/:id - Update a reference
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const reference = await Reference.findById(req.params.id);
        if (!reference) {
            return res.status(404).json({ success: false, message: 'Référence non trouvée' });
        }
        await reference.update(req.body);
        res.json({
            success: true,
            message: 'Référence mise à jour avec succès',
            data: {
                reference: reference.toJSON()
            }
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour de la référence:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

// DELETE /api/references/:id - Delete a reference
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const reference = await Reference.findById(req.params.id);
        if (!reference) {
            return res.status(404).json({ success: false, message: 'Référence non trouvée' });
        }
        await reference.delete();
        res.json({ success: true, message: 'Référence supprimée avec succès' });
    } catch (error) {
        console.error('Erreur lors de la suppression de la référence:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

export default router;