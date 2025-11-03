import { PrismaClient } from '@prisma/client';

// Initialize Prisma Client
const prisma = new PrismaClient({
    log: ['query', 'error', 'warn'],
});

// Connect to database
const connectToDatabase = async () => {
    try {
        await prisma.$connect();
        console.log('Connected to the PostgreSQL database successfully.');
    } catch (error) {
        console.error('Error connecting to the database:', error);
        process.exit(1);
    }
};

// Disconnect from database (useful for cleanup)
const disconnectFromDatabase = async () => {
    await prisma.$disconnect();
};

export { prisma, connectToDatabase, disconnectFromDatabase };