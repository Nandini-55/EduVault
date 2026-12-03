import express from 'express';
import {
  approveSubmission,
  createSubject,
  deleteSubject,
  getAdminDashboard,
  getAdminResources,
  getAdminSubmissions,
  getAdminUsers,
  rejectSubmission,
  toggleUserStatus,
  updateSubject,
} from '../controllers/adminController.js';
import { protect, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, requireAdmin);
router.get('/dashboard', getAdminDashboard);
router.get('/users', getAdminUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.get('/resources', getAdminResources);

router.get('/submissions', getAdminSubmissions);
router.patch('/submissions/:id/approve', approveSubmission);
router.patch('/submissions/:id/reject', rejectSubmission);

router.post('/subjects', createSubject);
router.put('/subjects/:id', updateSubject);
router.delete('/subjects/:id', deleteSubject);

export default router;
