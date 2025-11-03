import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { MaterialType, Subject, GradeLevel } from '@prisma/client';

// Get all published resources (with optional filtering)
export const getAllResources = async (req: Request, res: Response) => {
    try {
        const { subject, gradeLevel, materialType, search } = req.query;

        const where: any = { isPublished: true };

        if (subject) {
            where.subject = subject as Subject;
        }
        if (gradeLevel) {
            where.gradeLevel = gradeLevel as GradeLevel;
        }
        if (materialType) {
            where.materialType = materialType as MaterialType;
        }
        if (search) {
            where.OR = [
                { title: { contains: search as string, mode: 'insensitive' } },
                { description: { contains: search as string, mode: 'insensitive' } }
            ];
        }

        const resources = await prisma.resource.findMany({
            where,
            include: {
                author: {
                    select: {
                        id: true,
                        displayName: true,
                        school: true
                    }
                },
                _count: {
                    select: {
                        comments: true,
                        ratings: true
                    }
                },
                ratings: {
                    select: {
                        stars: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        // Calculate average rating for each resource
        const resourcesWithRatings = resources.map(resource => {
            const avgRating = resource.ratings.length > 0
                ? resource.ratings.reduce((sum, r) => sum + r.stars, 0) / resource.ratings.length
                : 0;

            const { ratings, ...resourceWithoutRatings } = resource;
            return {
                ...resourceWithoutRatings,
                averageRating: avgRating
            };
        });

        res.status(200).json({ resources: resourcesWithRatings });
    } catch (error) {
        console.error('Get resources error:', error);
        res.status(500).json({ message: 'Error fetching resources', error });
    }
};

// Get a single resource by ID
export const getResourceById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const resource = await prisma.resource.findUnique({
            where: { id: parseInt(id) },
            include: {
                author: {
                    select: {
                        id: true,
                        displayName: true,
                        school: true,
                        bio: true
                    }
                },
                comments: {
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
                },
                ratings: {
                    select: {
                        stars: true,
                        userId: true
                    }
                },
                remixedFrom: {
                    select: {
                        id: true,
                        title: true,
                        author: {
                            select: {
                                displayName: true
                            }
                        }
                    }
                },
                _count: {
                    select: {
                        remixes: true
                    }
                }
            }
        });

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        // Calculate average rating
        const avgRating = resource.ratings.length > 0
            ? resource.ratings.reduce((sum, r) => sum + r.stars, 0) / resource.ratings.length
            : 0;

        res.status(200).json({
            resource: {
                ...resource,
                averageRating: avgRating
            }
        });
    } catch (error) {
        console.error('Get resource error:', error);
        res.status(500).json({ message: 'Error fetching resource', error });
    }
};

// Create a new resource (draft)
export const createResource = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const {
            title,
            description,
            fileUrl,
            materialType,
            subject,
            gradeLevel,
            keywords
        } = req.body;

        // Create resource as draft (isPublished = false)
        const resource = await prisma.resource.create({
            data: {
                title,
                description,
                fileUrl,
                materialType: materialType as MaterialType,
                subject: subject as Subject,
                gradeLevel: gradeLevel as GradeLevel,
                keywords: keywords || [],
                authorId: userId,
                isPublished: false,
                licenseInfo: 'CC BY-SA 4.0' // Hard-coded OER license
            },
            include: {
                author: {
                    select: {
                        id: true,
                        displayName: true,
                        school: true
                    }
                }
            }
        });

        res.status(201).json({
            message: 'Resource created as draft',
            resource
        });
    } catch (error) {
        console.error('Create resource error:', error);
        res.status(500).json({ message: 'Error creating resource', error });
    }
};

// Publish a resource (requires confirmation)
export const publishResource = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;
        const { confirmed } = req.body;

        if (!confirmed) {
            return res.status(400).json({
                message: 'You must confirm that you agree to license this work under CC BY-SA 4.0'
            });
        }

        // Find the resource
        const resource = await prisma.resource.findUnique({
            where: { id: parseInt(id) }
        });

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        // Verify ownership
        if (resource.authorId !== userId) {
            return res.status(403).json({ message: 'You can only publish your own resources' });
        }

        // Check if already published
        if (resource.isPublished) {
            return res.status(400).json({ message: 'Resource is already published' });
        }

        // Publish the resource
        const publishedResource = await prisma.resource.update({
            where: { id: parseInt(id) },
            data: { isPublished: true },
            include: {
                author: {
                    select: {
                        id: true,
                        displayName: true,
                        school: true
                    }
                }
            }
        });

        res.status(200).json({
            message: 'Resource published successfully under CC BY-SA 4.0 license',
            resource: publishedResource
        });
    } catch (error) {
        console.error('Publish resource error:', error);
        res.status(500).json({ message: 'Error publishing resource', error });
    }
};

// Update a resource
export const updateResource = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;
        const {
            title,
            description,
            fileUrl,
            materialType,
            subject,
            gradeLevel,
            keywords
        } = req.body;

        // Find the resource
        const resource = await prisma.resource.findUnique({
            where: { id: parseInt(id) }
        });

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        // Verify ownership
        if (resource.authorId !== userId) {
            return res.status(403).json({ message: 'You can only update your own resources' });
        }

        // Update the resource
        const updatedResource = await prisma.resource.update({
            where: { id: parseInt(id) },
            data: {
                title,
                description,
                fileUrl,
                materialType: materialType as MaterialType,
                subject: subject as Subject,
                gradeLevel: gradeLevel as GradeLevel,
                keywords: keywords || resource.keywords
            },
            include: {
                author: {
                    select: {
                        id: true,
                        displayName: true,
                        school: true
                    }
                }
            }
        });

        res.status(200).json({
            message: 'Resource updated successfully',
            resource: updatedResource
        });
    } catch (error) {
        console.error('Update resource error:', error);
        res.status(500).json({ message: 'Error updating resource', error });
    }
};

// Delete a resource
export const deleteResource = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;

        // Find the resource
        const resource = await prisma.resource.findUnique({
            where: { id: parseInt(id) }
        });

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        // Verify ownership
        if (resource.authorId !== userId) {
            return res.status(403).json({ message: 'You can only delete your own resources' });
        }

        // Delete the resource
        await prisma.resource.delete({
            where: { id: parseInt(id) }
        });

        res.status(200).json({ message: 'Resource deleted successfully' });
    } catch (error) {
        console.error('Delete resource error:', error);
        res.status(500).json({ message: 'Error deleting resource', error });
    }
};

// Get user's own resources (both published and drafts)
export const getMyResources = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;

        const resources = await prisma.resource.findMany({
            where: { authorId: userId },
            include: {
                _count: {
                    select: {
                        comments: true,
                        ratings: true
                    }
                },
                ratings: {
                    select: {
                        stars: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        // Calculate average rating for each resource
        const resourcesWithRatings = resources.map(resource => {
            const avgRating = resource.ratings.length > 0
                ? resource.ratings.reduce((sum, r) => sum + r.stars, 0) / resource.ratings.length
                : 0;

            const { ratings, ...resourceWithoutRatings } = resource;
            return {
                ...resourceWithoutRatings,
                averageRating: avgRating
            };
        });

        res.status(200).json({ resources: resourcesWithRatings });
    } catch (error) {
        console.error('Get my resources error:', error);
        res.status(500).json({ message: 'Error fetching your resources', error });
    }
};

// Remix a resource
export const remixResource = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;

        // Find the original resource
        const originalResource = await prisma.resource.findUnique({
            where: { id: parseInt(id) },
            include: {
                author: {
                    select: {
                        displayName: true
                    }
                }
            }
        });

        if (!originalResource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        if (!originalResource.isPublished) {
            return res.status(400).json({ message: 'Cannot remix unpublished resources' });
        }

        // Create a new resource based on the original
        const remixedResource = await prisma.resource.create({
            data: {
                title: `Remix: ${originalResource.title}`,
                description: `Remix of '${originalResource.title}' by ${originalResource.author.displayName}.\n\nOriginal description:\n${originalResource.description}`,
                fileUrl: originalResource.fileUrl,
                materialType: originalResource.materialType,
                subject: originalResource.subject,
                gradeLevel: originalResource.gradeLevel,
                keywords: originalResource.keywords,
                authorId: userId,
                isPublished: false, // Remixes start as drafts
                licenseInfo: 'CC BY-SA 4.0',
                remixedFromId: originalResource.id
            },
            include: {
                author: {
                    select: {
                        id: true,
                        displayName: true,
                        school: true
                    }
                },
                remixedFrom: {
                    select: {
                        id: true,
                        title: true,
                        author: {
                            select: {
                                displayName: true
                            }
                        }
                    }
                }
            }
        });

        res.status(201).json({
            message: 'Resource remixed successfully',
            resource: remixedResource
        });
    } catch (error) {
        console.error('Remix resource error:', error);
        res.status(500).json({ message: 'Error remixing resource', error });
    }
};
