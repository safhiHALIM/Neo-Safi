import { executeQuery } from '../config/database.js';

export class Order {
    constructor(data) {
        this.id = data.id;
        this.customer = data.customer;
        this.product = data.product;
        this.amount = data.amount;
        this.status = data.status;
        this.payment = data.payment;
        this.date = data.date;
    }

    static async findAll() {
        const query = 'SELECT * FROM orders ORDER BY date DESC';
        const results = await executeQuery(query);
        return results.map(order => new Order(order));
    }
    
    toJSON() {
        return {
            id: this.id,
            customer: this.customer,
            product: this.product,
            amount: parseFloat(this.amount),
            status: this.status,
            payment: this.payment,
            date: this.date
        };
    }
}