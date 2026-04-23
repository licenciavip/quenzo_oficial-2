
"use client";

import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAccounts } from "@/hooks/use-accounts";
import { Wallet } from "lucide-react";

export const ALL_ACCOUNTS = "all";

interface AccountSelectorProps {
    selectedAccountId: string;
    onAccountChange: (accountId: string) => void;
    className?: string;
}

export function AccountSelector({ selectedAccountId, onAccountChange, className }: AccountSelectorProps) {
    const { accounts } = useAccounts();

    return (
        <Select value={selectedAccountId} onValueChange={onAccountChange}>
            <SelectTrigger className={className || "w-full sm:w-[280px]"}>
                <Wallet className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Seleccionar cuenta..." />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL_ACCOUNTS}>Todas las Cuentas</SelectItem>
                {accounts.map(account => (
                    <SelectItem key={account.id} value={account.id}>
                        {account.name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
