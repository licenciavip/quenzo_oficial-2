
"use client";

import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useMemo } from "react";
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { es } from 'date-fns/locale';
import { useTransactions } from "@/hooks/use-transactions";
import { useCurrency } from "@/hooks/use-currency";
import { parseDateUTC } from "@/lib/utils";

export function OverviewChart() {
  const { transactions } = useTransactions();
  const { currency } = useCurrency();

  const data = useMemo(() => {
    const last30Days = eachDayOfInterval({
      start: subDays(new Date(), 29),
      end: new Date(),
    });

    return last30Days.map(day => {
      const formattedDate = format(day, 'd MMM', { locale: es });
      const transactionsOnDay = transactions.filter(
        t => format(parseDateUTC(t.date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
      );

      const income = transactionsOnDay
        .filter(t => t.type === 'income')
        .reduce((acc, t) => acc + t.amount, 0);

      const expense = transactionsOnDay
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => acc + t.amount, 0);

      return { date: formattedDate, Ingresos: income, Gastos: expense };
    });
  }, [transactions]);

  const currencyFormatter = (value: number) => {
    return new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: currency,
    }).format(value);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumen de Ingresos vs. Gastos</CardTitle>
        <CardDescription>Últimos 30 días</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--success))" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="hsl(var(--success))" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorGastos" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="date" 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => currencyFormatter(value)}
            />
            <Tooltip
              contentStyle={{ 
                backgroundColor: 'hsl(var(--background))',
                borderColor: 'hsl(var(--border))',
                borderRadius: 'var(--radius)'
              }}
              formatter={currencyFormatter}
            />
            <Area
              type="monotone"
              dataKey="Ingresos"
              stroke="hsl(var(--success))"
              fillOpacity={1}
              fill="url(#colorIngresos)"
              dot={false}
            />
            <Area 
                type="monotone" 
                dataKey="Gastos" 
                stroke="hsl(var(--destructive))" 
                fillOpacity={1} 
                fill="url(#colorGastos)" 
                dot={false} 
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
