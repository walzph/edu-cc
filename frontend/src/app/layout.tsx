import React from 'react';
import './globals.css';

export const metadata = {
    title: 'OER Platform - Open Educational Resources',
    description: 'Share and discover educational resources for teachers',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>
                {children}
            </body>
        </html>
    );
}
