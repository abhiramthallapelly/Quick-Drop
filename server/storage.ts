import { db } from "./db";
import { encryptionLogs, type InsertLog, type Log } from "@shared/schema";
import { desc } from "drizzle-orm";

export interface IStorage {
  getLogs(): Promise<Log[]>;
  createLog(log: InsertLog): Promise<Log>;
}

export class DatabaseStorage implements IStorage {
  async getLogs(): Promise<Log[]> {
    return await db.select().from(encryptionLogs).orderBy(desc(encryptionLogs.timestamp));
  }

  async createLog(insertLog: InsertLog): Promise<Log> {
    const [log] = await db.insert(encryptionLogs).values(insertLog).returning();
    return log;
  }
}

export const storage = new DatabaseStorage();
