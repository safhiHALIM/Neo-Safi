import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

// Middleware pour vérifier le token JWT
export const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            return res.status(401).json({ 
                success: false, 
                message: 'Token d\'accès requis' 
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({ 
                success: false, 
                message: 'Utilisateur non trouvé' 
            });
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(403).json({ 
                success: false, 
                message: 'Token invalide' 
            });
        }
        
        if (error.name === 'TokenExpiredError') {
            return res.status(403).json({ 
                success: false, 
                message: 'Token expiré' 
            });
        }

        console.error('Erreur d\'authentification:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Erreur interne du serveur' 
        });
    }
};

// Middleware pour vérifier les permissions admin
export const requireAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ 
            success: false, 
            message: 'Authentification requise' 
        });
    }

    if (req.user.role !== 'admin') {
        return res.status(403).json({ 
            success: false, 
            message: 'Permissions administrateur requises' 
        });
    }

    next();
};

// Middleware optionnel pour l'authentification
export const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.userId);
            req.user = user;
        }

        next();
    } catch (error) {
        // Ignorer les erreurs d'authentification pour l'auth optionnelle
        next();
    }
};

// Générer un token JWT
export const generateToken = (userId) => {
    return jwt.sign(
        { userId }, 
        process.env.JWT_SECRET, 
        { expiresIn: '24h' }
    );
};

// Générer un refresh token
export const generateRefreshToken = (userId) => {
    return jwt.sign(
        { userId, type: 'refresh' }, 
        process.env.JWT_SECRET, 
        { expiresIn: '7d' }
    );
};