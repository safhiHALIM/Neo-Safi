import { executeQuery } from '../config/database.js';

export class Category {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.description = data.description;
        this.image_url = data.image_url;
        this.created_at = data.created_at;
        this.updated_at = data.updated_at;
        this.product_count = data.product_count || 0;
    }

    // Créer une nouvelle catégorie
    static async create(categoryData) {
        const { name, description, image_url } = categoryData;
        
        const query = `
            INSERT INTO categories (name, description, image_url) 
            VALUES (?, ?, ?)
        `;
        
        const result = await executeQuery(query, [name, description, image_url]);
        return result.insertId;
    }

    // Obtenir toutes les catégories
    static async findAll(withProductCount = false) {
        let query = 'SELECT * FROM categories ORDER BY name';
        
        if (withProductCount) {
            query = `
                SELECT c.*, COUNT(p.id) as product_count 
                FROM categories c 
                LEFT JOIN products p ON c.id = p.category_id AND p.is_active = true
                GROUP BY c.id 
                ORDER BY c.name
            `;
        }
        
        const results = await executeQuery(query);
        return results.map(category => new Category(category));
    }

    // Trouver une catégorie par ID
    static async findById(id) {
        const query = `
            SELECT c.*, COUNT(p.id) as product_count 
            FROM categories c 
            LEFT JOIN products p ON c.id = p.category_id AND p.is_active = true
            WHERE c.id = ? 
            GROUP BY c.id
        `;
        
        const results = await executeQuery(query, [id]);
        
        if (results.length === 0) {
            return null;
        }
        
        return new Category(results[0]);
    }

    // Trouver une catégorie par nom
    static async findByName(name) {
        const query = 'SELECT * FROM categories WHERE name = ?';
        const results = await executeQuery(query, [name]);
        
        if (results.length === 0) {
            return null;
        }
        
        return new Category(results[0]);
    }

    // Mettre à jour la catégorie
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
        
        const query = `UPDATE categories SET ${fields.join(', ')} WHERE id = ?`;
        await executeQuery(query, values);
        
        // Recharger les données
        const updated = await Category.findById(this.id);
        Object.assign(this, updated);
    }

    // Supprimer la catégorie
    async delete() {
        // Vérifier s'il y a des produits associés
        const productCount = await executeQuery(
            'SELECT COUNT(*) as count FROM products WHERE category_id = ?', 
            [this.id]
        );
        
        if (productCount[0].count > 0) {
            throw new Error('Impossible de supprimer une catégorie qui contient des produits');
        }
        
        const query = 'DELETE FROM categories WHERE id = ?';
        await executeQuery(query, [this.id]);
    }

    // Obtenir tous les produits de cette catégorie
    async getProducts() {
        const query = `
            SELECT * FROM products 
            WHERE category_id = ? AND is_active = true 
            ORDER BY created_at DESC
        `;
        
        const results = await executeQuery(query, [this.id]);
        return results;
    }

    // Convertir en objet JSON
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            image_url: this.image_url,
            product_count: this.product_count,
            created_at: this.created_at,
            updated_at: this.updated_at
        };
    }
}