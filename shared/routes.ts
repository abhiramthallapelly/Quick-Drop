import { z } from 'zod';
import { insertLogSchema, encryptionLogs } from './schema';

export const api = {
  logs: {
    list: {
      method: 'GET' as const,
      path: '/api/logs',
      responses: {
        200: z.array(z.custom<typeof encryptionLogs.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/logs',
      input: insertLogSchema,
      responses: {
        201: z.custom<typeof encryptionLogs.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
  },
};
