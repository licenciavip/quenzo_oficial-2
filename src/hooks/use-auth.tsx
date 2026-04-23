"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged, signOut, updateProfile, updateEmail, updatePassword } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where, getDocs } from 'firebase/firestore';
import type { AppUser, AccountMode } from '@/types';
import { ALL_ACCOUNTS } from '@/components/dashboard/AccountSelector';

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  logout: () => void;
  deleteUserAccount: () => Promise<void>;
  updateUserAccountMode: (mode: AccountMode) => Promise<void>;
  updateUserSelectedAccount: (accountId: string) => Promise<void>;
  updateUserProfile: (data: { displayName?: string; photoURL?: string; phone?: string }) => Promise<void>;
  updateUserEmail: (newEmail: string, currentPassword?: string) => Promise<void>;
  updateUserPassword: (newPassword: string, currentPassword?: string) => Promise<void>;
  completeUserProfile: (data: { displayName: string; currency: string; termsAccepted: boolean; phone?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        await loadUserProfile(authUser.uid, authUser);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadUserProfile = async (uid: string, authUser: any) => {
    const docRef = doc(db, 'profiles', uid);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const profile = docSnap.data();
      const mergedUser: AppUser = {
        uid,
        email: authUser.email ?? null,
        displayName: authUser.displayName ?? profile.display_name ?? null,
        photoURL: authUser.photoURL ?? profile.photo_url ?? null,
        phone: profile.phone ?? '',
        accountMode: profile.account_mode ?? 'simple',
        selectedAccountId: profile.selected_account_id ?? ALL_ACCOUNTS,
        profileComplete: profile.profile_complete ?? false,
        termsAccepted: profile.terms_accepted ?? false,
        preferredCurrency: profile.preferred_currency ?? 'PEN',
      };
      setUser(mergedUser);
      setLoading(false);

      if (!profile.profile_complete) {
        router.push('/complete-profile');
      }
    } else {
      const newProfile = {
        id: uid,
        email: authUser.email ?? '',
        display_name: authUser.displayName ?? '',
        photo_url: authUser.photoURL ?? '',
        phone: '',
        account_mode: 'simple' as AccountMode,
        selected_account_id: ALL_ACCOUNTS,
        profile_complete: false,
        terms_accepted: false,
        preferred_currency: 'PEN',
      };
      await setDoc(docRef, newProfile);
      setUser({
        uid,
        email: authUser.email ?? null,
        displayName: newProfile.display_name,
        photoURL: newProfile.photo_url,
        phone: '',
        accountMode: 'simple',
        selectedAccountId: ALL_ACCOUNTS,
        profileComplete: false,
        termsAccepted: false,
        preferredCurrency: 'PEN',
      });
      setLoading(false);
      router.push('/complete-profile');
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    router.push('/login');
  };

  const deleteUserAccount = async () => {
    if (!user) throw new Error("No hay usuario autenticado.");
    await deleteDoc(doc(db, 'profiles', user.uid));
    await signOut(auth);
    setUser(null);
    router.push('/login');
  };

  const updateUserAccountMode = async (mode: AccountMode) => {
    if (!user) return;
    if (user.accountMode === 'simple' && mode === 'pro') {
      const accountsRef = collection(db, 'accounts');
      const q = query(accountsRef, where('user_id', '==', user.uid));
      const querySnapshot = await getDocs(q);
      const accts = querySnapshot.docs.map(d => ({ id: d.id, ...d.data() }));

      const hasGeneral = accts.some((a: any) => a.name === 'General');
      for (const acct of accts as any[]) {
        if (acct.name !== 'General') {
          await deleteDoc(doc(db, 'accounts', acct.id));
        }
      }
      if (!hasGeneral) {
        const newAcctRef = doc(collection(db, 'accounts'));
        await setDoc(newAcctRef, { user_id: user.uid, name: 'General', initial_balance: 0 });
      }
    }
    await updateDoc(doc(db, 'profiles', user.uid), { account_mode: mode });
    setUser(prev => prev ? { ...prev, accountMode: mode } : null);
  };

  const updateUserSelectedAccount = async (accountId: string) => {
    if (!user) return;
    await updateDoc(doc(db, 'profiles', user.uid), { selected_account_id: accountId });
    setUser(prev => prev ? { ...prev, selectedAccountId: accountId } : null);
  };

  const updateUserProfileFn = async (data: { displayName?: string; photoURL?: string; phone?: string }) => {
    if (!user) return;
    const updates: Record<string, any> = {};
    if (data.displayName) updates.display_name = data.displayName;
    if (data.photoURL) updates.photo_url = data.photoURL;
    if (data.phone !== undefined) updates.phone = data.phone;

    await updateDoc(doc(db, 'profiles', user.uid), updates);
    if (data.displayName && auth.currentUser) {
      await updateProfile(auth.currentUser, { displayName: data.displayName });
    }
    setUser(prev => prev ? { ...prev, ...data } : null);
  };

  const updateUserEmailFn = async (newEmail: string) => {
    if (!user || !auth.currentUser) return;
    await updateEmail(auth.currentUser, newEmail);
    await updateDoc(doc(db, 'profiles', user.uid), { email: newEmail });
    setUser(prev => prev ? { ...prev, email: newEmail } : null);
  };

  const updateUserPasswordFn = async (newPassword: string) => {
    if (!auth.currentUser) return;
    await updatePassword(auth.currentUser, newPassword);
  };

  const completeUserProfile = async (data: { displayName: string; currency: string; termsAccepted: boolean; phone?: string }) => {
    if (!user || !auth.currentUser) return;
    await updateDoc(doc(db, 'profiles', user.uid), {
      display_name: data.displayName,
      preferred_currency: data.currency,
      terms_accepted: data.termsAccepted,
      profile_complete: true,
      phone: data.phone ?? '',
    });
    await updateProfile(auth.currentUser, { displayName: data.displayName });
    setUser(prev => prev ? {
      ...prev,
      displayName: data.displayName,
      preferredCurrency: data.currency,
      termsAccepted: data.termsAccepted,
      profileComplete: true,
      phone: data.phone ?? '',
    } : null);
    router.push('/dashboard');
  };

  const value = {
    user, loading, logout, deleteUserAccount,
    updateUserAccountMode, updateUserSelectedAccount,
    updateUserProfile: updateUserProfileFn,
    updateUserEmail: updateUserEmailFn,
    updateUserPassword: updateUserPasswordFn,
    completeUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
