import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createMulterConfig(options = {}) {
    const {
        folder = 'images',
        prefix = 'file',
        maxSize = 5 * 1024 * 1024, // alapértelmezett: 5 MB
        allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp']
    } = options;

    const uploadDir = path.join(__dirname, '..', 'public', folder);
    fs.mkdirSync(uploadDir, { recursive: true });

    const storage = multer.diskStorage({
        destination(req, file, cb) {
            cb(null, uploadDir);
        },
        filename(req, file, cb) {
            const ext = path.extname(file.originalname).toLowerCase();
            const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
            cb(null, `${prefix}-${uniqueSuffix}${ext}`);
        }
    });

    function fileFilter(req, file, cb) {
        if (!allowedMimeTypes.includes(file.mimetype)) {
            return cb(new Error('Nem engedélyezett fájlformátum'));
        }
        cb(null, true);
    }

    return multer({
        storage,
        fileFilter,
        limits: { fileSize: maxSize }
    });
}