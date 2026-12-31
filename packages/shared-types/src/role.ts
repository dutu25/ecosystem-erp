import { z } from 'zod';

export const RoleEnum = z.enum([
  'ADMIN',
  'MANAGER',
  'ACCOUNTANT',
  'HR',
  'EMPLOYEE',
  'GUEST',
]);

export type Role = z.infer<typeof RoleEnum>;
