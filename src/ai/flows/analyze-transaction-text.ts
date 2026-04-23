// Server-side only — do not import from client components directly
/**
 * @fileOverview
 * Analiza texto en lenguaje natural del usuario para extraer detalles de una transacción.
 * Usa OpenAI GPT-4o en lugar de Genkit/Gemini.
 */

import { openai } from '@/ai/openai-client';
import { z } from 'zod';

// ==============================
// 📘 Esquemas de entrada y salida
// ==============================

const AnalyzeTransactionTextInputSchema = z.object({
  text: z.string().describe("Texto del usuario describiendo una transacción en lenguaje natural."),
  existingCategories: z.any(),
  existingAccounts: z.any(),
});
export type AnalyzeTransactionTextInput = z.infer<typeof AnalyzeTransactionTextInputSchema>;

const AnalyzeTransactionTextOutputSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.number(),
  category: z.string(),
  categoryValue: z.string(),
  subcategory: z.string(),
  subcategoryValue: z.string(),
  notes: z.string(),
  accountId: z.string(),
  isNewCategory: z.boolean(),
});
export type AnalyzeTransactionTextOutput = z.infer<typeof AnalyzeTransactionTextOutputSchema> & {
  date?: string;
};

// ===================================
// 🚀 Función principal
// ===================================

export async function analyzeTransactionText(
  input: AnalyzeTransactionTextInput
): Promise<AnalyzeTransactionTextOutput> {
  const systemPrompt = `Eres un asistente financiero experto. Analiza el mensaje del usuario y extrae los detalles de la transacción.

Guía de comportamiento:
1. **Tipo de transacción**: determina si es 'income' (ingreso, recibí, gané) o 'expense' (gasto, compré, pagué).
2. **Monto**: identifica el valor numérico mencionado.
3. **Categoría/Subcategoría (Lógica Todo/Parte)**:
   - Tu objetivo es SIEMPRE devolver una categoría y una subcategoría.
   - Estructura de categorías existentes: ${JSON.stringify(input.existingCategories)}.
   - **Regla de Nombre de Categoría Principal**: El nombre SIEMPRE debe ser una palabra única y general (ej: 'Alimentación', 'Transporte'). NUNCA uses nombres compuestos.
   - **Regla de Generalización**: Agrupa conceptos específicos en subcategorías más amplias (ej: "un mango" → "Frutas y Verduras").
   - Si no encuentras una categoría existente, crea una nueva. Marca \`isNewCategory = true\`.
   - Los campos 'category' y 'subcategory' son nombres legibles. 'categoryValue' y 'subcategoryValue' son IDs en "kebab-case".
4. **Detección de Cuenta**:
   - Cuentas disponibles: ${JSON.stringify(input.existingAccounts)}.
   - Efectivo → cuenta con "Efectivo". Tarjeta/Yape/Plin → cuenta con "Tarjeta" o "Banco".
   - **Si no se especifica, asigna a la cuenta con "General" en su nombre.**
   - Si no hay ninguna adecuada, usa el ID de la primera.
5. **Notas**: campo obligatorio. Genera una nota concisa del concepto principal (ej: 'Café en Starbucks'). Sin monto.
6. **Idioma**: devuelve siempre las etiquetas en español.
7. **IMPORTANTE**: No extraigas ni inventes fechas. El campo 'date' será manejado por la aplicación.

Responde ÚNICAMENTE con un objeto JSON plano (no anidado) con EXACTAMENTE estos campos:
{
  "type": "income" o "expense",
  "amount": número,
  "category": "Nombre legible",
  "categoryValue": "kebab-case-id",
  "subcategory": "Nombre legible",
  "subcategoryValue": "kebab-case-id",
  "notes": "nota concisa",
  "accountId": "uuid de la cuenta",
  "isNewCategory": true o false
}
No incluyas campos adicionales ni texto fuera del JSON.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: input.text },
    ],
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) throw new Error('No se obtuvo respuesta de OpenAI para analyzeTransactionText.');

  let parsed = JSON.parse(raw);

  // Unwrap if model returns { transaction: {...} } or similar nesting
  const rootKeys = Object.keys(parsed);
  if (rootKeys.length === 1 && typeof parsed[rootKeys[0]] === 'object' && parsed[rootKeys[0]] !== null) {
    parsed = parsed[rootKeys[0]];
  }

  // Normalize common alternate field names
  if (!parsed.type && parsed.tipo) parsed.type = parsed.tipo;
  if (!parsed.type && parsed.transaction_type) parsed.type = parsed.transaction_type;
  if (!parsed.type && parsed.transactionType) parsed.type = parsed.transactionType;
  if (parsed.type === 'gasto' || parsed.type === 'egreso') parsed.type = 'expense';
  if (parsed.type === 'ingreso') parsed.type = 'income';
  if (parsed.amount === undefined && parsed.monto !== undefined) parsed.amount = parsed.monto;
  if (!parsed.accountId && parsed.account_id) parsed.accountId = parsed.account_id;
  if (!parsed.categoryValue && parsed.category_value) parsed.categoryValue = parsed.category_value;
  if (!parsed.subcategoryValue && parsed.subcategory_value) parsed.subcategoryValue = parsed.subcategory_value;
  if (!parsed.isNewCategory && parsed.is_new_category !== undefined) parsed.isNewCategory = parsed.is_new_category;

  return AnalyzeTransactionTextOutputSchema.parse(parsed);
}
