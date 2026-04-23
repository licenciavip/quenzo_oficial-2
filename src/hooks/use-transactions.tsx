"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from './use-auth';
import type { Transaction } from '@/types';
import { parseDateUTC } from '@/lib/utils';
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, getDocs } from 'firebase/firestore';

interface TransactionsContextType {
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>;
  updateTransaction: (transaction: Omit<Transaction, 'createdAt'>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  clearTransactions: () => Promise<void>;
  isLoading: boolean;
}

const TransactionsContext = createContext<TransactionsContextType | undefined>(undefined);

export const TransactionsProvider = ({ children }: { children: ReactNode }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  const mapRow = (d: any): Transaction => {
    const row = d.data();
    return {
      id: d.id,
      accountId: row.account_id,
      amount: row.amount,
      type: row.type,
      category: row.category,
      date: parseDateUTC(row.date),
      notes: row.notes ?? '',
      createdAt: row.created_at ? parseDateUTC(row.created_at) : new Date(),
    };
  };

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const q = query(
      collection(db, 'transactions'),
      where('user_id', '==', user.uid),
      orderBy('created_at', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const mapped = snapshot.docs.map(mapRow);
      setTransactions(mapped);
      setIsLoading(false);
    }, (error) => {
      console.error('Error fetching transactions:', error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const addTransaction = async (transaction: Omit<Transaction, 'id' | 'createdAt'>) => {
    if (!user) throw new Error('No hay usuario autenticado');
    const dateStr = transaction.date instanceof Date
      ? transaction.date.toISOString().split('T')[0]
      : String(transaction.date);

    try {
      await addDoc(collection(db, 'transactions'), {
        user_id: user.uid,
        account_id: transaction.accountId,
        amount: transaction.amount,
        type: transaction.type,
        category: transaction.category,
        date: dateStr,
        notes: transaction.notes ?? '',
        created_at: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('[addTransaction] Firebase error:', error);
      throw new Error(error.message);
    }
  };

  const updateTransaction = async (updatedTransaction: Omit<Transaction, 'createdAt'>) => {
    if (!user) return;
    const { id, ...data } = updatedTransaction;
    try {
      await updateDoc(doc(db, 'transactions', id), {
        account_id: data.accountId,
        amount: data.amount,
        type: data.type,
        category: data.category,
        date: data.date.toISOString().split('T')[0],
        notes: data.notes ?? '',
      });
    } catch (error) {
      console.error('Error updating transaction:', error);
    }
  };

  const deleteTransaction = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'transactions', id));
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  };

  const clearTransactions = async () => {
    if (!user) return;
    try {
      const q = query(collection(db, 'transactions'), where('user_id', '==', user.uid));
      const snap = await getDocs(q);
      const batch = snap.docs.map(d => deleteDoc(d.ref));
      await Promise.all(batch);
    } catch (error) {
      console.error('Error clearing transactions:', error);
    }
  };

  return (
    <TransactionsContext.Provider value={{ transactions, addTransaction, updateTransaction, deleteTransaction, clearTransactions, isLoading }}>
      {children}
    </TransactionsContext.Provider>
  );
};

export const useTransactions = (): TransactionsContextType => {
  const context = useContext(TransactionsContext);
  if (context === undefined) throw new Error('useTransactions must be used within a TransactionsProvider');
  return context;
};
