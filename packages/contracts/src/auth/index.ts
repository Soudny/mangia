import { z } from 'zod';

export const Email = z.string().trim().toLowerCase().pipe(z.email());

const Password = z.string().min(8).max(128);

export const SignInCommand = z.object({ email: Email, password: z.string().min(1) });
export type SignInCommand = z.infer<typeof SignInCommand>;

export const SignUpCommand = z.object({ name: z.string().trim().min(1).max(80), email: Email, password: Password });
export type SignUpCommand = z.infer<typeof SignUpCommand>;

export const RequestPasswordResetCommand = z.object({ email: Email });
export type RequestPasswordResetCommand = z.infer<typeof RequestPasswordResetCommand>;

export const ResetPasswordCommand = z.object({ password: Password });
export type ResetPasswordCommand = z.infer<typeof ResetPasswordCommand>;

export const AuthConfig = z.object({ isGoogleEnabled: z.boolean() });
export type AuthConfig = z.infer<typeof AuthConfig>;

export const Me = z.object({ id: z.string(), email: z.string(), name: z.string(), image: z.string().nullish() });
export type Me = z.infer<typeof Me>;
