
"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { useAccounts } from "@/hooks/use-accounts";
import { PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ALL_ACCOUNTS } from './AccountSelector';
import type { Account } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { AccountForm } from './AccountForm';

interface AccountListProps {
    selectedAccountId: string;
    onAccountChange: (accountId: string) => void;
    accountBalances: Record<string, number>;
    formatCurrency: (amount: number) => string;
}

export function AccountList({ selectedAccountId, onAccountChange, accountBalances, formatCurrency }: AccountListProps) {
    const { accounts } = useAccounts();
    const totalBalance = Object.values(accountBalances).reduce((sum, bal) => sum + bal, 0);
    const [isAddAccountOpen, setAddAccountOpen] = useState(false);

    const AccountButton = ({ label, balance, isSelected, onClick }: { label: string, balance: number, isSelected: boolean, onClick: () => void }) => (
         <Button
            variant={isSelected ? 'default' : 'secondary'}
            size="sm"
            onClick={onClick}
            className="h-auto py-1.5 px-3 rounded-xl flex flex-col leading-tight shadow-lg"
        >
            <span className="font-semibold text-xs">{label}</span>
            <span className={cn("text-xs", isSelected ? "text-primary-foreground/70" : "text-secondary-foreground")}>{formatCurrency(balance)}</span>
        </Button>
    );

    return (
        <div className="flex items-center flex-wrap justify-center gap-2">
            <AccountButton
                label="Todas"
                balance={totalBalance}
                isSelected={selectedAccountId === ALL_ACCOUNTS}
                onClick={() => onAccountChange(ALL_ACCOUNTS)}
            />
            
            {accounts.map((account: Account) => (
                <AccountButton
                    key={account.id}
                    label={account.name}
                    balance={accountBalances[account.id] || 0}
                    isSelected={selectedAccountId === account.id}
                    onClick={() => onAccountChange(account.id)}
                />
            ))}

            <Dialog open={isAddAccountOpen} onOpenChange={setAddAccountOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline" size="icon" className="h-9 w-9 rounded-xl shadow-lg">
                         <PlusCircle className="h-4 w-4" />
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Añadir Nueva Cuenta</DialogTitle>
                    </DialogHeader>
                    <AccountForm onSuccess={() => setAddAccountOpen(false)} />
                </DialogContent>
            </Dialog>
        </div>
    );
}
