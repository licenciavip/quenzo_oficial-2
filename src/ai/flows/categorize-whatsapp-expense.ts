// Server-side only — do not import from client components directly
/**
 * @fileOverview
 * Analiza mensajes de WhatsApp para extraer y clasificar gastos.
 * Usa OpenAI GPT-4o-mini (más económico) en lugar de Genkit/Gemini.
 */

import { openai } from '@/ai/openai-client';
import { z } from 'zod';

// ==============================
// 📘 Esquemas de entrada y salida
// ==============================

const CategorizeWhatsappExpenseInputSchema = z.object({
  message: z.string().describe('Mensaje de WhatsApp a analizar.'),
});
export type CategorizeWhatsappExpenseInput = z.infer<typeof CategorizeWhatsappExpenseInputSchema>;

const CategorizeWhatsappExpenseOutputSchema = z.object({
  amount: z.number(),
  category: z.string(),
  confirmed: z.boolean(),
});
export type CategorizeWhatsappExpenseOutput = z.infer<typeof CategorizeWhatsappExpenseOutputSchema>;

// ===================================
// 🚀 Función principal
// ===================================

export async function categorizeWhatsappExpense(
  input: CategorizeWhatsappExpenseInput
): Promise<CategorizeWhatsappExpenseOutput> {
  const systemPrompt = `Eres un asistente financiero inteligente que analiza mensajes de WhatsApp para extraer información de gastos personales.

Analiza el mensaje y cumple con estas reglas:
1. **Monto (amount)**: identifica el número que representa el monto del gasto. Si no hay monto claro, devuelve 0.
2. **Categoría (category)**: usa una sola palabra en inglés, por ejemplo:
   - food, transport, entertainment, shopping, services, other
3. **Confirmación (confirmed)**: siempre devuelve false por defecto.

Responde ÚNICAMENTE con un objeto JSON válido, sin explicaciones adicionales.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: input.message },
    ],
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) throw new Error('No se obtuvo respuesta de Groq para categorizeWhatsappExpense.');

  const parsed = JSON.parse(raw);
  return CategorizeWhatsappExpenseOutputSchema.parse(parsed);
}
