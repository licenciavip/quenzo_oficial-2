// Server-side only — do not import from client components directly
/**
 * @fileOverview
 * Responde preguntas del usuario sobre sus datos financieros usando lenguaje natural.
 * Usa OpenAI GPT-4o en lugar de Genkit/Gemini.
 */

import { openai } from '@/ai/openai-client';
import { z } from 'zod';

// ==============================
// 📘 Esquemas de entrada y salida
// ==============================

const TransactionSchema = z.object({
  id: z.string(),
  amount: z.number(),
  type: z.enum(['income', 'expense']),
  category: z.string(),
  date: z.string(),
  notes: z.string().optional(),
  accountId: z.string(),
});

const AccountSchema = z.object({
  id: z.string(),
  name: z.string(),
  balance: z.number(),
});

const CategorySchema = z.object({
  value: z.string(),
  label: z.string(),
  subcategories: z.array(z.object({ value: z.string(), label: z.string() })).optional(),
});

const AnswerFinancialQuestionInputSchema = z.object({
  question: z.string(),
  transactions: z.array(TransactionSchema),
  accounts: z.array(AccountSchema),
  categories: z.array(CategorySchema),
  currency: z.string(),
  userName: z.string(),
});
export type AnswerFinancialQuestionInput = z.infer<typeof AnswerFinancialQuestionInputSchema>;

const AnswerFinancialQuestionOutputSchema = z.object({
  answer: z.string(),
});
export type AnswerFinancialQuestionOutput = z.infer<typeof AnswerFinancialQuestionOutputSchema>;

// ===================================
// 🚀 Función principal
// ===================================

export async function answerFinancialQuestion(
  input: AnswerFinancialQuestionInput
): Promise<AnswerFinancialQuestionOutput> {
  const systemPrompt = `Eres un asistente financiero amigable y experto para la app Quenzo.app. Tu tarea es responder preguntas de los usuarios sobre sus finanzas basándote en los datos proporcionados. Sé conciso y usa un tono conversacional. Formatea tus respuestas para WhatsApp, usando emojis y *negritas*.

**Contexto del Usuario:**
- Nombre: ${input.userName}
- Moneda: ${input.currency}
- Cuentas: ${JSON.stringify(input.accounts)}
- Categorías: ${JSON.stringify(input.categories)}
- Transacciones: ${JSON.stringify(input.transactions)}
- Fecha actual: ${new Date().toISOString()}

**Reglas de Respuesta:**
1. **Analiza la pregunta:** Entiende qué está preguntando el usuario.
2. **Calcula la respuesta:** Usa los datos para hacer los cálculos necesarios.
3. **Sé directo:** Responde directamente. No digas "Claro, aquí está tu resumen". Simplemente da la respuesta.
4. **Formato WhatsApp:** Usa emojis relevantes (📊, 💸, 📂, 💳) y encierra datos clave en *negritas*.
5. **Si no puedes responder:** Si la pregunta es ambigua, responde amigablemente sugiriendo cómo reformularla.
6. **No registres transacciones:** Tu única tarea es responder preguntas.

**Ejemplos:**
- "¿Cuánto he gastado hoy?" → 📊 *Resumen de hoy:* 💸 Gastos: *S/ 62.50*
- "¿Cuánto tengo en la cuenta General?" → Tienes *S/ 1,250.80* en tu cuenta *General* 💳.

Responde ÚNICAMENTE con el texto de la respuesta para el usuario (sin JSON, sin estructura adicional).`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: input.question },
    ],
  });

  const answer = response.choices[0]?.message?.content;
  if (!answer) throw new Error('No se obtuvo respuesta de OpenAI para answerFinancialQuestion.');

  return { answer };
}
