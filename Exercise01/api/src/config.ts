import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4100),
  WEB_ORIGIN: z.string().default('http://127.0.0.1:5173,http://127.0.0.1:5181').superRefine((value, context) => {
    for (const origin of value.split(',').map((item) => item.trim())) {
      if (!z.string().url().safeParse(origin).success) context.addIssue({ code: 'custom', message: `Invalid WEB_ORIGIN entry: ${origin}` });
    }
  }),
  MONGODB_URI: z.string().optional(),
  FIREBASE_PROJECT_ID: z.string().optional(),
  FIREBASE_CLIENT_EMAIL: z.string().optional(),
  FIREBASE_PRIVATE_KEY: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  MEDIA_SIGNING_SECRET: z.preprocess((value) => value === '' ? undefined : value, z.string().min(32).optional()),
  PUSHER_APP_ID: z.string().optional(),
  PUSHER_KEY: z.string().optional(),
  PUSHER_SECRET: z.string().optional(),
  PUSHER_CLUSTER: z.string().optional(),
});

export const env = EnvSchema.parse(process.env);
export const firebaseConfigured = Boolean(env.FIREBASE_PROJECT_ID && env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY);
export const cloudinaryConfigured = Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);
export const mediaSigningSecret = env.MEDIA_SIGNING_SECRET ?? env.CLOUDINARY_API_SECRET;
