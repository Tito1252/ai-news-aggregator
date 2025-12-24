import { PrismaClient } from "@prisma/client";
import { logger } from "../utils/logger";

export const prisma = new PrismaClient();

export async function connectDatabase(): Promise<void> {
	await prisma.$connect();
	logger.info("Database connected");
}

export async function disconnectDatabase(): Promise<void> {
	await prisma.$disconnect();
	logger.info("Database disconnected");
}

export async function testDatabaseConnection(): Promise<void> {
	await prisma.$connect();
	await prisma.$queryRaw`SELECT 1 as ok`;
	logger.info("Database connection test passed");
}
