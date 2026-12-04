// Egy kép feltöltése egy mezőből 
import multer from 'multer';
import { createMulterConfig } from './multerConfig.js';

export function singleUpload(fieldName, options = {}) {
    const upload = createMulterConfig(options);

    return function (req, res, next) {
        upload.single(fieldName)(req, res, function (err) {
            if (err instanceof multer.MulterError) {
                let message;
                switch (err.code) {
                    case 'LIMIT_FILE_SIZE':
                        message = 'A fájl mérete túl nagy';
                        break;
                    case 'LIMIT_FILE_COUNT':
                        message = 'Túl sok fájl van kiválasztva';
                        break;
                    case 'LIMIT_UNEXPECTED_FILE':
                        message = 'Túl sok fájl van kiválasztva vagy rossz a mezőnév';
                        break;
                    default:
                        message = `Érvénytelen fájlfeltöltés (${err.code})`;
                        break;
                }

                return res.status(400).json({
                    error: message,
                    code: err.code
                });

            }

            if (err) {
                return res.status(400).json({
                    error: err.message || 'Hiba a fájl feltöltése közben'
                });
            }

            return next();
        });
    };
}

/* Használat:
router.post(
    '/reg',
    singleUpload('profilkep', {
        folder: 'images',
        prefix: 'profil',
        maxSize: 2 * 1024 * 1024,
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp']
    }),
    userController.create
);
*/
