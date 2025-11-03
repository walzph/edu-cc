'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi, resourceApi, collectionApi } from '../../services/api';
import { User, Resource, Collection } from '../../types';

export default function ProfilePage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [myResources, setMyResources] = useState<Resource[]>([]);
    const [collections, setCollections] = useState<Collection[]>([]);
    const [activeTab, setActiveTab] = useState<'resources' | 'collections' | 'profile'>('resources');
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        displayName: '',
        school: '',
        bio: ''
    });

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        fetchProfile();
        fetchMyResources();
        fetchCollections();
    }, []);

    const fetchProfile = async () => {
        try {
            const result = await authApi.getProfile();
            setUser(result.user);
            setEditForm({
                displayName: result.user.displayName,
                school: result.user.school || '',
                bio: result.user.bio || ''
            });
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMyResources = async () => {
        try {
            const result = await resourceApi.getMyResources();
            setMyResources(result.resources);
        } catch (error) {
            console.error('Error fetching resources:', error);
        }
    };

    const fetchCollections = async () => {
        try {
            const result = await collectionApi.getMy();
            setCollections(result.collections);
        } catch (error) {
            console.error('Error fetching collections:', error);
        }
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await authApi.updateProfile(editForm);
            fetchProfile();
            setIsEditing(false);
            alert('Profile updated successfully!');
        } catch (error) {
            console.error('Update profile error:', error);
            alert('Failed to update profile');
        }
    };

    const handleDeleteResource = async (id: number) => {
        if (!confirm('Are you sure you want to delete this resource?')) return;

        try {
            await resourceApi.delete(id);
            fetchMyResources();
            alert('Resource deleted successfully');
        } catch (error) {
            console.error('Delete resource error:', error);
            alert('Failed to delete resource');
        }
    };

    const handleCreateCollection = async () => {
        const name = prompt('Enter collection name:');
        if (!name) return;

        try {
            await collectionApi.create({ name, isPublic: false });
            fetchCollections();
            alert('Collection created successfully');
        } catch (error) {
            console.error('Create collection error:', error);
            alert('Failed to create collection');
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

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-6xl mx-auto px-4">
                    <p>Please log in to view your profile</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-6xl mx-auto px-4">
                <h1 className="text-3xl font-bold mb-8">My Profile</h1>

                {/* Tabs */}
                <div className="flex gap-4 mb-6 border-b">
                    <button
                        onClick={() => setActiveTab('resources')}
                        className={`pb-2 px-4 ${
                            activeTab === 'resources'
                                ? 'border-b-2 border-blue-600 text-blue-600 font-semibold'
                                : 'text-gray-600'
                        }`}
                    >
                        My Resources ({myResources.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('collections')}
                        className={`pb-2 px-4 ${
                            activeTab === 'collections'
                                ? 'border-b-2 border-blue-600 text-blue-600 font-semibold'
                                : 'text-gray-600'
                        }`}
                    >
                        Collections ({collections.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('profile')}
                        className={`pb-2 px-4 ${
                            activeTab === 'profile'
                                ? 'border-b-2 border-blue-600 text-blue-600 font-semibold'
                                : 'text-gray-600'
                        }`}
                    >
                        Profile Settings
                    </button>
                </div>

                {/* My Resources Tab */}
                {activeTab === 'resources' && (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-semibold">My Resources</h2>
                            <button
                                onClick={() => router.push('/resources/new')}
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                            >
                                Upload New Resource
                            </button>
                        </div>

                        {myResources.length === 0 ? (
                            <div className="bg-white rounded-lg shadow p-8 text-center">
                                <p className="text-gray-600 mb-4">You haven't uploaded any resources yet</p>
                                <button
                                    onClick={() => router.push('/resources/new')}
                                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                                >
                                    Upload Your First Resource
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {myResources.map((resource) => (
                                    <div key={resource.id} className="bg-white rounded-lg shadow p-6">
                                        <div className="flex justify-between items-start mb-3">
                                            <h3 className="text-lg font-semibold flex-1">{resource.title}</h3>
                                            {!resource.isPublished && (
                                                <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs">
                                                    Draft
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                            {resource.description}
                                        </p>
                                        <div className="flex gap-2 mb-3">
                                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                                                {resource.materialType}
                                            </span>
                                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                                                {resource.subject}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
                                            <div className="flex items-center gap-3">
                                                <span>{resource.averageRating?.toFixed(1) || 'No'} rating</span>
                                                <span>{resource._count?.comments || 0} comments</span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => router.push(`/resources/${resource.id}`)}
                                                className="flex-1 border border-blue-600 text-blue-600 px-3 py-1 rounded hover:bg-blue-50"
                                            >
                                                View
                                            </button>
                                            {!resource.isPublished && (
                                                <button
                                                    onClick={() => router.push(`/resources/new?id=${resource.id}`)}
                                                    className="flex-1 border border-green-600 text-green-600 px-3 py-1 rounded hover:bg-green-50"
                                                >
                                                    Publish
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDeleteResource(resource.id)}
                                                className="border border-red-600 text-red-600 px-3 py-1 rounded hover:bg-red-50"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Collections Tab */}
                {activeTab === 'collections' && (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-semibold">My Collections</h2>
                            <button
                                onClick={handleCreateCollection}
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                            >
                                Create Collection
                            </button>
                        </div>

                        {collections.length === 0 ? (
                            <div className="bg-white rounded-lg shadow p-8 text-center">
                                <p className="text-gray-600 mb-4">You haven't created any collections yet</p>
                                <button
                                    onClick={handleCreateCollection}
                                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                                >
                                    Create Your First Collection
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {collections.map((collection) => (
                                    <div
                                        key={collection.id}
                                        onClick={() => router.push(`/collections/${collection.id}`)}
                                        className="bg-white rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow"
                                    >
                                        <h3 className="text-lg font-semibold mb-2">{collection.name}</h3>
                                        {collection.description && (
                                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                                {collection.description}
                                            </p>
                                        )}
                                        <div className="text-sm text-gray-600">
                                            {collection._count?.resources || 0} resources
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Profile Settings Tab */}
                {activeTab === 'profile' && (
                    <div className="bg-white rounded-lg shadow p-6 max-w-2xl">
                        <h2 className="text-2xl font-semibold mb-6">Profile Settings</h2>

                        {!isEditing ? (
                            <div>
                                <dl className="space-y-4">
                                    <div>
                                        <dt className="font-semibold text-gray-700">Display Name</dt>
                                        <dd className="text-gray-900">{user.displayName}</dd>
                                    </div>
                                    <div>
                                        <dt className="font-semibold text-gray-700">Email</dt>
                                        <dd className="text-gray-900">{user.email}</dd>
                                    </div>
                                    <div>
                                        <dt className="font-semibold text-gray-700">School</dt>
                                        <dd className="text-gray-900">{user.school || 'Not specified'}</dd>
                                    </div>
                                    <div>
                                        <dt className="font-semibold text-gray-700">Bio</dt>
                                        <dd className="text-gray-900">{user.bio || 'Not specified'}</dd>
                                    </div>
                                </dl>
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="mt-6 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                                >
                                    Edit Profile
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleUpdateProfile} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Display Name</label>
                                    <input
                                        type="text"
                                        value={editForm.displayName}
                                        onChange={(e) => setEditForm({ ...editForm, displayName: e.target.value })}
                                        className="w-full border rounded px-3 py-2"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">School</label>
                                    <input
                                        type="text"
                                        value={editForm.school}
                                        onChange={(e) => setEditForm({ ...editForm, school: e.target.value })}
                                        className="w-full border rounded px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Bio</label>
                                    <textarea
                                        value={editForm.bio}
                                        onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                                        className="w-full border rounded px-3 py-2 h-24"
                                    />
                                </div>
                                <div className="flex gap-4">
                                    <button
                                        type="submit"
                                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                                    >
                                        Save Changes
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsEditing(false)}
                                        className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
