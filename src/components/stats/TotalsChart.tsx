

"use client";

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTransactions } from "@/hooks/use-transactions";
import { useCurrency } from "@/hooks/use-currency";
import { subDays, startOfDay } from 'date-fns';
import { parseDateUTC } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { ArrowUp, ArrowDown } from "lucide-react";


const PercentageChange = ({ value }: { value: number }) => {
  const isPositive = value >= 0;
  const isInfinite = !isFinite(value);

  if (Math.abs(value) < 0.01 && !isInfinite) {
    return null; // Don't show if there's no significant change
  }
  
  const displayValue = isInfinite ? '100' : Math.abs(value).toFixed(0);

  return (
      <Badge variant="secondary" className={cn("font-medium text-xs h-6", isPositive ? "bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400" : "bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400")}>
        {isPositive ? <ArrowUp className="h-3 w-3 mr-1" /> : <ArrowDown className="h-3 w-3 mr-1" />}
        {displayValue}%
      </Badge>
  );
};


export function TotalsChart() {
    const { transactions } = useTransactions();
    const { currency } = useCurrency();
    const isMobile = useIsMobile();

    const { chartData, netFlowChange } = useMemo(() => {
        const end = startOfDay(new Date());
        const start = startOfDay(subDays(end, 29)); // Current 30-day period
        const prevEnd = startOfDay(subDays(end, 30));
        const prevStart = startOfDay(subDays(end, 59)); // Previous 30-day period
        
        const processPeriod = (startDate: Date, endDate: Date) => {
            const filtered = transactions.filter(t => {
                const transactionDate = parseDateUTC(t.date);
                return transactionDate >= startDate && transactionDate <= endDate;
            });
            const income = filtered.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
            const expense = filtered.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
            return { income, expense, net: income - expense };
        }

        const currentPeriod = processPeriod(start, end);
        const previousPeriod = processPeriod(prevStart, prevEnd);

        const calculateChange = (current: number, previous: number) => {
            if (previous === 0) {
              if (current > 0) return Infinity;
              if (current < 0) return -Infinity;
              return 0;
            }
            if (current === previous) return 0;
            return ((current - previous) / Math.abs(previous)) * 100;
        }
        
        const netFlowChange = calculateChange(currentPeriod.net, previousPeriod.net);

        const chartData = [
            { name: 'Ingresos', total: currentPeriod.income, fill: 'hsl(var(--success))'},
            { name: 'Gastos', total: currentPeriod.expense, fill: 'hsl(var(--destructive))'},
        ];

        return { chartData, netFlowChange };
    }, [transactions]);

    const currencyFormatter = (value: number) => {
        return new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency: currency,
        }).format(value);
    };
    
    const tickFormatter = (value: number) => {
        if (value === 0) return '0';
        return `${(value / 1000).toLocaleString()}K`;
    }
    
    return (
        <Card>
            <CardHeader className="flex flex-row justify-between items-start">
              <div>
                <CardTitle>Resumen de Totales</CardTitle>
                <CardDescription>
                    Ingresos y gastos de los últimos 30 días.
                </CardDescription>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">vs periodo anterior</p>
                <div className="flex flex-col items-end gap-1 mt-1">
                   <PercentageChange value={netFlowChange}/>
                </div>
              </div>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={150}>
                    <BarChart data={chartData} layout="vertical" barCategoryGap="35%" margin={{ left: 15, right: 10 }}>
                        <XAxis 
                            type="number" 
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={tickFormatter}
                        />
                        <YAxis 
                            type="category" 
                            dataKey="name"
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            width={isMobile ? 50 : 60}
                            interval={0}
                        />
                        <Tooltip
                            contentStyle={{ 
                                backgroundColor: 'hsl(var(--background) / 0.8)',
                                backdropFilter: 'blur(4px)',
                                borderColor: 'hsl(var(--border))',
                                borderRadius: 'var(--radius)'
                            }}
                            cursor={{fill: 'hsl(var(--accent))'}}
                            formatter={currencyFormatter}
                        />
                        <Bar dataKey="total" radius={[8, 8, 8, 8]} barSize={18} />
                    </BarChart>
                </ResponsiveContainer>
                 {isMobile && (
                    <div className="mt-4 space-y-2">
                        {chartData.map(item => (
                            <div key={item.name} className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">{item.name}</span>
                                <div className="flex items-center gap-2">
                                     <span className="font-semibold w-24 text-right">{currencyFormatter(item.total)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
