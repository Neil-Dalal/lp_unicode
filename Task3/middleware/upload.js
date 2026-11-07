import multer from 'multer';

//memory storage keeps the file as a buffer in ram, nothing touches the disk
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 5
    },
    fileFilter: (req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowed.includes(file.mimetype)) {
            return cb(new Error("Only jpeg, png and webp images are allowed"));
        }
        cb(null, true);
    }
});

export default upload;
