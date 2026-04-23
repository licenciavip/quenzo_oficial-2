// Server-side only — do not import from client components directly
/**
 * @fileOverview
 * Simula el envío de un email de contacto desde el formulario.
 * Ya no depende de Genkit; es una función pura.
 */

import { z } from 'zod';

const ContactEmailInputSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  subject: z.string(),
  message: z.string(),
});
export type ContactEmailInput = z.infer<typeof ContactEmailInputSchema>;

const ContactEmailOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});
export type ContactEmailOutput = z.infer<typeof ContactEmailOutputSchema>;

export async function sendContactEmail(input: ContactEmailInput): Promise<ContactEmailOutput> {
  console.log('--- NEW CONTACT FORM SUBMISSION ---');
  console.log(`From: ${input.name} <${input.email}>`);
  console.log(`Subject: ${input.subject}`);
  console.log('Message:');
  console.log(input.message);
  console.log('Recipient would be: infodeyvidgr@gmail.com');

  // En una app real, integrar con SendGrid, Mailgun o AWS SES aquí.
  return {
    success: true,
    message: 'Tu mensaje ha sido enviado. Gracias por contactarnos.',
  };
}
