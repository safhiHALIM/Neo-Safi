import { executeQuery } from '../config/database.js';

export class Product {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.description = data.description;
        this.price = data.price;
        this.category_id = data.category_id;
        this.image_url = data.image_url;
        this.features = typeof data.features === 'string' ? JSON.parse(data.features) : data.features;
        this.is_active = data.is_active;
        this.created_at = data.created_at;
        this.updated_at = data.updated_at;
        this.category_name = data.category_name;
    }

    // Créer un nouveau produit
    static async create(productData) {
        const { name, description, price, category_id, image_url, features, is_active = true } = productData;
        
        const query = `
            INSERT INTO products (name, description, price, category_id, image_url, features, is_active) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        
        const featuresJson = JSON.stringify(features || []);
        const result = await executeQuery(query, [name, description, price, category_id, image_url, featuresJson, is_active]);
        
        return result.insertId;
    }

    // Obtenir tous les produits avec leurs catégories
    static async findAll(includeInactive = false) {
        let query = `
            SELECT p.*, c.name as category_name 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id
        `;
        
        if (!includeInactive) {
            query += ' WHERE p.is_active = true';
        }
        
        query += ' ORDER BY p.created_at DESC';
        
        const results = await executeQuery(query);
        return results.map(product => new Product(product));
    }

    // Trouver un produit par ID
    static async findById(id) {
        const query = `
            SELECT p.*, c.name as category_name 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id 
            WHERE p.id = ?
        `;
        
        const results = await executeQuery(query, [id]);
        
        if (results.length === 0) {
            return null;
        }
        
        return new Product(results[0]);
    }

    // Trouver des produits par catégorie
    static async findByCategory(categoryId) {
        const query = `
            SELECT p.*, c.name as category_name 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id 
            WHERE p.category_id = ? AND p.is_active = true
            ORDER BY p.created_at DESC
        `;
        
        const results = await executeQuery(query, [categoryId]);
        return results.map(product => new Product(product));
    }

    // Rechercher des produits
    static async search(searchTerm) {
        const query = `
            SELECT p.*, c.name as category_name 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id 
            WHERE (p.name LIKE ? OR p.description LIKE ?) AND p.is_active = true
            ORDER BY p.created_at DESC
        `;
        
        const searchPattern = `%${searchTerm}%`;
        const results = await executeQuery(query, [searchPattern, searchPattern]);
        return results.map(product => new Product(product));
    }

    // Mettre à jour le produit
    async update(updateData) {
        const fields = [];
        const values = [];
        
        Object.keys(updateData).forEach(key => {
            if (key !== 'id' && updateData[key] !== undefined) {
                if (key === 'features') {
                    fields.push(`${key} = ?`);
                    values.push(JSON.stringify(updateData[key]));
                } else {
                    fields.push(`${key} = ?`);
                    values.push(updateData[key]);
                }
            }
        });
        
        if (fields.length === 0) {
            throw new Error('Aucune donnée à mettre à jour');
        }
        
        values.push(this.id);
        
        const query = `UPDATE products SET ${fields.join(', ')} WHERE id = ?`;
        await executeQuery(query, values);
        
        // Recharger les données
        const updated = await Product.findById(this.id);
        Object.assign(this, updated);
    }

    // Supprimer le produit
    async delete() {
        const query = 'DELETE FROM products WHERE id = ?';
        await executeQuery(query, [this.id]);
    }

    // Activer/désactiver le produit
    async toggleActive() {
        await this.update({ is_active: !this.is_active });
    }

    // Convertir en objet JSON
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            price: parseFloat(this.price),
            category_id: this.category_id,
            category_name: this.category_name,
            image_url: this.image_url,
            features: this.features,
            is_active: this.is_active,
            created_at: this.created_at,
            updated_at: this.updated_at
        };
    }
}