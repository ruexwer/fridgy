import { z } from 'zod';

// ~5 МБ картинки в base64. Клиент заранее уменьшает фото, так что обычно приходит < 1 МБ
const MAX_BASE64_LENGTH = 7_000_000;

export const createScanSchema = z
  .object({
    image: z
      .string()
      .min(1, 'Image is required')
      .max(MAX_BASE64_LENGTH, 'Image is too large')
      .regex(/^[A-Za-z0-9+/]+={0,2}$/, 'Image must be plain base64'),
    mediaType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
    description: z.string().trim().max(500).optional(),
  })
  .strict();

export const moreRecipesSchema = z
  .object({
    ingredients: z.array(z.string().trim().min(1).max(120)).min(1).max(60),
    excludeTitles: z.array(z.string().trim().max(200)).max(40).default([]),
  })
  .strict();

export type CreateScanDto = z.infer<typeof createScanSchema>;
export type MoreRecipesDto = z.infer<typeof moreRecipesSchema>;
