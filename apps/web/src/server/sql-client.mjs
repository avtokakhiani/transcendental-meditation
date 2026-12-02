import process from 'node:process';
import { PrismaMssql } from '@prisma/adapter-mssql';
import { PrismaClient } from '../generated/prisma/client.ts';
import { sqlConfig } from './sql-config.mjs';

/** Shared initialization for runtime, recovery tools and isolated test clients.
 * @param {{url?: string, log?: never[]}} [options]
 */
export function createPrismaClient({ url = process.env.DATABASE_URL } = {}) {
  return new PrismaClient({ adapter: new PrismaMssql(sqlConfig(url)), log: [] });
}
