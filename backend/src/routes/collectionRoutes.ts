import { Router } from 'express';
import {
    createCollection,
    getMyCollections,
    getCollectionById,
    updateCollection,
    deleteCollection,
    addResourceToCollection,
    removeResourceFromCollection
} from '../controllers/collectionController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

// All collection routes require authentication
router.post('/', authenticateToken, createCollection); // Create a collection
router.get('/my', authenticateToken, getMyCollections); // Get user's collections
router.get('/:id', authenticateToken, getCollectionById); // Get a collection by ID
router.put('/:id', authenticateToken, updateCollection); // Update a collection
router.delete('/:id', authenticateToken, deleteCollection); // Delete a collection
router.post('/:id/resources', authenticateToken, addResourceToCollection); // Add resource to collection
router.delete('/:id/resources/:resourceId', authenticateToken, removeResourceFromCollection); // Remove resource from collection

export default router;
