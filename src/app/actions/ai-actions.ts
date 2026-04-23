'use server';
/**
 * @fileOverview Central server actions file for all AI-related calls.
 * This is the ONLY file with 'use server' — it only exports async functions.
 * Flow files do NOT have 'use server' because they also export Zod schemas (objects).
 */

import {
  transcribeAudioToText,
  TranscribeAudioInput,
  TranscribeAudioOutput,
} from '@/ai/flows/analyze-transaction-audio';

import {
  analyzeTransactionText as _analyzeTransactionText,
  AnalyzeTransactionTextInput,
  AnalyzeTransactionTextOutput,
} from '@/ai/flows/analyze-transaction-text';

import {
  analyzeReceipt as _analyzeReceipt,
  AnalyzeReceiptInput,
  AnalyzeReceiptOutput,
} from '@/ai/flows/analyze-receipt';

import {
  analyzeWeeklyFinances as _analyzeWeeklyFinances,
  WeeklyAnalysisInput,
  WeeklyAnalysisOutput,
} from '@/ai/flows/analyze-weekly-finances';

import {
  answerFinancialQuestion as _answerFinancialQuestion,
  AnswerFinancialQuestionInput,
  AnswerFinancialQuestionOutput,
} from '@/ai/flows/answer-financial-question';

import {
  categorizeWhatsappExpense as _categorizeWhatsappExpense,
  CategorizeWhatsappExpenseInput,
  CategorizeWhatsappExpenseOutput,
} from '@/ai/flows/categorize-whatsapp-expense';

// ── Wrappers ─────────────────────────────────────────────────────────────────

export async function transcribeAudio(input: TranscribeAudioInput): Promise<TranscribeAudioOutput> {
  return transcribeAudioToText(input);
}

export async function analyzeTransactionText(
  input: AnalyzeTransactionTextInput,
): Promise<AnalyzeTransactionTextOutput> {
  return _analyzeTransactionText(input);
}

export async function analyzeReceipt(
  input: AnalyzeReceiptInput,
): Promise<AnalyzeReceiptOutput> {
  return _analyzeReceipt(input);
}

export async function analyzeWeeklyFinances(
  input: WeeklyAnalysisInput,
): Promise<WeeklyAnalysisOutput> {
  return _analyzeWeeklyFinances(input);
}

export async function answerFinancialQuestion(
  input: AnswerFinancialQuestionInput,
): Promise<AnswerFinancialQuestionOutput> {
  return _answerFinancialQuestion(input);
}

export async function categorizeWhatsappExpense(
  input: CategorizeWhatsappExpenseInput,
): Promise<CategorizeWhatsappExpenseOutput> {
  return _categorizeWhatsappExpense(input);
}
