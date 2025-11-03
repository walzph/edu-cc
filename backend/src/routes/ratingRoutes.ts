import { Router } from 'express';
import {
    rateResource,
    getUserRating,
    deleteRating,
    getResourceRatings
} from '../controllers/ratingController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

// Public routes
router.get('/resource/:resourceId', getResourceRatings); // Get average rating and distribution

// Protected routes (require authentication)
router.post('/resource/:resourceId', authenticateToken, rateResource); // Rate a resource
router.get('/resource/:resourceId/my-rating', authenticateToken, getUserRating); // Get user's rating
router.delete('/resource/:resourceId', authenticateToken, deleteRating); // Delete user's rating

export default router;
