import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.logs.list.path, async (req, res) => {
    const logs = await storage.getLogs();
    res.json(logs);
  });

  app.post(api.logs.create.path, async (req, res) => {
    try {
      const input = api.logs.create.input.parse(req.body);
      const log = await storage.createLog(input);
      res.status(201).json(log);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      throw err;
    }
  });

  // Seed logs if empty
  const logs = await storage.getLogs();
  if (logs.length === 0) {
    await storage.createLog({
      fileName: "secret_document.pdf",
      fileSize: 1024 * 1024 * 2.5, // 2.5MB
      operation: "encrypt",
    });
    await storage.createLog({
      fileName: "backup_archive.zip.enc",
      fileSize: 1024 * 1024 * 150, // 150MB
      operation: "decrypt",
    });
  }

  return httpServer;
}
