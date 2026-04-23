// Server-side only — do not import from client components directly
/**
 * @fileOverview
 * Analiza la imagen de un recibo para extraer información de transacciones.
 * Usa OpenAI GPT-4o con soporte de visión (vision) en lugar de Genkit/Gemini.
 */

import { openai } from '@/ai/openai-client';
import { z } from 'zod';

// ==============================
// 📘 Esquemas de entrada y salida
// ==============================

const AnalyzeReceiptInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "Foto del recibo en formato Data URI (por ejemplo: 'data:image/png;base64,...'). Debe incluir tipo MIME y codificación Base64."
    ),
  existingCategories: z.any().describe(
    "Objeto JSON con las categorías y subcategorías existentes."
  ),
  existingAccounts: z.any().describe(
    "Array de objetos JSON con las cuentas existentes del usuario."
  ),
});
export type AnalyzeReceiptInput = z.infer<typeof AnalyzeReceiptInputSchema>;

const AnalyzeReceiptOutputSchema = z.object({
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
export type AnalyzeReceiptOutput = z.infer<typeof AnalyzeReceiptOutputSchema> & { date?: string };

// ===================================
// 🚀 Función principal de análisis
// ===================================

export async function analyzeReceipt(input: AnalyzeReceiptInput): Promise<AnalyzeReceiptOutput> {
  const systemPrompt = `Eres un asistente financiero experto que extrae datos de transacciones a partir de imágenes de recibos.

Guía de comportamiento:
1. **Tipo de transacción**: asume "expense" salvo que se indique claramente que es un reembolso o ingreso.
2. **Monto**: identifica el valor numérico total del recibo (importe final).
3. **Categoría/Subcategoría (Lógica Todo/Parte)**:
   - Tu objetivo es SIEMPRE devolver una categoría y una subcategoría.
   - Estructura de categorías existentes: ${JSON.stringify(input.existingCategories)}.
   - **Regla de Nombre de Categoría Principal**: El nombre SIEMPRE debe ser una palabra única y general (ej: 'Alimentación', 'Transporte'). NUNCA uses nombres compuestos como 'Alimentos y Bebidas'.
   - **Regla de Generalización**: Agrupa conceptos específicos en subcategorías más amplias. NO uses el nombre del artículo individual como subcategoría.
   - Si no encuentras una categoría existente, crea una nueva. Marca \`isNewCategory = true\`.
   - Los campos 'category' y 'subcategory' deben ser los nombres legibles. 'categoryValue' y 'subcategoryValue' deben ser los IDs en formato "kebab-case".
4. **Detección de Cuenta**:
   - Cuentas disponibles: ${JSON.stringify(input.existingAccounts)}.
   - Si el recibo menciona "pago con efectivo" o "vuelto mayor a 0", asigna a la cuenta con "Efectivo" en su nombre.
   - Si menciona pago con tarjeta, Yape, Plin, asigna a la cuenta con "Tarjeta" o "Banco".
   - **Si no se especifica método de pago, asigna por defecto a la cuenta con "General" en su nombre.**
   - Si no encuentras ninguna adecuada, usa el ID de la primera cuenta.
5. **Notas**: campo obligatorio. Genera una nota concisa basada en el nombre del comercio o artículos principales.
6. **Idioma**: todos los textos deben estar en español.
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
      {
        role: 'user',
        content: [
          { type: 'text', text: 'Analiza esta imagen de recibo y extrae los datos de la transacción.' },
          { type: 'image_url', image_url: { url: input.photoDataUri } },
        ],
      },
    ],
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) throw new Error('No se obtuvo respuesta de OpenAI para analyzeReceipt.');

  let parsed = JSON.parse(raw);

  // Unwrap if model returns { transaction: {...} } or similar nesting
  const rootKeys = Object.keys(parsed);
  if (rootKeys.length === 1 && typeof parsed[rootKeys[0]] === 'object' && parsed[rootKeys[0]] !== null) {
    parsed = parsed[rootKeys[0]];
  }

  // Normalize common alternate field names
  if (!parsed.type && parsed.tipo) parsed.type = parsed.tipo;
  if (parsed.type === 'gasto' || parsed.type === 'egreso') parsed.type = 'expense';
  if (parsed.type === 'ingreso') parsed.type = 'income';
  if (parsed.amount === undefined && parsed.monto !== undefined) parsed.amount = parsed.monto;
  if (!parsed.accountId && parsed.account_id) parsed.accountId = parsed.account_id;
  if (!parsed.categoryValue && parsed.category_value) parsed.categoryValue = parsed.category_value;
  if (!parsed.subcategoryValue && parsed.subcategory_value) parsed.subcategoryValue = parsed.subcategory_value;
  if (!parsed.isNewCategory && parsed.is_new_category !== undefined) parsed.isNewCategory = parsed.is_new_category;

  return AnalyzeReceiptOutputSchema.parse(parsed);
}
