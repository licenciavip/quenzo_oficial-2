"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from './use-auth';
import type { Account } from '@/types';
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, getDocs } from 'firebase/firestore';

interface AccountsContextType {
  accounts: Account[];
  addAccount: (account: Omit<Account, 'id' | 'createdAt'>) => Promise<void>;
  updateAccount: (account: Account) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  getAccountName: (id: string) => string;
  getDefaultAccount: () => Account | undefined;
  clearAccounts: () => Promise<void>;
  isLoading: boolean;
}

const AccountsContext = createContext<AccountsContextType | undefined>(undefined);

export const AccountsProvider = ({ children }: { children: ReactNode }) => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  const mapRow = (d: any): Account => {
    const data = d.data();
    return {
      id: d.id,
      name: data.name,
      initialBalance: data.initial_balance ?? 0,
      createdAt: new Date(data.created_at ?? Date.now()),
    };
  };

  const ensureGeneralAccount = async (uid: string, currentAccounts: Account[]) => {
    const hasGeneral = currentAccounts.some(a => a.name === 'General');
    if (!hasGeneral) {
      await addDoc(collection(db, 'accounts'), {
        user_id: uid,
        name: 'General',
        initial_balance: 0,
        created_at: new Date().toISOString()
      });
    }
  };

  useEffect(() => {
    if (!user) { setAccounts([]); setIsLoading(false); return; }
    setIsLoading(true);

    const q = query(
      collection(db, 'accounts'),
      where('user_id', '==', user.uid),
      orderBy('created_at', 'asc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      let mapped = snapshot.docs.map(mapRow);
      const hasGeneral = mapped.some(a => a.name === 'General');

      if (!hasGeneral && snapshot.metadata.fromCache === false) {
        await ensureGeneralAccount(user.uid, mapped);
      } else {
        setAccounts(mapped);
        setIsLoading(false);
      }
    }, (error) => {
      console.error('Error fetching accounts snapshot:', error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const addAccount = async (account: Omit<Account, 'id' | 'createdAt'>) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'accounts'), {
        user_id: user.uid,
        name: account.name,
        initial_balance: account.initialBalance,
        created_at: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error adding account:', error);
    }
  };

  const updateAccount = async (updatedAccount: Account) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'accounts', updatedAccount.id), {
        name: updatedAccount.name,
        initial_balance: updatedAccount.initialBalance
      });
    } catch (error) {
      console.error('Error updating account:', error);
    }
  };

  const deleteAccount = async (id: string) => {
    if (!user) return;
    if (accounts.length <= 1) throw new Error("No puedes eliminar la única cuenta que tienes.");
    try {
      await deleteDoc(doc(db, 'accounts', id));
    } catch (error) {
      console.error('Error deleting account:', error);
    }
  };

  const getAccountName = useCallback((id: string) => {
    const account = accounts.find(a => a.id === id);
    return account ? account.name : 'Cuenta no encontrada';
  }, [accounts]);

  const getDefaultAccount = useCallback(() => {
    if (accounts.length === 0) return undefined;
    return accounts.find(a => a.name === 'General') || accounts[0];
  }, [accounts]);

  const clearAccounts = async () => {
    if (!user) return;
    try {
      const q = query(collection(db, 'accounts'), where('user_id', '==', user.uid));
      const snap = await getDocs(q);
      const batch = snap.docs.map(d => deleteDoc(d.ref));
      await Promise.all(batch);
    } catch (error) {
      console.error('Error clearing accounts:', error);
    }
  };

  return (
    <AccountsContext.Provider value={{ accounts, addAccount, updateAccount, deleteAccount, getAccountName, getDefaultAccount, clearAccounts, isLoading }}>
      {children}
    </AccountsContext.Provider>
  );
};

export const useAccounts = (): AccountsContextType => {
  const context = useContext(AccountsContext);
  if (context === undefined) throw new Error('useAccounts must be used within an AccountsProvider');
  return context;
};
