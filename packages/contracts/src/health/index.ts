import { z } from 'zod';

export const HealthStatus = z.object({ isOk: z.boolean(), database: z.enum(['up', 'down']) });
export type HealthStatus = z.infer<typeof HealthStatus>;
