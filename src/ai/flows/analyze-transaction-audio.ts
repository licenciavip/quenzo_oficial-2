// Server-side only — do not import from client components directly
/**
 * @fileOverview
 * Transcribe un audio y devuelve el texto resultante.
 * Usa OpenAI Whisper-1 en lugar de Gemini multimodal.
 */

import { openai } from '@/ai/openai-client';
import { z } from 'zod';
import { toFile } from 'openai';

// ==============================
// 📘 Esquemas de entrada y salida
// ==============================

export const TranscribeAudioInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "Audio de la transacción en formato Data URI. Debe incluir tipo MIME y codificación Base64."
    ),
});
export type TranscribeAudioInput = z.infer<typeof TranscribeAudioInputSchema>;

export const TranscribeAudioOutputSchema = z.object({
  text: z.string().describe("El texto transcrito del audio."),
});
export type TranscribeAudioOutput = z.infer<typeof TranscribeAudioOutputSchema>;

// ===================================
// 🚀 Función principal
// ===================================

export async function transcribeAudioToText(
  input: TranscribeAudioInput
): Promise<TranscribeAudioOutput> {
  console.log("Iniciando transcripción de audio con Whisper...");

  // Extraer el tipo MIME y los datos base64 del Data URI
  const matches = input.audioDataUri.match(/^data:([^;]+);base64,(.+)$/);
  if (!matches) {
    throw new Error("Formato de Data URI inválido.");
  }
  const mimeType = matches[1]; // ej: audio/webm, audio/wav, audio/mp4
  const base64Data = matches[2];
  const buffer = Buffer.from(base64Data, 'base64');

  // Determinar extensión del archivo a partir del MIME type
  const ext = mimeType.split('/')[1]?.split(';')[0] || 'wav';
  const filename = `audio.${ext}`;

  // Convertir el buffer a un objeto File para la API de OpenAI
  const audioFile = await toFile(buffer, filename, { type: mimeType });

  const transcription = await openai.audio.transcriptions.create({
    model: 'whisper-1',
    file: audioFile,
    language: 'es',
  });

  const transcribedText = transcription.text;
  if (!transcribedText) {
    throw new Error("La transcripción de audio falló o no se obtuvo texto.");
  }

  console.log("Transcripción exitosa:", transcribedText);
  return { text: transcribedText };
}