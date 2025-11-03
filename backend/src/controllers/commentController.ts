import { Request, Response } from 'express';
import { prisma } from '../config/database';

// Create a comment on a resource
export const createComment = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { resourceId } = req.params;
        const { content } = req.body;

        if (!content || content.trim().length === 0) {
            return res.status(400).json({ message: 'Comment content is required' });
        }

        // Verify resource exists and is published
        const resource = await prisma.resource.findUnique({
            where: { id: parseInt(resourceId) }
        });

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        if (!resource.isPublished) {
            return res.status(400).json({ message: 'Cannot comment on unpublished resources' });
        }

        // Create comment
        const comment = await prisma.comment.create({
            data: {
                content,
                resourceId: parseInt(resourceId),
                userId
            },
            include: {
                user: {
                    select: {
                        id: true,
                        displayName: true
                    }
                }
            }
        });

        res.status(201).json({
            message: 'Comment created successfully',
            comment
        });
    } catch (error) {
        console.error('Create comment error:', error);
        res.status(500).json({ message: 'Error creating comment', error });
    }
};

// Get all comments for a resource
export const getCommentsByResource = async (req: Request, res: Response) => {
    try {
        const { resourceId } = req.params;

        const comments = await prisma.comment.findMany({
            where: { resourceId: parseInt(resourceId) },
            include: {
                user: {
                    select: {
                        id: true,
                        displayName: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        res.status(200).json({ comments });
    } catch (error) {
        console.error('Get comments error:', error);
        res.status(500).json({ message: 'Error fetching comments', error });
    }
};

// Update a comment
export const updateComment = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;
        const { content } = req.body;

        if (!content || content.trim().length === 0) {
            return res.status(400).json({ message: 'Comment content is required' });
        }

        // Find comment
        const comment = await prisma.comment.findUnique({
            where: { id: parseInt(id) }
        });

        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        // Verify ownership
        if (comment.userId !== userId) {
            return res.status(403).json({ message: 'You can only update your own comments' });
        }

        // Update comment
        const updatedComment = await prisma.comment.update({
            where: { id: parseInt(id) },
            data: { content },
            include: {
                user: {
                    select: {
                        id: true,
                        displayName: true
                    }
                }
            }
        });

        res.status(200).json({
            message: 'Comment updated successfully',
            comment: updatedComment
        });
    } catch (error) {
        console.error('Update comment error:', error);
        res.status(500).json({ message: 'Error updating comment', error });
    }
};

// Delete a comment
export const deleteComment = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;

        // Find comment
        const comment = await prisma.comment.findUnique({
            where: { id: parseInt(id) }
        });

        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        // Verify ownership
        if (comment.userId !== userId) {
            return res.status(403).json({ message: 'You can only delete your own comments' });
        }

        // Delete comment
        await prisma.comment.delete({
            where: { id: parseInt(id) }
        });

        res.status(200).json({ message: 'Comment deleted successfully' });
    } catch (error) {
        console.error('Delete comment error:', error);
        res.status(500).json({ message: 'Error deleting comment', error });
    }
};
