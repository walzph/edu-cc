'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '../services/api';

const Header: React.FC = () => {
    const router = useRouter();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        setIsLoggedIn(!!token);
    }, []);

    const handleLogout = async () => {
        try {
            await authApi.logout();
            setIsLoggedIn(false);
            router.push('/');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return (
        <header className="bg-white shadow-sm border-b">
            <div className="max-w-6xl mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                    <Link href="/" className="text-2xl font-bold text-blue-600 hover:text-blue-700">
                        OER Platform
                    </Link>

                    <nav>
                        <ul className="flex items-center gap-6">
                            <li>
                                <Link href="/" className="text-gray-700 hover:text-blue-600">
                                    Browse Resources
                                </Link>
                            </li>
                            {isLoggedIn ? (
                                <>
                                    <li>
                                        <Link href="/resources/new" className="text-gray-700 hover:text-blue-600">
                                            Upload Resource
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/profile" className="text-gray-700 hover:text-blue-600">
                                            My Profile
                                        </Link>
                                    </li>
                                    <li>
                                        <button
                                            onClick={handleLogout}
                                            className="text-gray-700 hover:text-blue-600"
                                        >
                                            Logout
                                        </button>
                                    </li>
                                </>
                            ) : (
                                <>
                                    <li>
                                        <Link href="/login" className="text-gray-700 hover:text-blue-600">
                                            Login
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/register" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                                            Register
                                        </Link>
                                    </li>
                                </>
                            )}
                        </ul>
                    </nav>
                </div>
            </div>
        </header>
    );
};

export default Header;
