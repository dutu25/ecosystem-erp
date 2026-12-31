import { z } from 'zod';
import { RoleEnum } from './role.js';

export const JwtPayloadSchema = z.object({
  sub: z.string(), // User ID
  email: z.string().email(),
  role: RoleEnum,
  permissions: z.array(z.string()).optional(),
  iat: z.number().optional(),
  exp: z.number().optional(),
});

export type JwtPayload = z.infer<typeof JwtPayloadSchema>;
