import photoModel from '../models/photoModel.js';

const photoController = {
    // Összes fotó lekérése
    async getAll(req, res) {
        try {
            const photos = await photoModel.getAll();
            res.json(photos);
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Hiba történt a fotók lekérése során.' });
        }
    },

    async create(req, res) {
        try {
            if (!req.body.user_id || !req.body.title || !req.body.description || !req.body.image_path) {
                return res.status(400).json({ error: 'Hiányzó mezők: user_id, title, description, image_path szükségesek.' });
            }
            const photo = await photoModel.create(req.body, { user_id: userId, title: req.body.title, description: req.body.description, image_path: req.file.path });
            res.status(201).json(photo);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Hiba történt a fotó létrehozása során.' });
        }
    }
};

export default photoController;