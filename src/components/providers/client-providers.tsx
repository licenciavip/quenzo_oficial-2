
"use client";

import { type ReactNode } from "react";
import { CurrencyProvider } from "@/hooks/use-currency";
import { AccountsProvider } from "@/hooks/use-accounts";
import { CategoriesProvider } from "@/hooks/use-categories";
import { TransactionsProvider } from "@/hooks/use-transactions";
import { NotificationsProvider } from "@/hooks/use-notifications";
import { WeeklyAnalysisProvider } from "@/hooks/use-weekly-analysis";
import { BudgetsProvider } from "@/hooks/use-budgets";

export function ClientProviders({ children }: { children: ReactNode }) {
  return (
    <CurrencyProvider>
      <AccountsProvider>
        <CategoriesProvider>
          <BudgetsProvider>
            <TransactionsProvider>
              <NotificationsProvider>
                <WeeklyAnalysisProvider>
                  {children}
                </WeeklyAnalysisProvider>
              </NotificationsProvider>
            </TransactionsProvider>
          </BudgetsProvider>
        </CategoriesProvider>
      </AccountsProvider>
    </CurrencyProvider>
  );
}

