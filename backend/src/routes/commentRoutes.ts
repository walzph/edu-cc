import { Router } from 'express';
import {
    createComment,
    getCommentsByResource,
    updateComment,
    deleteComment
} from '../controllers/commentController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

// Public routes
router.get('/resource/:resourceId', getCommentsByResource); // Get all comments for a resource

// Protected routes (require authentication)
router.post('/resource/:resourceId', authenticateToken, createComment); // Create a comment
router.put('/:id', authenticateToken, updateComment); // Update a comment
router.delete('/:id', authenticateToken, deleteComment); // Delete a comment

export default router;
