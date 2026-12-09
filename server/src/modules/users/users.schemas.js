import { z } from 'zod';

// Left out means "don't change"; an empty string clears the field.
const clearableText = (max) =>
  z.string().trim().max(max, `At most ${max} characters`).transform((text) => text || null).optional();

export const updateProfileSchema = z.object({
  fullName: clearableText(60),
  bio: clearableText(150),
});

export const listPostsSchema = z.object({
  cursor: z.string().max(50).optional(),
});
