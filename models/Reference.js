import { executeQuery } from '../config/database.js';

export class Reference {
    constructor(data) {
        this.id = data.id;
        this.title = data.title;
        this.logo_url = data.logo_url;
    }

    static async findAll() {
        const query = 'SELECT * FROM `references` ORDER BY id DESC';
        const results = await executeQuery(query);
        return results.map(reference => new Reference(reference));
    }

    static async findById(id) {
        const query = 'SELECT * FROM `references` WHERE id = ?';
        const results = await executeQuery(query, [id]);
        if (results.length === 0) {
            return null;
        }
        return new Reference(results[0]);
    }

    static async create(referenceData) {
        const { title, logo_url } = referenceData;
        const query = 'INSERT INTO `references` (title, logo_url) VALUES (?, ?)';
        const result = await executeQuery(query, [title, logo_url]);
        return result.insertId;
    }

    async update(updateData) {
        const { title, logo_url } = updateData;
        const query = 'UPDATE `references` SET title = ?, logo_url = ? WHERE id = ?';
        await executeQuery(query, [title, logo_url, this.id]);
    }

    async delete() {
        const query = 'DELETE FROM `references` WHERE id = ?';
        await executeQuery(query, [this.id]);
    }

    toJSON() {
        return {
            id: this.id,
            title: this.title,
            logo_url: this.logo_url
        };
    }
}