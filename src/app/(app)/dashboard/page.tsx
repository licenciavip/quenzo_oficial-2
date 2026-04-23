
"use client";

import { useMemo, useState, useEffect } from "react";
import { useTransactions } from "@/hooks/use-transactions";
import { SubcategoryBarChart } from "@/components/dashboard/SubcategoryBarChart";
import { useCurrency } from "@/hooks/use-currency";
import { getMonth, getYear } from "date-fns";
import { MonthSelector } from "@/components/dashboard/MonthSelector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowDownLeft, ArrowUpRight, Loader2, Wallet } from "lucide-react";
import { useAccounts } from "@/hooks/use-accounts";
import { ALL_ACCOUNTS } from "@/components/dashboard/AccountSelector";
import { AccountList } from "@/components/dashboard/AccountList";
import { useAuth } from "@/hooks/use-auth";
import { Separator } from "@/components/ui/separator";
import { parseDateUTC } from "@/lib/utils";

export default function DashboardPage() {
  const { user, updateUserSelectedAccount } = useAuth();
  const { transactions, isLoading: transactionsLoading } = useTransactions();
  const { accounts, isLoading: accountsLoading, getDefaultAccount } = useAccounts();
  const { currency } = useCurrency();

  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedAccountId, setSelectedAccountId] = useState<string>(user?.selectedAccountId || ALL_ACCOUNTS);

  const isLoading = transactionsLoading || accountsLoading;
  const isProMode = user?.accountMode === 'pro';

  useEffect(() => {
    // Sync local state with persisted state from useAuth
    setSelectedAccountId(user?.selectedAccountId || ALL_ACCOUNTS);
  }, [user?.selectedAccountId]);

  const handleAccountChange = (accountId: string) => {
    setSelectedAccountId(accountId);
    updateUserSelectedAccount(accountId);
  }

  useEffect(() => {
    const getInitialDate = () => {
      if (!isLoading && transactions.length > 0) {
        const sortedTransactions = [...transactions].sort((a, b) => parseDateUTC(b.date).getTime() - parseDateUTC(a.date).getTime());
        if (sortedTransactions.length > 0) {
          return parseDateUTC(sortedTransactions[0].date);
        }
      }
      return new Date();
    };
    setCurrentDate(getInitialDate());
  }, [isLoading, transactions]);

  const accountBalances = useMemo(() => {
    const balances: Record<string, number> = {};
    // Initialize with initial balances
    accounts.forEach(acc => {
      balances[acc.id] = acc.initialBalance;
    });

    // Sort all transactions chronologically to calculate running balance
    const sortedTransactions = [...transactions].sort((a, b) => parseDateUTC(a.date).getTime() - parseDateUTC(b.date).getTime());

    // Apply each transaction to the corresponding account's balance
    sortedTransactions.forEach(t => {
      const accountId = t.accountId || getDefaultAccount()?.id;
      if (accountId && balances[accountId] !== undefined) {
        if (t.type === 'income') {
          balances[accountId] += t.amount;
        } else {
          balances[accountId] -= t.amount;
        }
      }
    });

    return balances;
  }, [accounts, transactions, getDefaultAccount]);


  const filteredTransactionsForMonth = useMemo(() => {
    const defaultAccount = getDefaultAccount();
    return transactions.filter((t) => {
      const transactionDate = parseDateUTC(t.date);
      // Filter by selected month and year
      const isDateMatch = getYear(transactionDate) === getYear(currentDate) &&
        getMonth(transactionDate) === getMonth(currentDate);

      if (!isDateMatch) return false;

      // In Pro mode, filter by the selected account
      if (isProMode) {
        const transactionAccountId = t.accountId || defaultAccount?.id;
        return selectedAccountId === ALL_ACCOUNTS || transactionAccountId === selectedAccountId;
      }

      // In Simple mode, show all transactions for the month
      return true;
    });
  }, [transactions, currentDate, selectedAccountId, isProMode, getDefaultAccount]);



  const totalIncome = filteredTransactionsForMonth
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpenses = filteredTransactionsForMonth
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + t.amount, 0);

  // The global balance is always the sum of all current account balances,
  // regardless of the selected month.
  const globalBalance = useMemo(() => {
    return Object.values(accountBalances).reduce((sum, bal) => sum + bal, 0);
  }, [accountBalances]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: currency,
    }).format(amount);
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const balanceLabel = () => {
    if (!isProMode) return "Balance General";
    if (selectedAccountId === ALL_ACCOUNTS) return "Balance Global";

    const selectedAccount = accounts.find(acc => acc.id === selectedAccountId);
    return selectedAccount ? `Balance de ${selectedAccount.name}` : "Balance de Cuenta";
  }

  const balanceToDisplay = () => {
    if (!isProMode || selectedAccountId === ALL_ACCOUNTS) {
      return globalBalance;
    }
    return accountBalances[selectedAccountId] || 0;
  }

  return (
    <div className="space-y-4">
      <div className="text-center space-y-4">
        <div>
          <p className="text-xs text-muted-foreground">{balanceLabel()}</p>
          <p className="text-3xl font-bold tracking-tight">{formatCurrency(balanceToDisplay())}</p>
        </div>
        {isProMode && (
          <AccountList
            selectedAccountId={selectedAccountId}
            onAccountChange={handleAccountChange}
            accountBalances={accountBalances}
            formatCurrency={formatCurrency}
          />
        )}
        <Separator className="my-2" />
        <MonthSelector
          currentDate={currentDate}
          onDateChange={setCurrentDate}
        />
      </div>


      <div className="grid gap-4 grid-cols-2">
        <Card className="bg-green-500/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800 dark:text-green-300">Ingresos</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-800 dark:text-green-300" />
          </CardHeader>
          <CardContent>
            <div className="text-base font-bold text-green-900 dark:text-green-200">{formatCurrency(totalIncome)}</div>
            <p className="text-xs text-muted-foreground">en el mes</p>
          </CardContent>
        </Card>
        <Card className="bg-red-500/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-800 dark:text-red-300">Gastos</CardTitle>
            <ArrowDownLeft className="h-4 w-4 text-red-800 dark:text-red-300" />
          </CardHeader>
          <CardContent>
            <div className="text-base font-bold text-red-900 dark:text-red-200">{formatCurrency(totalExpenses)}</div>
            <p className="text-xs text-muted-foreground">en el mes</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-2">
        <h2 className="text-lg font-semibold tracking-tight">Gastos por Subcategoría</h2>
        <SubcategoryBarChart transactions={filteredTransactionsForMonth} />
      </div>
    </div>
  );
}
