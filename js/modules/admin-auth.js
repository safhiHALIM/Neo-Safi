/**
 * Module d'authentification administrateur
 * @module AdminAuth
 */

import logger from '../utils/logger.js';
import Storage from '../utils/storage.js';
import { EventEmitter, generateId, hashString } from '../utils/helpers.js';
import { CONFIG } from '../utils/config.js';

/**
 * Gestionnaire d'authentification administrateur
 */
export class AdminAuthManager extends EventEmitter {
    constructor() {
        super();
        this.isAuthenticated = false;
        this.currentUser = null;
        this.sessionTimeout = null;
        
        this.config = {
            // Credentials par défaut (en production, utiliser une base de données sécurisée)
            credentials: {
                'admin': 'admin123',
                'neosafiadmin': 'neosafi2024',
                'demo': 'demo123',
                'superadmin': 'super2024'
            },
            sessionDuration: 24 * 60 * 60 * 1000, // 24 heures
            extendedSessionDuration: 30 * 24 * 60 * 60 * 1000, // 30 jours
            maxAttempts: 5,
            lockoutDuration: 15 * 60 * 1000, // 15 minutes
            roles: {
                'admin': ['dashboard', 'users', 'orders', 'products', 'settings'],
                'neosafiadmin': ['dashboard', 'users', 'orders', 'products', 'analytics', 'settings', 'logs'],
                'demo': ['dashboard', 'analytics'],
                'superadmin': ['dashboard', 'users', 'orders', 'products', 'analytics', 'settings', 'logs', 'system']
            }
        };
        
        this.init();
    }

    /**
     * Initialise le gestionnaire d'authentification
     */
    async init() {
        try {
            this.checkExistingSession();
            this.setupSessionMonitoring();
            
            logger.info('Admin authentication manager initialized');
            
        } catch (error) {
            logger.error('Failed to initialize admin auth manager', error);
        }
    }

    /**
     * Vérifie s'il existe une session active
     */
    checkExistingSession() {
        const session = Storage.get('admin_session');
        
        if (session && session.expiresAt > Date.now()) {
            this.isAuthenticated = true;
            this.currentUser = {
                username: session.username,
                role: this.getUserRole(session.username),
                loginTime: session.loginTime,
                sessionId: session.sessionId
            };
            
            this.emit('authenticated', this.currentUser);
            logger.info(`Admin session restored for: ${session.username}`);
            
            return true;
        } else if (session) {
            this.logout();
            logger.info('Expired admin session removed');
        }
        
        return false;
    }

    /**
     * Authentifie un utilisateur
     * @param {string} username - Nom d'utilisateur
     * @param {string} password - Mot de passe
     * @param {boolean} rememberMe - Se souvenir de moi
     * @returns {Promise<Object>} Résultat de l'authentification
     */
    async authenticate(username, password, rememberMe = false) {
        try {
            // Vérifier le verrouillage
            if (this.isAccountLocked()) {
                const remainingTime = this.getRemainingLockoutTime();
                throw new Error(`Account locked. Try again in ${Math.ceil(remainingTime / 1000 / 60)} minutes.`);
            }

            // Simuler une vérification asynchrone (en production, appel API)
            await new Promise(resolve => setTimeout(resolve, 500));

            // Valider les credentials
            if (!this.validateCredentials(username, password)) {
                this.handleFailedAttempt();
                throw new Error('Invalid username or password');
            }

            // Créer la session
            const sessionData = this.createSession(username, rememberMe);
            
            // Réinitialiser les tentatives
            this.resetFailedAttempts();
            
            // Mettre à jour l'état
            this.isAuthenticated = true;
            this.currentUser = {
                username,
                role: this.getUserRole(username),
                loginTime: sessionData.loginTime,
                sessionId: sessionData.sessionId,
                permissions: this.getUserPermissions(username)
            };

            // Émettre l'événement
            this.emit('authenticated', this.currentUser);
            
            // Logger l'événement
            logger.info(`Admin login successful: ${username}`, {
                sessionId: sessionData.sessionId,
                rememberMe,
                role: this.currentUser.role
            });

            return {
                success: true,
                user: this.currentUser,
                redirectUrl: 'admin-dashboard.html'
            };

        } catch (error) {
            logger.warn(`Admin login failed for: ${username}`, { error: error.message });
            
            return {
                success: false,
                error: error.message,
                attemptsRemaining: this.getRemainingAttempts()
            };
        }
    }

    /**
     * Valide les credentials
     * @param {string} username - Nom d'utilisateur
     * @param {string} password - Mot de passe
     * @returns {boolean} Credentials valides
     */
    validateCredentials(username, password) {
        return this.config.credentials[username] === password;
    }

    /**
     * Crée une session utilisateur
     * @param {string} username - Nom d'utilisateur
     * @param {boolean} rememberMe - Session étendue
     * @returns {Object} Données de session
     */
    createSession(username, rememberMe) {
        const sessionData = {
            username,
            loginTime: Date.now(),
            sessionId: generateId(),
            rememberMe,
            expiresAt: Date.now() + (rememberMe ? 
                this.config.extendedSessionDuration : 
                this.config.sessionDuration
            ),
            lastActivity: Date.now()
        };

        Storage.set('admin_session', sessionData);
        
        return sessionData;
    }

    /**
     * Déconnecte l'utilisateur
     */
    logout() {
        if (this.currentUser) {
            logger.info(`Admin logout: ${this.currentUser.username}`);
        }

        // Nettoyer la session
        Storage.remove('admin_session');
        
        // Réinitialiser l'état
        this.isAuthenticated = false;
        this.currentUser = null;
        
        // Arrêter le monitoring
        if (this.sessionTimeout) {
            clearTimeout(this.sessionTimeout);
        }

        // Émettre l'événement
        this.emit('logout');
    }

    /**
     * Vérifie si l'utilisateur a une permission
     * @param {string} permission - Permission à vérifier
     * @returns {boolean} A la permission
     */
    hasPermission(permission) {
        if (!this.isAuthenticated || !this.currentUser) {
            return false;
        }

        const userPermissions = this.getUserPermissions(this.currentUser.username);
        return userPermissions.includes(permission);
    }

    /**
     * Obtient les permissions d'un utilisateur
     * @param {string} username - Nom d'utilisateur
     * @returns {Array} Liste des permissions
     */
    getUserPermissions(username) {
        const role = this.getUserRole(username);
        return this.config.roles[role] || [];
    }

    /**
     * Obtient le rôle d'un utilisateur
     * @param {string} username - Nom d'utilisateur
     * @returns {string} Rôle de l'utilisateur
     */
    getUserRole(username) {
        // En production, ceci viendrait de la base de données
        const roleMapping = {
            'admin': 'admin',
            'neosafiadmin': 'neosafiadmin',
            'demo': 'demo',
            'superadmin': 'superadmin'
        };
        
        return roleMapping[username] || 'demo';
    }

    /**
     * Gère une tentative de connexion échouée
     */
    handleFailedAttempt() {
        const attempts = Storage.get('admin_attempts') || 0;
        const newAttempts = attempts + 1;
        
        Storage.set('admin_attempts', newAttempts);
        Storage.set('admin_last_attempt', Date.now());
        
        if (newAttempts >= this.config.maxAttempts) {
            logger.warn(`Admin account locked after ${newAttempts} failed attempts`);
        }
    }

    /**
     * Réinitialise les tentatives échouées
     */
    resetFailedAttempts() {
        Storage.remove('admin_attempts');
        Storage.remove('admin_last_attempt');
    }

    /**
     * Vérifie si le compte est verrouillé
     * @returns {boolean} Compte verrouillé
     */
    isAccountLocked() {
        const attempts = Storage.get('admin_attempts') || 0;
        const lastAttempt = Storage.get('admin_last_attempt') || 0;
        
        if (attempts >= this.config.maxAttempts) {
            const timeSinceLastAttempt = Date.now() - lastAttempt;
            return timeSinceLastAttempt < this.config.lockoutDuration;
        }
        
        return false;
    }

    /**
     * Obtient le temps de verrouillage restant
     * @returns {number} Temps restant en millisecondes
     */
    getRemainingLockoutTime() {
        const lastAttempt = Storage.get('admin_last_attempt') || 0;
        const elapsed = Date.now() - lastAttempt;
        return Math.max(0, this.config.lockoutDuration - elapsed);
    }

    /**
     * Obtient le nombre de tentatives restantes
     * @returns {number} Tentatives restantes
     */
    getRemainingAttempts() {
        const attempts = Storage.get('admin_attempts') || 0;
        return Math.max(0, this.config.maxAttempts - attempts);
    }

    /**
     * Configure le monitoring de session
     */
    setupSessionMonitoring() {
        // Vérifier la session toutes les minutes
        setInterval(() => {
            this.checkSessionValidity();
        }, 60000);

        // Mettre à jour l'activité sur les interactions
        document.addEventListener('click', () => this.updateActivity());
        document.addEventListener('keypress', () => this.updateActivity());
    }

    /**
     * Vérifie la validité de la session
     */
    checkSessionValidity() {
        if (!this.isAuthenticated) return;

        const session = Storage.get('admin_session');
        
        if (!session || session.expiresAt < Date.now()) {
            logger.warn('Admin session expired');
            this.logout();
            
            // Rediriger vers la page de connexion si on est sur le dashboard
            if (window.location.pathname.includes('admin-dashboard.html')) {
                window.location.href = 'admin-login.html';
            }
        }
    }

    /**
     * Met à jour l'activité de la session
     */
    updateActivity() {
        if (!this.isAuthenticated) return;

        const session = Storage.get('admin_session');
        if (session) {
            session.lastActivity = Date.now();
            Storage.set('admin_session', session);
        }
    }

    /**
     * Étend la session
     * @param {number} additionalTime - Temps supplémentaire en millisecondes
     */
    extendSession(additionalTime = this.config.sessionDuration) {
        if (!this.isAuthenticated) return false;

        const session = Storage.get('admin_session');
        if (session) {
            session.expiresAt = Math.max(session.expiresAt, Date.now()) + additionalTime;
            Storage.set('admin_session', session);
            
            logger.info('Admin session extended');
            return true;
        }
        
        return false;
    }

    /**
     * Obtient les informations de session
     * @returns {Object|null} Informations de session
     */
    getSessionInfo() {
        if (!this.isAuthenticated) return null;

        const session = Storage.get('admin_session');
        if (session) {
            return {
                username: session.username,
                loginTime: session.loginTime,
                expiresAt: session.expiresAt,
                lastActivity: session.lastActivity,
                timeRemaining: session.expiresAt - Date.now(),
                role: this.getUserRole(session.username)
            };
        }
        
        return null;
    }

    /**
     * Change le mot de passe (simulation)
     * @param {string} currentPassword - Mot de passe actuel
     * @param {string} newPassword - Nouveau mot de passe
     * @returns {Promise<boolean>} Succès du changement
     */
    async changePassword(currentPassword, newPassword) {
        if (!this.isAuthenticated) {
            throw new Error('Not authenticated');
        }

        // Vérifier le mot de passe actuel
        if (!this.validateCredentials(this.currentUser.username, currentPassword)) {
            throw new Error('Current password is incorrect');
        }

        // En production, ceci ferait un appel API sécurisé
        logger.info(`Password changed for admin: ${this.currentUser.username}`);
        
        return true;
    }

    /**
     * Nettoie les ressources
     */
    cleanup() {
        if (this.sessionTimeout) {
            clearTimeout(this.sessionTimeout);
        }
        
        this.removeAllListeners();
        logger.debug('Admin auth manager cleaned up');
    }
}

export default AdminAuthManager;