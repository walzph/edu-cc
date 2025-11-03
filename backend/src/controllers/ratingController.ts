import { Request, Response } from 'express';
import { prisma } from '../config/database';

// Create or update a rating for a resource
export const rateResource = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { resourceId } = req.params;
        const { stars } = req.body;

        // Validate stars (must be 1-5)
        if (!stars || stars < 1 || stars > 5) {
            return res.status(400).json({ message: 'Rating must be between 1 and 5 stars' });
        }

        // Verify resource exists and is published
        const resource = await prisma.resource.findUnique({
            where: { id: parseInt(resourceId) }
        });

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        if (!resource.isPublished) {
            return res.status(400).json({ message: 'Cannot rate unpublished resources' });
        }

        // Cannot rate your own resource
        if (resource.authorId === userId) {
            return res.status(400).json({ message: 'You cannot rate your own resource' });
        }

        // Check if user already rated this resource
        const existingRating = await prisma.rating.findUnique({
            where: {
                resourceId_userId: {
                    resourceId: parseInt(resourceId),
                    userId
                }
            }
        });

        let rating;
        if (existingRating) {
            // Update existing rating
            rating = await prisma.rating.update({
                where: {
                    resourceId_userId: {
                        resourceId: parseInt(resourceId),
                        userId
                    }
                },
                data: { stars }
            });
        } else {
            // Create new rating
            rating = await prisma.rating.create({
                data: {
                    stars,
                    resourceId: parseInt(resourceId),
                    userId
                }
            });
        }

        res.status(200).json({
            message: existingRating ? 'Rating updated successfully' : 'Rating created successfully',
            rating
        });
    } catch (error) {
        console.error('Rate resource error:', error);
        res.status(500).json({ message: 'Error rating resource', error });
    }
};

// Get user's rating for a resource
export const getUserRating = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { resourceId } = req.params;

        const rating = await prisma.rating.findUnique({
            where: {
                resourceId_userId: {
                    resourceId: parseInt(resourceId),
                    userId
                }
            }
        });

        if (!rating) {
            return res.status(404).json({ message: 'No rating found' });
        }

        res.status(200).json({ rating });
    } catch (error) {
        console.error('Get rating error:', error);
        res.status(500).json({ message: 'Error fetching rating', error });
    }
};

// Delete a rating
export const deleteRating = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { resourceId } = req.params;

        // Find rating
        const rating = await prisma.rating.findUnique({
            where: {
                resourceId_userId: {
                    resourceId: parseInt(resourceId),
                    userId
                }
            }
        });

        if (!rating) {
            return res.status(404).json({ message: 'Rating not found' });
        }

        // Delete rating
        await prisma.rating.delete({
            where: {
                resourceId_userId: {
                    resourceId: parseInt(resourceId),
                    userId
                }
            }
        });

        res.status(200).json({ message: 'Rating deleted successfully' });
    } catch (error) {
        console.error('Delete rating error:', error);
        res.status(500).json({ message: 'Error deleting rating', error });
    }
};

// Get average rating and rating distribution for a resource
export const getResourceRatings = async (req: Request, res: Response) => {
    try {
        const { resourceId } = req.params;

        const ratings = await prisma.rating.findMany({
            where: { resourceId: parseInt(resourceId) },
            select: { stars: true }
        });

        if (ratings.length === 0) {
            return res.status(200).json({
                averageRating: 0,
                totalRatings: 0,
                distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
            });
        }

        // Calculate average
        const average = ratings.reduce((sum, r) => sum + r.stars, 0) / ratings.length;

        // Calculate distribution
        const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        ratings.forEach(r => {
            distribution[r.stars as keyof typeof distribution]++;
        });

        res.status(200).json({
            averageRating: average,
            totalRatings: ratings.length,
            distribution
        });
    } catch (error) {
        console.error('Get resource ratings error:', error);
        res.status(500).json({ message: 'Error fetching ratings', error });
    }
};
