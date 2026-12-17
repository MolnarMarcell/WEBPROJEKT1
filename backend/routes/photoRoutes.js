import express from "express";
import photoController from "../controllers/photoController.js";
import { singleUpload } from "../middleware/singleUpload.js";
var router = express.Router();


router.get("/", photoController.getAll);

router.post('/', singleUpload('kep', {
    folder: 'uploads',
    prefix: 'photo_',
    maxSize: 2 * 1024 * 1024, // 2 MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp']
}), photoController.create);

export default router;