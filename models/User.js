import { executeQuery } from '../config/database.js';
import bcrypt from 'bcryptjs';

export class User {
    constructor(data) {
        this.id = data.id;
        this.username = data.username;
        this.email = data.email;
        this.password = data.password;
        this.role = data.role;
        this.created_at = data.created_at;
        this.updated_at = data.updated_at;
    }

    // Créer un nouvel utilisateur
    static async create(userData) {
        const { username, email, password, role = 'user' } = userData;
        
        // Hasher le mot de passe
        const hashedPassword = await bcrypt.hash(password, 12);
        
        const query = `
            INSERT INTO users (username, email, password, role) 
            VALUES (?, ?, ?, ?)
        `;
        
        const result = await executeQuery(query, [username, email, hashedPassword, role]);
        return result.insertId;
    }

    // Trouver un utilisateur par email
    static async findByEmail(email) {
        const query = 'SELECT * FROM users WHERE email = ?';
        const results = await executeQuery(query, [email]);
        
        if (results.length === 0) {
            return null;
        }
        
        return new User(results[0]);
    }

    // Trouver un utilisateur par ID
    static async findById(id) {
        const query = 'SELECT * FROM users WHERE id = ?';
        const results = await executeQuery(query, [id]);
        
        if (results.length === 0) {
            return null;
        }
        
        return new User(results[0]);
    }

    // Obtenir tous les utilisateurs
    static async findAll() {
        const query = 'SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC';
        const results = await executeQuery(query);
        return results.map(user => new User(user));
    }

    // Vérifier le mot de passe
    async verifyPassword(password) {
        return await bcrypt.compare(password, this.password);
    }

    // Mettre à jour l'utilisateur
    async update(updateData) {
        const fields = [];
        const values = [];
        
        Object.keys(updateData).forEach(key => {
            if (key !== 'id' && updateData[key] !== undefined) {
                fields.push(`${key} = ?`);
                values.push(updateData[key]);
            }
        });
        
        if (fields.length === 0) {
            throw new Error('Aucune donnée à mettre à jour');
        }
        
        values.push(this.id);
        
        const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
        await executeQuery(query, values);
        
        // Recharger les données
        const updated = await User.findById(this.id);
        Object.assign(this, updated);
    }

    // Supprimer un utilisateur par ID (static)
    static async delete(id) {
        const query = 'DELETE FROM users WHERE id = ?';
        await executeQuery(query, [id]);
    }

    // Convertir en objet JSON (sans le mot de passe)
    toJSON() {
        const { password, ...userWithoutPassword } = this;
        return userWithoutPassword;
    }
}