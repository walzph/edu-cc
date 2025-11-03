// TypeScript types and interfaces used throughout the frontend

export interface User {
    id: number;
    email: string;
    displayName: string;
    school?: string;
    bio?: string;
    createdAt?: string;
}

export enum MaterialType {
    Worksheet = 'Worksheet',
    Video = 'Video',
    LessonPlan = 'LessonPlan',
    Module = 'Module'
}

export enum Subject {
    Mathematics = 'Mathematics',
    German = 'German',
    English = 'English',
    Physics = 'Physics',
    Chemistry = 'Chemistry',
    Biology = 'Biology',
    History = 'History',
    Geography = 'Geography',
    Art = 'Art',
    Music = 'Music',
    Sports = 'Sports',
    Ethics = 'Ethics',
    ComputerScience = 'ComputerScience',
    Other = 'Other'
}

export enum GradeLevel {
    Grade1 = 'Grade1',
    Grade2 = 'Grade2',
    Grade3 = 'Grade3',
    Grade4 = 'Grade4',
    Grade5 = 'Grade5',
    Grade6 = 'Grade6',
    Grade7 = 'Grade7',
    Grade8 = 'Grade8',
    Grade9 = 'Grade9',
    Grade10 = 'Grade10',
    Grade11 = 'Grade11',
    Grade12 = 'Grade12',
    Grade13 = 'Grade13',
    All = 'All'
}

export interface Resource {
    id: number;
    title: string;
    description: string;
    fileUrl: string;
    materialType: MaterialType;
    subject: Subject;
    gradeLevel: GradeLevel;
    isPublished: boolean;
    licenseInfo: string;
    keywords: string[];
    authorId: number;
    author?: {
        id: number;
        displayName: string;
        school?: string;
        bio?: string;
    };
    averageRating?: number;
    _count?: {
        comments: number;
        ratings: number;
        remixes?: number;
    };
    remixedFrom?: {
        id: number;
        title: string;
        author: {
            displayName: string;
        };
    };
    createdAt?: string;
    updatedAt?: string;
}

export interface Comment {
    id: number;
    content: string;
    resourceId: number;
    userId: number;
    user: {
        id: number;
        displayName: string;
    };
    createdAt: string;
    updatedAt: string;
}

export interface Rating {
    id: number;
    stars: number;
    resourceId: number;
    userId: number;
    createdAt: string;
}

export interface Collection {
    id: number;
    name: string;
    description?: string;
    isPublic: boolean;
    userId: number;
    user?: {
        id: number;
        displayName: string;
    };
    resources?: {
        resource: Resource;
        addedAt: string;
    }[];
    _count?: {
        resources: number;
    };
    createdAt?: string;
    updatedAt?: string;
}

export interface AuthResponse {
    message: string;
    token?: string;
    user?: User;
}

export interface ApiResponse<T> {
    message?: string;
    data?: T;
    error?: string;
}
