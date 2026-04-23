
export type Account = {
    id: string;
    name: string;
    initialBalance: number;
    createdAt: Date;
}

export type Transaction = {
    id: string;
    accountId: string;
    amount: number;
    type: "income" | "expense";
    category: string;
    date: Date;
    notes: string;
    createdAt: Date;
};

export type Subcategory = {
    value: string;
    label: string;
}

export type Category = {
    value: string;
    label: string;
    type: 'income' | 'expense';
    subcategories?: Subcategory[];
}

export type SubcategoryBudget = {
    subcategoryValue: string;
    budget: number;
    color: string;
    notifyEnabled: boolean;
};

export type UserBudgets = {
    items: Record<string, SubcategoryBudget>;
    globalNotifyThreshold: number; // percentage 1-100, shared by all subcategories
};

export type AccountMode = 'simple' | 'pro';

export type AppUser = {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL?: string | null;
    phone?: string;
    accountMode: AccountMode;
    selectedAccountId?: string;
    profileComplete?: boolean;
    termsAccepted?: boolean;
    preferredCurrency?: string;
}

export type Notification = {
    id: string;
    title: string;
    message: string;
    read: boolean;
    createdAt: Date;
    userId?: string;
    readBy?: { [userId: string]: boolean };
    cta?: {
        label: string;
        url: string;
    }
}
