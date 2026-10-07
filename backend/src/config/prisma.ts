import { PrismaClient } from '@prisma/client';

// One Prisma client for the whole process. Creating a new client per request
// would exhaust the database connection pool.
export const prisma = new PrismaClient();
