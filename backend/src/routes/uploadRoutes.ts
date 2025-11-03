import { Router } from 'express';
import { upload, uploadFile, deleteFile } from '../controllers/uploadController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

// Protected routes (require authentication)
router.post('/', authenticateToken, upload.single('file'), uploadFile); // Upload a file
router.delete('/:filename', authenticateToken, deleteFile); // Delete a file

export default router;
