// This file exports TypeScript types and interfaces used throughout the backend, including User, Resource, and Collection types.

export interface User {
    id: number;
    email: string;
    password: string;
    displayName: string;
    school: string;
    bio?: string;
}

export interface Resource {
    id: number;
    title: string;
    description: string;
    authorId: number;
    fileUrl: string;
    materialType: string;
    subject: string;
    gradeLevel: string;
    isPublished: boolean;
    licenseInfo: string;
}

export interface Collection {
    id: number;
    name: string;
    description?: string;
    resources: Resource[];
}