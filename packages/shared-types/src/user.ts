import { z } from 'zod';
import { RoleEnum } from './role.js';

export const UserStatusEnum = z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED']);
export type UserStatus = z.infer<typeof UserStatusEnum>;

export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().min(1, 'Name is required'),
  role: RoleEnum,
  status: UserStatusEnum.default('ACTIVE'),
  avatarUrl: z.string().url().optional().nullable(),
  createdAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]),
});

export type User = z.infer<typeof UserSchema>;

export const CreateUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1, 'Name is required'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional(),
  role: RoleEnum.default('EMPLOYEE'),
  status: UserStatusEnum.default('ACTIVE'),
  avatarUrl: z.string().url().optional().nullable(),
});

export type CreateUserDto = z.infer<typeof CreateUserSchema>;

export const UpdateUserSchema = CreateUserSchema.partial().omit({ password: true }).extend({
  password: z.string().min(6).optional(),
});

export type UpdateUserDto = z.infer<typeof UpdateUserSchema>;
