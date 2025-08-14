import { z } from 'zod';

export const emailSchema = z.string().email();
export const phoneSchema = z.string().min(7);
export const nameSchema = z.string().min(2);
