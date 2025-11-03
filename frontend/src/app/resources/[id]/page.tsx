'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { resourceApi, commentApi, ratingApi } from '../../../services/api';
import { Resource, Comment } from '../../../types';

export default function ResourceDetailPage() {
    const router = useRouter();
    const params = useParams();
    const resourceId = parseInt(params.id as string);

    const [resource, setResource] = useState<Resource | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState('');
    const [userRating, setUserRating] = useState<number>(0);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        setIsAuthenticated(!!token);
        fetchResource();
        fetchComments();
        if (token) {
            fetchUserRating();
        }
    }, [resourceId]);

    const fetchResource = async () => {
        try {
            const result = await resourceApi.getById(resourceId);
            setResource(result.resource);
        } catch (error) {
            console.error('Error fetching resource:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchComments = async () => {
        try {
            const result = await commentApi.getByResource(resourceId);
            setComments(result.comments);
        } catch (error) {
            console.error('Error fetching comments:', error);
        }
    };

    const fetchUserRating = async () => {
        try {
            const result = await ratingApi.getMyRating(resourceId);
            setUserRating(result.rating.stars);
        } catch (error) {
            // User hasn't rated yet
        }
    };

    const handleRate = async (stars: number) => {
        if (!isAuthenticated) {
            alert('Please login to rate resources');
            return;
        }

        try {
            await ratingApi.rate(resourceId, stars);
            setUserRating(stars);
            fetchResource(); // Refresh to get updated average rating
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to rate resource');
        }
    };

    const handleAddComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isAuthenticated) {
            alert('Please login to comment');
            return;
        }

        try {
            await commentApi.create(resourceId, newComment);
            setNewComment('');
            fetchComments();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to add comment');
        }
    };

    const handleRemix = async () => {
        if (!isAuthenticated) {
            alert('Please login to remix resources');
            return;
        }

        try {
            const result = await resourceApi.remix(resourceId);
            alert('Resource remixed successfully! Redirecting to your draft...');
            router.push(`/resources/${result.resource.id}`);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to remix resource');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-6xl mx-auto px-4">
                    <p>Loading...</p>
                </div>
            </div>
        );
    }

    if (!resource) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-6xl mx-auto px-4">
                    <p>Resource not found</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-6xl mx-auto px-4">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2">
                        {/* Resource Header */}
                        <div className="bg-white rounded-lg shadow p-6 mb-6">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <h1 className="text-3xl font-bold mb-2">{resource.title}</h1>
                                    <div className="flex items-center gap-4 text-sm text-gray-600">
                                        <span>By {resource.author?.displayName}</span>
                                        {resource.author?.school && <span>• {resource.author.school}</span>}
                                    </div>
                                </div>
                                {!resource.isPublished && (
                                    <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded text-sm">
                                        Draft
                                    </span>
                                )}
                            </div>

                            {/* Metadata Badges */}
                            <div className="flex flex-wrap gap-2 mb-4">
                                <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                                    {resource.materialType}
                                </span>
                                <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                                    {resource.subject}
                                </span>
                                <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">
                                    {resource.gradeLevel}
                                </span>
                            </div>

                            {/* Rating Display */}
                            <div className="flex items-center gap-4 mb-4 pb-4 border-b">
                                <div className="flex items-center">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <svg
                                            key={star}
                                            className={`w-5 h-5 ${
                                                star <= (resource.averageRating || 0)
                                                    ? 'text-yellow-400'
                                                    : 'text-gray-300'
                                            }`}
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                    ))}
                                    <span className="ml-2 text-sm text-gray-600">
                                        {resource.averageRating?.toFixed(1) || 'No ratings yet'}
                                    </span>
                                </div>
                                <span className="text-sm text-gray-600">
                                    {resource._count?.comments || 0} comments
                                </span>
                            </div>

                            {/* Description */}
                            <div className="prose max-w-none mb-6">
                                <h2 className="text-xl font-semibold mb-2">Description</h2>
                                <p className="whitespace-pre-wrap">{resource.description}</p>
                            </div>

                            {/* Remix Info */}
                            {resource.remixedFrom && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                                    <p className="text-sm text-blue-900">
                                        This is a remix of{' '}
                                        <a
                                            href={`/resources/${resource.remixedFrom.id}`}
                                            className="font-semibold underline"
                                        >
                                            {resource.remixedFrom.title}
                                        </a>{' '}
                                        by {resource.remixedFrom.author.displayName}
                                    </p>
                                </div>
                            )}

                            {/* License Info */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h3 className="font-semibold mb-2">License</h3>
                                <p className="text-sm text-gray-700">
                                    {resource.licenseInfo} - This resource is free to share and adapt with attribution.
                                </p>
                            </div>
                        </div>

                        {/* Rate This Resource */}
                        {isAuthenticated && resource.isPublished && (
                            <div className="bg-white rounded-lg shadow p-6 mb-6">
                                <h2 className="text-xl font-semibold mb-4">Rate This Resource</h2>
                                <div className="flex items-center gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            onClick={() => handleRate(star)}
                                            className="focus:outline-none"
                                        >
                                            <svg
                                                className={`w-8 h-8 ${
                                                    star <= userRating ? 'text-yellow-400' : 'text-gray-300'
                                                } hover:text-yellow-400 transition-colors`}
                                                fill="currentColor"
                                                viewBox="0 0 20 20"
                                            >
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                            </svg>
                                        </button>
                                    ))}
                                    {userRating > 0 && (
                                        <span className="ml-2 text-sm text-gray-600">
                                            Your rating: {userRating} stars
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Comments Section */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-xl font-semibold mb-4">
                                Comments ({comments.length})
                            </h2>

                            {/* Add Comment Form */}
                            {isAuthenticated && resource.isPublished && (
                                <form onSubmit={handleAddComment} className="mb-6">
                                    <textarea
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        placeholder="Add a comment..."
                                        className="w-full border rounded px-3 py-2 mb-2 h-24"
                                        required
                                    />
                                    <button
                                        type="submit"
                                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                                    >
                                        Post Comment
                                    </button>
                                </form>
                            )}

                            {/* Comments List */}
                            <div className="space-y-4">
                                {comments.length === 0 ? (
                                    <p className="text-gray-500">No comments yet. Be the first to comment!</p>
                                ) : (
                                    comments.map((comment) => (
                                        <div key={comment.id} className="border-b pb-4">
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="font-semibold">
                                                    {comment.user.displayName}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {new Date(comment.createdAt).toLocaleDateString()}
                                                </div>
                                            </div>
                                            <p className="text-gray-700">{comment.content}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        {/* Download & Remix Actions */}
                        {resource.isPublished && (
                            <div className="bg-white rounded-lg shadow p-6 mb-6">
                                <h3 className="font-semibold mb-4">Actions</h3>
                                <div className="space-y-3">
                                    <a
                                        href={`http://localhost:5000${resource.fileUrl}`}
                                        download
                                        className="block w-full bg-blue-600 text-white text-center px-4 py-2 rounded hover:bg-blue-700"
                                    >
                                        Download Resource
                                    </a>
                                    {isAuthenticated && (
                                        <button
                                            onClick={handleRemix}
                                            className="block w-full bg-green-600 text-white text-center px-4 py-2 rounded hover:bg-green-700"
                                        >
                                            Remix This Resource
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Author Info */}
                        {resource.author && (
                            <div className="bg-white rounded-lg shadow p-6">
                                <h3 className="font-semibold mb-3">About the Author</h3>
                                <p className="font-medium mb-1">{resource.author.displayName}</p>
                                {resource.author.school && (
                                    <p className="text-sm text-gray-600 mb-2">{resource.author.school}</p>
                                )}
                                {resource.author.bio && (
                                    <p className="text-sm text-gray-700 mt-3">{resource.author.bio}</p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
