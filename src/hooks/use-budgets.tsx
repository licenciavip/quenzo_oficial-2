"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from './use-auth';
import type { UserBudgets, SubcategoryBudget } from '@/types';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';

const DEFAULT_COLORS = [
    '#6366f1', '#f59e0b', '#10b981', '#ef4444', '#3b82f6',
    '#8b5cf6', '#f97316', '#14b8a6', '#ec4899', '#84cc16',
];

const EMPTY_BUDGETS: UserBudgets = { items: {}, globalNotifyThreshold: 80 };

interface BudgetsContextType {
    budgets: UserBudgets;
    setBudget: (subcategoryValue: string, budget: number, color: string, notifyEnabled?: boolean) => Promise<void>;
    getBudget: (subcategoryValue: string) => SubcategoryBudget | undefined;
    getColor: (subcategoryValue: string, fallbackIndex?: number) => string;
    setGlobalNotifyThreshold: (threshold: number) => Promise<void>;
}

const BudgetsContext = createContext<BudgetsContextType | undefined>(undefined);

export const BudgetsProvider = ({ children }: { children: ReactNode }) => {
    const [budgets, setBudgets] = useState<UserBudgets>(EMPTY_BUDGETS);
    const { user } = useAuth();

    useEffect(() => {
        if (!user) { setBudgets(EMPTY_BUDGETS); return; }

        const docRef = doc(db, 'user_budgets', user.uid);

        const unsubscribe = onSnapshot(docRef, async (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                if (data?.items) {
                    const raw = data.items as any;
                    if (raw.items !== undefined) {
                        setBudgets(raw as UserBudgets);
                    } else {
                        setBudgets({ items: raw, globalNotifyThreshold: 80 });
                    }
                } else {
                    setBudgets(EMPTY_BUDGETS);
                }
            } else {
                await setDoc(docRef, { user_id: user.uid, items: EMPTY_BUDGETS });
                setBudgets(EMPTY_BUDGETS);
            }
        });

        return () => unsubscribe();
    }, [user]);

    const persist = async (newBudgets: UserBudgets) => {
        if (!user) return;
        await setDoc(doc(db, 'user_budgets', user.uid), {
            user_id: user.uid,
            items: newBudgets
        }, { merge: true });
    };

    const setBudget = useCallback(async (
        subcategoryValue: string,
        budget: number,
        color: string,
        notifyEnabled: boolean = false,
    ) => {
        const updated: UserBudgets = {
            ...budgets,
            items: {
                ...budgets.items,
                [subcategoryValue]: { subcategoryValue, budget, color, notifyEnabled },
            },
        };
        setBudgets(updated);
        await persist(updated);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [budgets, user]);

    const setGlobalNotifyThreshold = useCallback(async (threshold: number) => {
        const updated: UserBudgets = { ...budgets, globalNotifyThreshold: threshold };
        setBudgets(updated);
        await persist(updated);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [budgets, user]);

    const getBudget = useCallback((subcategoryValue: string) => {
        return budgets.items[subcategoryValue];
    }, [budgets]);

    const getColor = useCallback((subcategoryValue: string, fallbackIndex: number = 0) => {
        return budgets.items[subcategoryValue]?.color ?? DEFAULT_COLORS[fallbackIndex % DEFAULT_COLORS.length];
    }, [budgets]);

    return (
        <BudgetsContext.Provider value={{ budgets, setBudget, getBudget, getColor, setGlobalNotifyThreshold }}>
            {children}
        </BudgetsContext.Provider>
    );
};

export const useBudgets = (): BudgetsContextType => {
    const context = useContext(BudgetsContext);
    if (context === undefined) throw new Error('useBudgets must be used within a BudgetsProvider');
    return context;
};
