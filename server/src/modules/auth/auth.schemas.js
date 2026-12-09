import { z } from 'zod';

// Usernames that would clash with app pages, since profiles live at /<username>.
export const RESERVED_USERNAMES = new Set([
  'login', 'register', 'logout', 'search', 'create', 'explore', 'settings', 'accounts',
  'notifications', 'messages', 'saved', 'p', 'api', 'admin', 'help', 'about', 'uploads',
]);

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'At least 3 characters')
    .max(30, 'At most 30 characters')
    .regex(/^[a-z0-9._]+$/, 'Only letters, numbers, periods and underscores')
    .refine((name) => !RESERVED_USERNAMES.has(name), 'This username isn\'t available'),
  fullName: z.string().trim().max(60, 'At most 60 characters').optional().transform((name) => name || undefined),
  password: z.string().min(8, 'At least 8 characters').max(72, 'At most 72 characters'),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Enter your username or email'),
  password: z.string().min(1, 'Enter your password'),
});
