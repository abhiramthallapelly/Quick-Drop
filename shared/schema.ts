import { pgTable, text, serial, integer, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const encryptionLogs = pgTable("encryption_logs", {
  id: serial("id").primaryKey(),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size").notNull(), // in bytes
  operation: varchar("operation", { length: 20 }).notNull(), // 'encrypt' | 'decrypt'
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertLogSchema = createInsertSchema(encryptionLogs).omit({ 
  id: true, 
  timestamp: true 
});

export type Log = typeof encryptionLogs.$inferSelect;
export type InsertLog = z.infer<typeof insertLogSchema>;
