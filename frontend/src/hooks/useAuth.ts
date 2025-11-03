import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { User } from '../types';

const useAuth = () => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await api.get('/auth/me');
                setUser(response.data);
            } catch (err) {
                setError('Failed to fetch user');
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    const login = async (email: string, password: string) => {
        try {
            const response = await api.post('/auth/login', { email, password });
            setUser(response.data);
        } catch (err) {
            setError('Login failed');
        }
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
            setUser(null);
        } catch (err) {
            setError('Logout failed');
        }
    };

    const register = async (userData: Omit<User, 'id'>) => {
        try {
            const response = await api.post('/auth/register', userData);
            setUser(response.data);
        } catch (err) {
            setError('Registration failed');
        }
    };

    return { user, loading, error, login, logout, register };
};

export default useAuth;