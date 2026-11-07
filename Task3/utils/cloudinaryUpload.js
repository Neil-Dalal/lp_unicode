import cloudinary from '../config/cloudinary.js';

//uploads one buffer via upload_stream and resolves with the secure url
//buffer comes from the multer
//stream function of nodejs & upload_stream of cloudinary
const uploadBuffer = (buffer, folder = 'auction-app') => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: folder, resource_type: 'image' },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve({ url: result.secure_url, publicId: result.public_id });
                }
            }
        );
        stream.end(buffer);
    });
};

//everything after /upload/ minus the version and the extension is the public_id
const publicIdFromUrl = (url) => {
    const afterUpload = url.split('/upload/')[1];
    if (!afterUpload) return null;
    const withoutVersion = afterUpload.replace(/^v\d+\//, '');
    return withoutVersion.replace(/\.[^.]+$/, '');
};

const destroyImage = async (url) => {
    const publicId = publicIdFromUrl(url);
    if (!publicId) return null;
    return cloudinary.uploader.destroy(publicId);
};

export { uploadBuffer, destroyImage, publicIdFromUrl };
