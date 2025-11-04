import express from 'express';
import { Partner } from '../models/Partner.js';
import { body, validationResult } from 'express-validator';
import multer from 'multer';
import path from 'path';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Multer configuration for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/partners/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// GET /api/partners - Get all partners
router.get('/', async (req, res) => {
    try {
        const partners = await Partner.findAll();
        res.json({
            success: true,
            data: {
                partners: partners.map(partner => partner.toJSON())
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des partenaires:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

// POST /api/partners - Create a new partner
router.post('/', authenticateToken, requireAdmin, upload.single('logo'), [
    body('name').notEmpty().withMessage('Name is required'),
    body('website_url').optional({ checkFalsy: true }).isURL().withMessage('Invalid URL')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
        const { name, website_url, description } = req.body;
        const logo_url = req.file ? `/uploads/partners/${req.file.filename}` : null;

        const partnerId = await Partner.create({
            name,
            website_url,
            description,
            logo_url
        });

        const newPartner = await Partner.findById(partnerId);

        res.status(201).json({
            success: true,
            message: 'Partner created successfully',
            data: {
                partner: newPartner.toJSON()
            }
        });
    } catch (error) {
        console.error('Error creating partner:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

export default router;