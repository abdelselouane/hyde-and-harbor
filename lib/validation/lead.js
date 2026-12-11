// Zod schemas shared by the browser (React Hook Form) and the server (API routes).
// One source of truth for what a valid lead looks like.
import { z } from 'zod';

const phone = z
  .string()
  .trim()
  .min(7, 'Enter a phone number we can reach you at')
  .regex(/^[+()\-.\s\d]{7,20}$/, 'That phone number does not look right');

export const leadSchema = z.object({
  name: z.string().trim().min(2, 'Please tell us your name').max(80),
  phone,
  email: z.string().trim().email('Enter a valid email address').max(120),
  zip: z.string().trim().max(60).optional().or(z.literal('')),
  notes: z.string().trim().max(2000, 'Keep it under 2,000 characters — we will get the rest on the call').optional().or(z.literal('')),
  // honeypot: accepted here so the browser never blocks a submit on it (it has no visible error);
  // the API route drops filled-in submissions server-side.
  hp_field: z.string().optional(),
});

// What the API route stores/forwards: the form fields plus provenance.
export const leadRecordSchema = leadSchema.omit({ hp_field: true }).extend({
  source: z.enum(['contact-form', 'estimator', 'whatsapp', 'other']).default('contact-form'),
  at: z.string().datetime(),
});

export const leadDefaults = { name: '', phone: '', email: '', zip: '', notes: '', hp_field: '' };
