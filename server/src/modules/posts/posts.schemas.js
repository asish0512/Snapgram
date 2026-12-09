import { z } from 'zod';

export const createPostSchema = z.object({
  caption: z
    .string()
    .trim()
    // Multipart forms send line breaks as \r\n, which would count twice towards the limit.
    .overwrite((caption) => caption.replaceAll('\r\n', '\n'))
    .max(2200, 'At most 2,200 characters')
    .optional()
    .transform((caption) => caption || undefined),
});

export const createCommentSchema = z.object({
  text: z.string().trim().min(1, 'Write a comment first').max(1000, 'At most 1,000 characters'),
});
