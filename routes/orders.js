import express from 'express';
import { Order } from '../models/Order.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/orders - Get all orders
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const orders = await Order.findAll();
        res.json({
            success: true,
            data: {
                orders: orders.map(order => order.toJSON())
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des commandes:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

export default router;