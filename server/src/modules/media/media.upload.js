import multer from 'multer';
import { AppError } from '../../utils/AppError.js';

export const MAX_IMAGES = 10;
const MAX_FILE_MB = 10;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { files: MAX_IMAGES, fileSize: MAX_FILE_MB * 1024 * 1024 },
});

const MESSAGES = {
  LIMIT_FILE_SIZE: `Each photo must be ${MAX_FILE_MB} MB or smaller`,
  LIMIT_FILE_COUNT: `You can add up to ${MAX_IMAGES} photos`,
};

// Turns multer's own errors into 400s with a readable message.
const withFriendlyErrors = (middleware) => (req, res, next) => {
  middleware(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) return next(new AppError(400, MESSAGES[err.code] ?? 'Invalid upload'));
    next(err);
  });
};

export const uploadImages = withFriendlyErrors(upload.array('images')); // into req.files
export const uploadAvatar = withFriendlyErrors(upload.single('avatar')); // into req.file
