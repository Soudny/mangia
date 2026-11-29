import { z } from 'zod';

export const emailSchema = z.string().trim().toLowerCase().email();

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});
export type SignInInput = z.infer<typeof signInSchema>;

export const signUpSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: emailSchema,
  password: z.string().min(8).max(128),
});
export type SignUpInput = z.infer<typeof signUpSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z.object({ password: z.string().min(8).max(128) });

export interface AuthConfig {
  googleEnabled: boolean;
}

export interface Me {
  id: string;
  email: string;
  name: string;
  image?: string | null;
}
