import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
    }
});

const filterFiles = (req, file, cb) => {
    // ⭐️ დიაგნოსტიკა: ეს გამოიტანს ზუსტ ტიპს ტერმინალში
    console.log("File detected:", file.originalname, "Mimetype:", file.mimetype);
    
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid file type: ${file.mimetype}.`), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: filterFiles,
    limits: { fileSize: 5 * 1024 * 1024 }
});

export const productUpload = upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'additional_images', maxCount: 10 }
]);