import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';

/**
 * Fetches the category structure for a given user.
 * Used by the webhook to provide context to the AI model.
 */
export const getCategoriesForUser = async (userId: string) => {
  const docRef = doc(db, 'user_categories', userId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data();
    if (data?.items) {
      return data.items.map((c: any) => ({
        label: c.label,
        value: c.value,
        subcategories: c.subcategories?.map((s: any) => ({ label: s.label, value: s.value })) || [],
      }));
    }
  }
  return [];
};

/**
 * Fetches the ID of the 'General' account for a given user.
 */
export const getGeneralAccountId = async (userId: string): Promise<string | null> => {
  const q = query(collection(db, 'accounts'), where('user_id', '==', userId), where('name', '==', 'General'));
  const snap = await getDocs(q);
  if (!snap.empty) {
    return snap.docs[0].id;
  }
  return null;
};

export const generateUniqueCategoryValue = (name: string) => {
  const sanitized = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, '');
  return `${sanitized}-${Date.now()}`;
};
