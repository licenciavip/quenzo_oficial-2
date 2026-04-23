
"use client";

import { useState, useMemo } from "react";
import { useTransactions } from "@/hooks/use-transactions";
import { useCurrency } from "@/hooks/use-currency";
import { subDays, startOfDay, differenceInDays } from "date-fns";
import { parseDateUTC } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Separator } from "../ui/separator";

type TimeRange = '7d' | '30d' | '90d';

export function CashFlowSummary() {
    const [timeRange, setTimeRange] = useState<TimeRange>('30d');
    const { transactions } = useTransactions();
    const { currency } = useCurrency();

    const now = startOfDay(new Date());

    const dateRanges: Record<TimeRange, { start: Date; end: Date, days: number }> = {
        '7d': { start: startOfDay(subDays(now, 6)), end: now, days: 7 },
        '30d': { start: startOfDay(subDays(now, 29)), end: now, days: 30 },
        '90d': { start: startOfDay(subDays(now, 89)), end: now, days: 90 },
    };

    const data = useMemo(() => {
        const { start, end, days } = dateRanges[timeRange];
        const filteredTransactions = transactions.filter(t => {
            const transactionDate = parseDateUTC(t.date);
            return transactionDate >= start && transactionDate <= end;
        });

        const incomeTransactions = filteredTransactions.filter(t => t.type === 'income');
        const expenseTransactions = filteredTransactions.filter(t => t.type === 'expense');

        const incomeTotal = incomeTransactions.reduce((acc, t) => acc + t.amount, 0);
        const expenseTotal = expenseTransactions.reduce((acc, t) => acc + t.amount, 0);

        return {
            incomeCount: incomeTransactions.length,
            expenseCount: expenseTransactions.length,
            incomeTotal,
            expenseTotal,
            incomeDailyAvg: incomeTotal / days,
            expenseDailyAvg: expenseTotal / days,
            incomeTxnAvg: incomeTransactions.length > 0 ? incomeTotal / incomeTransactions.length : 0,
            expenseTxnAvg: expenseTransactions.length > 0 ? expenseTotal / expenseTransactions.length : 0,
            cashFlow: incomeTotal - expenseTotal,
        }
    }, [transactions, timeRange, dateRanges]);

    const formatCurrency = (amount: number) => {
       if (currency === 'PEN') {
         return `S/. ${new Intl.NumberFormat("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)}`;
       }
       return new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
       }).format(amount);
    }
    
    const timeRangeText = {
        '7d': 'ÚLTIMOS 7 DÍAS',
        '30d': 'ÚLTIMOS 30 DÍAS',
        '90d': 'ÚLTIMOS 90 DÍAS'
    }
    
    const SummaryRow = ({ label, incomeValue, expenseValue }: {label:string, incomeValue: string | number, expenseValue: string | number}) => (
        <div className="grid grid-cols-3 items-center py-3 border-b border-muted/50">
            <div className="text-muted-foreground">{label}</div>
            <div className="text-right text-green-600">{incomeValue}</div>
            <div className="text-right text-red-600">{expenseValue}</div>
        </div>
    )

    return (
        <Card>
            <CardHeader>
                <CardTitle>Resumen de Flujo de Caja</CardTitle>
                <CardDescription>
                    Análisis de ingresos y gastos para el período seleccionado.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                    {(['7d', '30d', '90d'] as TimeRange[]).map(range => (
                        <Button
                            key={range}
                            variant={timeRange === range ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setTimeRange(range)}
                        >
                            {range === '7d' && '7 Días'}
                            {range === '30d' && '30 Días'}
                            {range === '90d' && '90 Días'}
                        </Button>
                    ))}
                </div>
                
                <div className="text-xs sm:text-sm">
                    <div className="grid grid-cols-3 items-center font-medium border-b border-muted/50 pb-3">
                        <p className="col-span-1 text-muted-foreground">{timeRangeText[timeRange]}</p>
                        <p className="text-right text-green-600">Ingresos</p>
                        <p className="text-right text-red-600">Gastos</p>
                    </div>

                    <div className="space-y-1">
                        <SummaryRow label="Cantidad" incomeValue={data.incomeCount} expenseValue={data.expenseCount} />
                        <SummaryRow label="Promedio (Diario)" incomeValue={formatCurrency(data.incomeDailyAvg)} expenseValue={formatCurrency(data.expenseDailyAvg)} />
                        <SummaryRow label="Promedio (Registro)" incomeValue={formatCurrency(data.incomeTxnAvg)} expenseValue={formatCurrency(data.expenseTxnAvg)} />
                        
                        <div className="grid grid-cols-3 items-center py-3 font-semibold">
                            <div className="">Total</div>
                            <div className="text-right text-green-600">{formatCurrency(data.incomeTotal)}</div>
                            <div className="text-right text-red-600">{formatCurrency(data.expenseTotal)}</div>
                        </div>
                    </div>
                     <Separator className="my-2" />
                    <div className="flex justify-between items-center p-2 rounded-lg bg-muted/50">
                        <span className="font-semibold text-base sm:text-lg">Flujo de fondos</span>
                        <span className={cn("text-base sm:text-lg font-bold", data.cashFlow >= 0 ? "text-green-600" : "text-red-600")}>
                            {formatCurrency(data.cashFlow)}
                        </span>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
