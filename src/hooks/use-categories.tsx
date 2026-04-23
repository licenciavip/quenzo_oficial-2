"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from './use-auth';
import type { Category, Subcategory } from '@/types';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';

interface CategoriesContextType {
  categories: Category[];
  addCategory: (category: Omit<Category, 'value'> & { value?: string }) => Promise<string>;
  updateCategory: (category: Category) => void;
  deleteCategory: (value: string) => void;
  addSubcategory: (parentValue: string, subcategory: Omit<Subcategory, 'value'> & { value?: string }) => Promise<void>;
  updateSubcategory: (parentValue: string, subcategory: Subcategory) => void;
  deleteSubcategory: (parentValue: string, subValue: string) => void;
  getCategoryByValue: (value: string) => Category | undefined;
  getSubcategoryByValue: (parentValue: string, subValue: string) => Subcategory | undefined;
  clearCategories: () => void;
}

const CategoriesContext = createContext<CategoriesContextType | undefined>(undefined);

const generateUniqueValue = (name: string) => {
  const sanitized = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, '');
  return `${sanitized}-${Date.now()}`;
};

export const CategoriesProvider = ({ children }: { children: ReactNode }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) { setCategories([]); return; }

    const docRef = doc(db, 'user_categories', user.uid);

    const unsubscribe = onSnapshot(docRef, async (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data?.items) {
          setCategories(data.items);
        } else {
          setCategories([]);
        }
      } else {
        await setDoc(docRef, { user_id: user.uid, items: [] });
        setCategories([]);
      }
    });

    return () => unsubscribe();
  }, [user]);

  const persist = async (newCategories: Category[]) => {
    if (!user) return;
    await setDoc(doc(db, 'user_categories', user.uid), {
      user_id: user.uid,
      items: newCategories
    }, { merge: true });
  };

  const addCategory = async (category: Omit<Category, 'value'>): Promise<string> => {
    const existingSubs = category.subcategories?.map(s => ({ ...s, value: s.value || generateUniqueValue(s.label) })) || [];
    if (existingSubs.length === 0) {
      existingSubs.push({ label: category.type === 'income' ? `Otros ${category.label}` : 'Otros', value: 'other' });
    }
    const newValue = generateUniqueValue(category.label);
    const newCategory: Category = { ...category, value: newValue, subcategories: existingSubs };
    const updated = [...categories, newCategory];
    setCategories(updated);
    await persist(updated);
    return newValue;
  };

  const updateCategory = (updatedCategory: Category) => {
    const updated = categories.map(c => c.value === updatedCategory.value ? updatedCategory : c);
    setCategories(updated);
    persist(updated);
  };

  const deleteCategory = (value: string) => {
    const updated = categories.filter(c => c.value !== value);
    setCategories(updated);
    persist(updated);
  };

  const addSubcategory = async (parentValue: string, subcategory: Omit<Subcategory, 'value'> & { value?: string }) => {
    const newSub = { ...subcategory, value: subcategory.value || generateUniqueValue(subcategory.label) };
    const updated = categories.map(c => {
      if (c.value !== parentValue) return c;
      const subs = c.subcategories || [];
      if (subs.some(s => s.value === newSub.value)) return c;
      return { ...c, subcategories: [...subs, newSub] };
    });
    setCategories(updated);
    await persist(updated);
  };

  const updateSubcategory = (parentValue: string, updatedSub: Subcategory) => {
    const updated = categories.map(c => c.value === parentValue
      ? { ...c, subcategories: c.subcategories?.map(s => s.value === updatedSub.value ? updatedSub : s) }
      : c);
    setCategories(updated);
    persist(updated);
  };

  const deleteSubcategory = (parentValue: string, subValue: string) => {
    const updated = categories.map(c => c.value === parentValue
      ? { ...c, subcategories: c.subcategories?.filter(s => s.value !== subValue) }
      : c);
    setCategories(updated);
    persist(updated);
  };

  const getCategoryByValue = (value: string) => categories.find(c => c.value === value);
  const getSubcategoryByValue = (parentValue: string, subValue: string) =>
    getCategoryByValue(parentValue)?.subcategories?.find(s => s.value === subValue);
  const clearCategories = () => { setCategories([]); persist([]); };

  return (
    <CategoriesContext.Provider value={{ categories, addCategory, updateCategory, deleteCategory, addSubcategory, updateSubcategory, deleteSubcategory, getCategoryByValue, getSubcategoryByValue, clearCategories }}>
      {children}
    </CategoriesContext.Provider>
  );
};

export const useCategories = (): CategoriesContextType => {
  const context = useContext(CategoriesContext);
  if (context === undefined) throw new Error('useCategories must be used within a CategoriesProvider');
  return context;
};
