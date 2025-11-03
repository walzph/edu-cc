import axios from 'axios';
import { Resource, User, Comment, Rating, Collection } from '../types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// ===== Auth API =====

export const authApi = {
    register: async (data: { email: string; password: string; displayName: string; school?: string; bio?: string }) => {
        const response = await api.post('/auth/register', data);
        return response.data;
    },

    login: async (email: string, password: string) => {
        const response = await api.post('/auth/login', { email, password });
        if (response.data.token) {
            localStorage.setItem('token', response.data.token);
        }
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('token');
        return api.post('/auth/logout');
    },

    getProfile: async () => {
        const response = await api.get('/auth/profile');
        return response.data;
    },

    updateProfile: async (data: { displayName: string; school?: string; bio?: string }) => {
        const response = await api.put('/auth/profile', data);
        return response.data;
    },
};

// ===== Resource API =====

export const resourceApi = {
    getAll: async (filters?: {
        subject?: string;
        gradeLevel?: string;
        materialType?: string;
        search?: string;
    }) => {
        const params = new URLSearchParams();
        if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
                if (value) params.append(key, value);
            });
        }
        const response = await api.get(`/resources?${params.toString()}`);
        return response.data;
    },

    getById: async (id: number) => {
        const response = await api.get(`/resources/${id}`);
        return response.data;
    },

    create: async (data: {
        title: string;
        description: string;
        fileUrl: string;
        materialType: string;
        subject: string;
        gradeLevel: string;
        keywords?: string[];
    }) => {
        const response = await api.post('/resources', data);
        return response.data;
    },

    update: async (id: number, data: Partial<Resource>) => {
        const response = await api.put(`/resources/${id}`, data);
        return response.data;
    },

    delete: async (id: number) => {
        const response = await api.delete(`/resources/${id}`);
        return response.data;
    },

    publish: async (id: number, confirmed: boolean) => {
        const response = await api.post(`/resources/${id}/publish`, { confirmed });
        return response.data;
    },

    getMyResources: async () => {
        const response = await api.get('/resources/my/resources');
        return response.data;
    },

    remix: async (id: number) => {
        const response = await api.post(`/resources/${id}/remix`);
        return response.data;
    },
};

// ===== Comment API =====

export const commentApi = {
    getByResource: async (resourceId: number) => {
        const response = await api.get(`/comments/resource/${resourceId}`);
        return response.data;
    },

    create: async (resourceId: number, content: string) => {
        const response = await api.post(`/comments/resource/${resourceId}`, { content });
        return response.data;
    },

    update: async (id: number, content: string) => {
        const response = await api.put(`/comments/${id}`, { content });
        return response.data;
    },

    delete: async (id: number) => {
        const response = await api.delete(`/comments/${id}`);
        return response.data;
    },
};

// ===== Rating API =====

export const ratingApi = {
    getByResource: async (resourceId: number) => {
        const response = await api.get(`/ratings/resource/${resourceId}`);
        return response.data;
    },

    rate: async (resourceId: number, stars: number) => {
        const response = await api.post(`/ratings/resource/${resourceId}`, { stars });
        return response.data;
    },

    getMyRating: async (resourceId: number) => {
        const response = await api.get(`/ratings/resource/${resourceId}/my-rating`);
        return response.data;
    },

    delete: async (resourceId: number) => {
        const response = await api.delete(`/ratings/resource/${resourceId}`);
        return response.data;
    },
};

// ===== Collection API =====

export const collectionApi = {
    getMy: async () => {
        const response = await api.get('/collections/my');
        return response.data;
    },

    getById: async (id: number) => {
        const response = await api.get(`/collections/${id}`);
        return response.data;
    },

    create: async (data: { name: string; description?: string; isPublic?: boolean }) => {
        const response = await api.post('/collections', data);
        return response.data;
    },

    update: async (id: number, data: { name?: string; description?: string; isPublic?: boolean }) => {
        const response = await api.put(`/collections/${id}`, data);
        return response.data;
    },

    delete: async (id: number) => {
        const response = await api.delete(`/collections/${id}`);
        return response.data;
    },

    addResource: async (collectionId: number, resourceId: number) => {
        const response = await api.post(`/collections/${collectionId}/resources`, { resourceId });
        return response.data;
    },

    removeResource: async (collectionId: number, resourceId: number) => {
        const response = await api.delete(`/collections/${collectionId}/resources/${resourceId}`);
        return response.data;
    },
};

// ===== Upload API =====

export const uploadApi = {
    uploadFile: async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await api.post('/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    deleteFile: async (filename: string) => {
        const response = await api.delete(`/upload/${filename}`);
        return response.data;
    },
};

export default api;
