import { Request, Response } from 'express';
import { prisma } from '../config/database';

// Create a new collection
export const createCollection = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { name, description, isPublic } = req.body;

        if (!name || name.trim().length === 0) {
            return res.status(400).json({ message: 'Collection name is required' });
        }

        const collection = await prisma.collection.create({
            data: {
                name,
                description: description || null,
                isPublic: isPublic || false,
                userId
            }
        });

        res.status(201).json({
            message: 'Collection created successfully',
            collection
        });
    } catch (error) {
        console.error('Create collection error:', error);
        res.status(500).json({ message: 'Error creating collection', error });
    }
};

// Get all collections for the current user
export const getMyCollections = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;

        const collections = await prisma.collection.findMany({
            where: { userId },
            include: {
                _count: {
                    select: {
                        resources: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        res.status(200).json({ collections });
    } catch (error) {
        console.error('Get collections error:', error);
        res.status(500).json({ message: 'Error fetching collections', error });
    }
};

// Get a single collection by ID
export const getCollectionById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = (req as any).userId;

        const collection = await prisma.collection.findUnique({
            where: { id: parseInt(id) },
            include: {
                user: {
                    select: {
                        id: true,
                        displayName: true
                    }
                },
                resources: {
                    include: {
                        resource: {
                            include: {
                                author: {
                                    select: {
                                        id: true,
                                        displayName: true
                                    }
                                },
                                _count: {
                                    select: {
                                        comments: true,
                                        ratings: true
                                    }
                                }
                            }
                        }
                    },
                    orderBy: {
                        addedAt: 'desc'
                    }
                }
            }
        });

        if (!collection) {
            return res.status(404).json({ message: 'Collection not found' });
        }

        // Check access permissions
        if (!collection.isPublic && collection.userId !== userId) {
            return res.status(403).json({ message: 'You do not have access to this collection' });
        }

        res.status(200).json({ collection });
    } catch (error) {
        console.error('Get collection error:', error);
        res.status(500).json({ message: 'Error fetching collection', error });
    }
};

// Update a collection
export const updateCollection = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;
        const { name, description, isPublic } = req.body;

        // Find collection
        const collection = await prisma.collection.findUnique({
            where: { id: parseInt(id) }
        });

        if (!collection) {
            return res.status(404).json({ message: 'Collection not found' });
        }

        // Verify ownership
        if (collection.userId !== userId) {
            return res.status(403).json({ message: 'You can only update your own collections' });
        }

        // Update collection
        const updatedCollection = await prisma.collection.update({
            where: { id: parseInt(id) },
            data: {
                name: name || collection.name,
                description: description !== undefined ? description : collection.description,
                isPublic: isPublic !== undefined ? isPublic : collection.isPublic
            }
        });

        res.status(200).json({
            message: 'Collection updated successfully',
            collection: updatedCollection
        });
    } catch (error) {
        console.error('Update collection error:', error);
        res.status(500).json({ message: 'Error updating collection', error });
    }
};

// Delete a collection
export const deleteCollection = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;

        // Find collection
        const collection = await prisma.collection.findUnique({
            where: { id: parseInt(id) }
        });

        if (!collection) {
            return res.status(404).json({ message: 'Collection not found' });
        }

        // Verify ownership
        if (collection.userId !== userId) {
            return res.status(403).json({ message: 'You can only delete your own collections' });
        }

        // Delete collection (cascade will remove collection_resources)
        await prisma.collection.delete({
            where: { id: parseInt(id) }
        });

        res.status(200).json({ message: 'Collection deleted successfully' });
    } catch (error) {
        console.error('Delete collection error:', error);
        res.status(500).json({ message: 'Error deleting collection', error });
    }
};

// Add a resource to a collection
export const addResourceToCollection = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;
        const { resourceId } = req.body;

        if (!resourceId) {
            return res.status(400).json({ message: 'Resource ID is required' });
        }

        // Find collection
        const collection = await prisma.collection.findUnique({
            where: { id: parseInt(id) }
        });

        if (!collection) {
            return res.status(404).json({ message: 'Collection not found' });
        }

        // Verify ownership
        if (collection.userId !== userId) {
            return res.status(403).json({ message: 'You can only modify your own collections' });
        }

        // Verify resource exists and is published
        const resource = await prisma.resource.findUnique({
            where: { id: resourceId }
        });

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        if (!resource.isPublished) {
            return res.status(400).json({ message: 'Cannot add unpublished resources to collection' });
        }

        // Check if resource is already in collection
        const existing = await prisma.collectionResource.findUnique({
            where: {
                collectionId_resourceId: {
                    collectionId: parseInt(id),
                    resourceId
                }
            }
        });

        if (existing) {
            return res.status(400).json({ message: 'Resource is already in this collection' });
        }

        // Add resource to collection
        await prisma.collectionResource.create({
            data: {
                collectionId: parseInt(id),
                resourceId
            }
        });

        res.status(200).json({ message: 'Resource added to collection successfully' });
    } catch (error) {
        console.error('Add resource to collection error:', error);
        res.status(500).json({ message: 'Error adding resource to collection', error });
    }
};

// Remove a resource from a collection
export const removeResourceFromCollection = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id, resourceId } = req.params;

        // Find collection
        const collection = await prisma.collection.findUnique({
            where: { id: parseInt(id) }
        });

        if (!collection) {
            return res.status(404).json({ message: 'Collection not found' });
        }

        // Verify ownership
        if (collection.userId !== userId) {
            return res.status(403).json({ message: 'You can only modify your own collections' });
        }

        // Remove resource from collection
        await prisma.collectionResource.delete({
            where: {
                collectionId_resourceId: {
                    collectionId: parseInt(id),
                    resourceId: parseInt(resourceId)
                }
            }
        });

        res.status(200).json({ message: 'Resource removed from collection successfully' });
    } catch (error) {
        console.error('Remove resource from collection error:', error);
        res.status(500).json({ message: 'Error removing resource from collection', error });
    }
};
