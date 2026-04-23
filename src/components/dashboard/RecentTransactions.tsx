
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useCategories } from "@/hooks/use-categories";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useCurrency } from "@/hooks/use-currency";
import type { Transaction } from "@/types";
import { parseDateUTC } from "@/lib/utils";
import { Badge } from "../ui/badge";

interface RecentTransactionsProps {
  transactions: Transaction[];
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  const { getCategoryByValue, getSubcategoryByValue } = useCategories();
  const { currency } = useCurrency();
  
  const recentTransactions = transactions.slice(0, 5);

  const getTransactionCategoryInfo = (transaction: Transaction) => {
    const { category: categoryValue } = transaction;
    const [mainCategoryValue, subCategoryValue] = categoryValue.split('/');
    const mainCategory = getCategoryByValue(mainCategoryValue);
    
    const capitalize = (s: string) => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';

    if (!mainCategory) {
      const formattedCategory = mainCategoryValue.replace(/-/g, ' ');
      return { 
        categoryLabel: capitalize(formattedCategory) || "Desconocido",
        subcategoryLabel: subCategoryValue ? capitalize(subCategoryValue.replace(/-/g, ' ')) : "",
      };
    }
    
    let subCategory = null;
    if (subCategoryValue) {
      subCategory = getSubcategoryByValue(mainCategoryValue, subCategoryValue);
    }

    const categoryLabel = mainCategory.label;
    let subcategoryLabel = subCategory?.label || '';
    
    if (!subcategoryLabel && subCategoryValue) {
        if (subCategoryValue === 'other') {
           subcategoryLabel = mainCategory.type === 'income' ? `Otros ${mainCategory.label}` : 'Otros';
        } else {
           // Fallback: format the value to be readable
           subcategoryLabel = subCategoryValue.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        }
    }

    return {
        categoryLabel: capitalize(categoryLabel),
        subcategoryLabel: subcategoryLabel ? capitalize(subcategoryLabel) : '',
    };
  };

  const formatCurrency = (amount: number) => {
     return new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: currency,
      }).format(amount);
  }

  const renderContent = () => {
     if (recentTransactions.length === 0) {
      return (
        <div className="text-center py-12 text-muted-foreground">
          <p>No hay transacciones para esta selección.</p>
        </div>
      );
    }
    
    return (
      <div className="space-y-2">
        {recentTransactions.map((transaction) => {
          const { categoryLabel, subcategoryLabel } = getTransactionCategoryInfo(transaction);
          const amountPrefix = transaction.type === "income" ? "+" : "-";
          
          return (
            <Card key={transaction.id}>
              <CardContent className="p-4 flex items-start gap-4">
                  <div className="flex-1 min-w-0 space-y-1.5">
                      <p className="font-semibold text-sm truncate">{categoryLabel}</p>
                      
                      <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                        {subcategoryLabel && (
                            <Badge variant={transaction.type === 'income' ? 'success' : 'destructive'} className="font-normal">{subcategoryLabel}</Badge>
                        )}
                        {transaction.notes && (
                            <p className="truncate">{transaction.notes}</p>
                        )}
                      </div>

                  </div>
                  <div className="flex flex-col items-end gap-1">
                      <div className={cn(
                          "font-semibold text-sm text-right whitespace-nowrap",
                          transaction.type === "income" ? "text-green-600" : "text-destructive"
                        )}>
                          {amountPrefix}{formatCurrency(Math.abs(transaction.amount))}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {format(parseDateUTC(transaction.date), "d MMM", { locale: es })}
                      </p>
                  </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    )
  }

  return (
    <>
      {renderContent()}
    </>
  );
}
