"use client";

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from './use-auth';
import { useTransactions } from './use-transactions';
import { useCurrency } from './use-currency';
import { startOfWeek, subWeeks, endOfWeek, formatISO } from 'date-fns';
import { analyzeWeeklyFinances } from '@/app/actions/ai-actions';
import type { WeeklyAnalysisOutput, WeeklyAnalysisInput } from '@/ai/flows/analyze-weekly-finances';
import { useToast } from './use-toast';
import { parseDateUTC } from "@/lib/utils";
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface WeeklyAnalysisContextType {
  isAnalysisAvailable: boolean;
  isGenerated: boolean;
  loading: boolean;
  analysisData: WeeklyAnalysisOutput | null;
  generateAnalysis: () => Promise<void>;
}

const WeeklyAnalysisContext = createContext<WeeklyAnalysisContextType | undefined>(undefined);

const getWeekId = (date: Date = new Date()): string => {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  return formatISO(start, { representation: 'date' });
};

export const WeeklyAnalysisProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const { transactions } = useTransactions();
  const { currency } = useCurrency();
  const { toast } = useToast();

  const [isAnalysisAvailable, setIsAnalysisAvailable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState<WeeklyAnalysisOutput | null>(null);
  const [isGenerated, setIsGenerated] = useState(false);

  const checkAvailability = useCallback(async () => {
    if (!user) { setIsAnalysisAvailable(false); return; }

    const currentWeekId = getWeekId();
    const docId = `${user.uid}_${currentWeekId}`;
    const docRef = doc(db, 'weekly_analyses', docId);

    try {
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        setIsAnalysisAvailable(true);
        setIsGenerated(false);
        setAnalysisData(null);
      } else {
        const data = docSnap.data();
        setIsAnalysisAvailable(false);
        setAnalysisData(data.analysis_data as WeeklyAnalysisOutput);
        setIsGenerated(true);
      }
    } catch (error) {
      console.error('Error fetching weekly analysis:', error);
      setIsAnalysisAvailable(true);
      setIsGenerated(false);
    }
  }, [user]);

  useEffect(() => { checkAvailability(); }, [checkAvailability, transactions]);

  const generateAnalysis = async () => {
    if (!user || !isAnalysisAvailable) {
      toast({ title: "Análisis no disponible", description: "El análisis de esta semana ya ha sido generado.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const now = new Date();
      const startCurrent = startOfWeek(now, { weekStartsOn: 1 });
      const endCurrent = endOfWeek(now, { weekStartsOn: 1 });
      const startPrev = startOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
      const endPrev = endOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });

      const mapT = (t: any) => ({ ...t, date: formatISO(parseDateUTC(t.date), { representation: 'date' }) });

      const currentWeekTransactions = transactions
        .filter(t => { const d = parseDateUTC(t.date); return d >= startCurrent && d <= endCurrent; })
        .map(mapT);
      const previousWeekTransactions = transactions
        .filter(t => { const d = parseDateUTC(t.date); return d >= startPrev && d <= endPrev; })
        .map(mapT);

      const analysisInput: WeeklyAnalysisInput = {
        currentWeekTransactions,
        previousWeekTransactions,
        userName: user.displayName || 'Usuario',
        currency,
      };

      const result = await analyzeWeeklyFinances(analysisInput);
      const currentWeekId = getWeekId();
      const docId = `${user.uid}_${currentWeekId}`;

      await setDoc(doc(db, 'weekly_analyses', docId), {
        user_id: user.uid,
        week_id: currentWeekId,
        analysis_data: result,
      }, { merge: true });

      setAnalysisData(result);
      setIsAnalysisAvailable(false);
      setIsGenerated(true);
      toast({ title: "¡Análisis completo!", description: "Tu informe semanal ha sido generado exitosamente." });
    } catch (error: any) {
      console.error("Error generating weekly analysis:", error);
      toast({ title: "Error de IA", description: error.message || "No se pudo generar el análisis.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <WeeklyAnalysisContext.Provider value={{ isAnalysisAvailable, isGenerated, loading, analysisData, generateAnalysis }}>
      {children}
    </WeeklyAnalysisContext.Provider>
  );
};

export const useWeeklyAnalysis = (): WeeklyAnalysisContextType => {
  const context = useContext(WeeklyAnalysisContext);
  if (context === undefined) throw new Error('useWeeklyAnalysis must be used within a WeeklyAnalysisProvider');
  return context;
};
