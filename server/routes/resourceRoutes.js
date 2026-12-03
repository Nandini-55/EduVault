import express from 'express';
import {
  createResource,
  deleteResource,
  downloadResource,
  getFeaturedResources,
  getMySubmissions,
  getPublicStats,
  getResourceById,
  getResources,
  updateResource,
} from '../controllers/resourceController.js';
import { optionalAuth, protect } from '../middleware/authMiddleware.js';
import { uploadSingleMaterial } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getResources);
router.get('/featured', getFeaturedResources);
router.get('/stats', getPublicStats);
router.get('/my-submissions', protect, getMySubmissions);
router.get('/:id', optionalAuth, getResourceById);
router.get('/:id/download', optionalAuth, downloadResource);

router.post('/', protect, uploadSingleMaterial, createResource);
router.put('/:id', protect, uploadSingleMaterial, updateResource);
router.delete('/:id', protect, deleteResource);

export default router;
