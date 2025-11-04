import { executeQuery } from '../config/database.js';

export class Partner {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.logo_url = data.logo_url;
        this.website_url = data.website_url;
        this.description = data.description;
        this.is_active = data.is_active;
        this.created_at = data.created_at;
    }

    static async findAll() {
        const query = 'SELECT * FROM partners ORDER BY created_at DESC';
        const results = await executeQuery(query);
        return results.map(partner => new Partner(partner));
    }

    static async findById(id) {
        const query = 'SELECT * FROM partners WHERE id = ?';
        const results = await executeQuery(query, [id]);
        if (results.length === 0) {
            return null;
        }
        return new Partner(results[0]);
    }

    static async create(partnerData) {
        const { name, website_url, description, logo_url } = partnerData;
        const query = 'INSERT INTO partners (name, website_url, description, logo_url) VALUES (?, ?, ?, ?)';
        const result = await executeQuery(query, [name, website_url, description, logo_url]);
        return result.insertId;
    }
    
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            logo_url: this.logo_url,
            website_url: this.website_url,
            description: this.description,
            is_active: this.is_active,
            created_at: this.created_at
        };
    }
}