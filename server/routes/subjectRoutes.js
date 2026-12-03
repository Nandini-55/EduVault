import express from 'express';
import { getSubjectById, getSubjects } from '../controllers/subjectController.js';

const router = express.Router();

router.get('/', getSubjects);
router.get('/:id', getSubjectById);

export default router;
