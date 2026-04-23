// Server-side only — do not import from client components directly
/**
 * @fileOverview
 * Analiza las finanzas semanales y genera un informe con conclusiones y recomendaciones.
 * Usa OpenAI GPT-4o en lugar de Genkit/Gemini.
 */

import { openai } from '@/ai/openai-client';
import { z } from 'zod';

// ==============================
// 📘 Esquemas de entrada y salida
// ==============================

const TransactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.number(),
  category: z.string(),
  notes: z.string().optional(),
  date: z.string(),
});

const WeeklyAnalysisInputSchema = z.object({
  currentWeekTransactions: z.array(TransactionSchema),
  previousWeekTransactions: z.array(TransactionSchema),
  userName: z.string(),
  currency: z.string(),
});
export type WeeklyAnalysisInput = z.infer<typeof WeeklyAnalysisInputSchema>;

const BreakdownItemSchema = z.object({
  category: z.string(),
  amount: z.number(),
});

const WeeklyAnalysisOutputSchema = z.object({
  totalIncome: z.number(),
  totalExpenses: z.number(),
  netSavings: z.number(),
  expenseBreakdown: z.array(BreakdownItemSchema),
  incomeBreakdown: z.array(BreakdownItemSchema),
  conclusion: z.string(),
  recommendations: z.array(z.string()),
  comparison: z.object({
    incomeChangePercentage: z.number(),
    expenseChangePercentage: z.number(),
  }),
});
export type WeeklyAnalysisOutput = z.infer<typeof WeeklyAnalysisOutputSchema>;

// ===================================
// 🚀 Función principal
// ===================================

export async function analyzeWeeklyFinances(input: WeeklyAnalysisInput): Promise<WeeklyAnalysisOutput> {
  const systemPrompt = `Eres un copiloto financiero experto y amigable de Quenzo.app. Tu tarea es analizar las transacciones semanales del usuario y generar un informe financiero conciso, útil y motivador.

**Contexto:**
- Nombre del usuario: ${input.userName}
- Moneda: ${input.currency}
- Transacciones de la semana actual: ${JSON.stringify(input.currentWeekTransactions)}
- Transacciones de la semana anterior: ${JSON.stringify(input.previousWeekTransactions)}

**Tu Tarea:**

1. **Calcula los Totales y Desgloses:**
   - Suma total de ingresos ('totalIncome') y gastos ('totalExpenses') de la semana actual.
   - Calcula el ahorro neto ('netSavings') como totalIncome - totalExpenses.
   - Crea 'expenseBreakdown' e 'incomeBreakdown' agrupando totales por categoría: [{category, amount}].

2. **Realiza una Comparación:**
   - Calcula el cambio porcentual de ingresos y gastos respecto a la semana anterior: ((actual - anterior) / anterior) * 100. Si el anterior es 0 y el actual > 0, el cambio es 100. Si ambos son 0, el cambio es 0.

3. **Escribe una Conclusión ('conclusion'):**
   - Un solo párrafo amigable resumiendo el estado financiero. Sé positivo pero realista.

4. **Genera Recomendaciones ('recommendations'):**
   - Lista de 3 a 5 recomendaciones personalizadas y accionables basadas en los datos.

**IMPORTANTE:** Responde ÚNICAMENTE con el objeto JSON válido. El idioma de la salida debe ser español.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Genera el análisis financiero semanal para ${input.userName}.` },
    ],
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) throw new Error('No se obtuvo respuesta de Groq para analyzeWeeklyFinances.');

  const parsed = JSON.parse(raw);
  return WeeklyAnalysisOutputSchema.parse(parsed);
}
