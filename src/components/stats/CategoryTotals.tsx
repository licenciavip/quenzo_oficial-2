

"use client";

import React, { useMemo } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useTransactions } from "@/hooks/use-transactions";
import { useCategories } from "@/hooks/use-categories";
import { useCurrency } from "@/hooks/use-currency";
import { startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { parseDateUTC } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Badge } from "../ui/badge";

type Totals = {
    [categoryValue: string]: {
        total: number;
        subcategories: {
            [subcategoryValue: string]: number;
        };
    };
};

export function CategoryTotals() {
    const { transactions } = useTransactions();
    const { getCategoryByValue, getSubcategoryByValue } = useCategories();
    const { currency } = useCurrency();

    const { incomeTotals, expenseTotals } = useMemo(() => {
        const now = new Date();
        const monthStart = startOfMonth(now);
        const monthEnd = endOfMonth(now);

        const currentMonthTransactions = transactions.filter(t => {
            const transactionDate = parseDateUTC(t.date);
            return isWithinInterval(transactionDate, { start: monthStart, end: monthEnd });
        });

        const processTotals = (type: 'income' | 'expense') => {
            const totals: Totals = {};
            const filteredTransactions = currentMonthTransactions.filter(t => t.type === type);

            for (const t of filteredTransactions) {
                const [mainCatValue, subCatValue = 'uncategorized'] = t.category.split('/');

                if (!totals[mainCatValue]) {
                    totals[mainCatValue] = { total: 0, subcategories: {} };
                }
                totals[mainCatValue].total += t.amount;

                if (!totals[mainCatValue].subcategories[subCatValue]) {
                    totals[mainCatValue].subcategories[subCatValue] = 0;
                }
                totals[mainCatValue].subcategories[subCatValue] += t.amount;
            }
            return totals;
        };

        return {
            incomeTotals: processTotals('income'),
            expenseTotals: processTotals('expense'),
        };
    }, [transactions]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency: currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount);
    };

    const renderCategoryList = (totals: Totals, type: 'income' | 'expense') => {
        const sortedCategoryValues = Object.keys(totals).sort((a, b) => totals[b].total - totals[a].total);

        if (sortedCategoryValues.length === 0) {
            return (
                <div className="text-center py-10 text-muted-foreground text-sm">
                    No hay datos de {type === 'income' ? 'ingresos' : 'gastos'} para este mes.
                </div>
            );
        }

        return (
            <div className="space-y-4 text-sm">
                {sortedCategoryValues.map((categoryValue) => {
                    const category = getCategoryByValue(categoryValue);
                    const categoryData = totals[categoryValue];
                    const categoryLabel = category?.label || categoryValue.replace(/-/g, ' ');

                    const sortedSubcategoryValues = Object.keys(categoryData.subcategories).sort((a, b) => categoryData.subcategories[b] - categoryData.subcategories[a]);

                    return (
                        <div key={categoryValue}>
                            <h4 className="font-semibold capitalize">{categoryLabel}</h4>
                            <ul className="pl-4 mt-2 space-y-2">
                                {sortedSubcategoryValues.map((subValue) => {
                                    const subcategory = getSubcategoryByValue(categoryValue, subValue);
                                    const subLabel = subcategory?.label || subValue.replace(/-/g, ' ');
                                    const subTotal = categoryData.subcategories[subValue];

                                    return (
                                        <li key={subValue} className="flex justify-between items-center text-muted-foreground">
                                             <Badge variant={type === 'income' ? 'success' : 'destructive'} className="font-normal capitalize">{subLabel}</Badge>
                                            <span className={cn("font-medium", type === 'income' ? 'text-green-600' : 'text-red-600')}>
                                                {formatCurrency(subTotal)}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Informe de ingresos y gastos</CardTitle>
                <CardDescription>Resumen del mes actual por categoría.</CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="expense">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="income">Ingresos</TabsTrigger>
                        <TabsTrigger value="expense">Gastos</TabsTrigger>
                    </TabsList>
                    <TabsContent value="income" className="mt-4">
                        {renderCategoryList(incomeTotals, 'income')}
                    </TabsContent>
                    <TabsContent value="expense" className="mt-4">
                        {renderCategoryList(expenseTotals, 'expense')}
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
}
