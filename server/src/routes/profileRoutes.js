import { Router } from 'express';
import multer from 'multer';
import {
  createProfile,
  updateProfile,
  getProfile,
  getProfileById,
  getRecommendedProfiles,
  searchProfiles,
  uploadPhoto,
  deleteAdditionalPhoto,
} from '../controllers/profileController.js';
import { protect } from '../middleware/auth.js';
import { validateProfileCreate, validateProfileUpdate } from '../middleware/validate.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // Leave room under Vercel's request body limit.
  fileFilter: (req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and WebP images are allowed'), false);
    }
  },
});

router.use(protect);

router.post('/', validateProfileCreate, createProfile);
router.put('/', validateProfileUpdate, updateProfile);
router.get('/me', getProfile);
router.get('/recommendations', getRecommendedProfiles);
router.get('/search', searchProfiles);
router.post('/upload-photo', upload.single('photo'), uploadPhoto);
router.delete('/additional-photos', deleteAdditionalPhoto);
router.get('/:id', getProfileById);

export default router;
