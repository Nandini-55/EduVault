import express from 'express';
import { addBookmark, getBookmarks, removeBookmark } from '../controllers/bookmarkController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/', getBookmarks);
router.post('/:resourceId', addBookmark);
router.delete('/:resourceId', removeBookmark);

export default router;
