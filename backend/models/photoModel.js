import pool from '../config/db.js';

const PhotoModel = {
    // Összes fotó lekérése az adatbázisból
    async getAll() {
        const [rows] = await pool.query(`SELECT p.*, u.name FROM photos p JOIN users u ON p.user_id = u.id`);
        return rows;
    },
    async create(photo) {
        const [result] = await pool.query('INSERT INTO photos (user_id, title, description, image_path) VALUES (?, ?, ?, ?)', [photo.user_id, photo.title, photo.description, photo.image_path]);
        return result;
    }
}

export default PhotoModel;