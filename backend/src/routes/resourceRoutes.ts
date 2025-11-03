import { Router } from 'express';
import {
    getAllResources,
    getResourceById,
    createResource,
    updateResource,
    deleteResource,
    publishResource,
    getMyResources,
    remixResource
} from '../controllers/resourceController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

// Public routes
router.get('/', getAllResources); // Get all published resources with optional filtering
router.get('/:id', getResourceById); // Get a single resource by ID

// Protected routes (require authentication)
router.post('/', authenticateToken, createResource); // Create a new resource (draft)
router.get('/my/resources', authenticateToken, getMyResources); // Get user's own resources
router.put('/:id', authenticateToken, updateResource); // Update a resource
router.delete('/:id', authenticateToken, deleteResource); // Delete a resource
router.post('/:id/publish', authenticateToken, publishResource); // Publish a resource
router.post('/:id/remix', authenticateToken, remixResource); // Remix a resource

export default router;
