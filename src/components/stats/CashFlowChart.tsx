
"use client";

import { useState, useMemo } from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTransactions } from "@/hooks/use-transactions";
import { useCurrency } from "@/hooks/use-currency";
import { subDays, startOfDay, format, eachDayOfInterval } from 'date-fns';
import { es } from 'date-fns/locale';
import { parseDateUTC } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

type TimeRange = '7d' | '30d' | '90d';

const CustomLegend = (props: any) => {
    const { payload } = props;
    return (
        <div className="flex justify-center items-center gap-4 text-xs mt-2">
            {payload.map((entry: any, index: number) => {
                let color;
                switch (entry.value) {
                    case 'Ingreso':
                        color = 'hsl(var(--success))';
                        break;
                    case 'Gasto':
                        color = 'hsl(var(--destructive))';
                        break;
                    case 'Flujo de fondos':
                        color = 'hsl(var(--primary))';
                        break;
                    default:
                        color = entry.color;
                }
                return (
                    <div key={`item-${index}`} className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }}></span>
                        <span>{entry.value}</span>
                    </div>
                );
            })}
        </div>
    );
};


export function CashFlowChart() {
    const [timeRange, setTimeRange] = useState<TimeRange>('30d');
    const { transactions } = useTransactions();
    const { currency } = useCurrency();
    const isMobile = useIsMobile();
    
    const now = startOfDay(new Date());

    const dateRanges: Record<TimeRange, { start: Date; end: Date }> = {
        '7d': { start: startOfDay(subDays(now, 6)), end: now },
        '30d': { start: startOfDay(subDays(now, 29)), end: now },
        '90d': { start: startOfDay(subDays(now, 89)), end: now },
    };

    const data = useMemo(() => {
        const { start, end } = dateRanges[timeRange];
        const days = eachDayOfInterval({ start, end });

        return days.map(day => {
            const formattedDisplayDate = format(day, 'd MMM', { locale: es });
            const transactionsOnDay = transactions.filter(
                t => format(parseDateUTC(t.date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
            );

            const income = transactionsOnDay
                .filter(t => t.type === 'income')
                .reduce((acc, t) => acc + t.amount, 0);

            const expense = transactionsOnDay
                .filter(t => t.type === 'expense')
                .reduce((acc, t) => acc + t.amount, 0);

            return { 
                date: formattedDisplayDate, 
                Ingreso: income, 
                Gasto: -expense, // Expenses are negative
                'Flujo de fondos': income - expense 
            };
        });
    }, [transactions, timeRange, dateRanges]);


    const currencyFormatter = (value: number) => {
        return new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency: currency,
        }).format(value);
    }
    
    const tickFormatter = (value: number) => {
        if (value === 0) return '0';
        return `${(value / 1000).toLocaleString()}K`;
    }
    
    const CustomTooltip = ({ active, payload, label }: any) => {
      if (active && payload && payload.length) {
        const ingreso = payload.find((p: any) => p.dataKey === 'Ingreso')?.value || 0;
        const gasto = payload.find((p: any) => p.dataKey === 'Gasto')?.value || 0;
        const flujo = payload.find((p: any) => p.dataKey === 'Flujo de fondos')?.value || 0;

        return (
          <div className="bg-background/80 backdrop-blur-sm border border-border rounded-xl p-2.5 text-xs shadow-lg">
            <p className="font-bold mb-1">{label}</p>
            <p className="text-green-500">Ingreso: {currencyFormatter(ingreso)}</p>
            <p className="text-red-500">Gasto: {currencyFormatter(Math.abs(gasto))}</p>
            <p className="text-foreground mt-1 font-medium">Flujo: {currencyFormatter(flujo)}</p>
          </div>
        );
      }
      return null;
    };
    
    const CustomActiveDot = (props: any) => {
        const { cx, cy } = props;
        return (
          <g>
            <circle cx={cx} cy={cy} r={8} fill="hsl(var(--primary))" fillOpacity={0.2} />
            <circle cx={cx} cy={cy} r={4} fill="hsl(var(--primary))" stroke="hsl(var(--background))" strokeWidth={2} />
          </g>
        );
    };


    return (
        <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                      <CardTitle className="text-xl whitespace-nowrap">Tendencia del flujo de caja</CardTitle>
                      <CardDescription>
                          Análisis de ingresos y gastos durante el período seleccionado.
                      </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                      {(['7d', '30d', '90d'] as TimeRange[]).map(range => (
                          <Button
                              key={range}
                              variant={timeRange === range ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => setTimeRange(range)}
                              className="w-full md:w-auto"
                          >
                              {range === '7d' && '7 Días'}
                              {range === '30d' && '30 Días'}
                              {range === '90d' && '90 Días'}
                          </Button>
                      ))}
                  </div>
              </div>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={isMobile ? 250 : 300}>
                    <ComposedChart data={data} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                         <XAxis 
                            dataKey="date" 
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis 
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={tickFormatter}
                        />
                        <Tooltip
                            cursor={{ fill: 'hsla(var(--accent) / 0.5)'}}
                            content={<CustomTooltip />}
                        />
                        <Legend content={<CustomLegend />} />
                        <ReferenceLine y={0} stroke="hsl(var(--border))" strokeDasharray="3 3" />
                        <Bar dataKey="Ingreso" fill="hsl(var(--success))" barSize={5} />
                        <Bar dataKey="Gasto" fill="hsl(var(--destructive))" barSize={5} />
                        <Line type="monotone" dataKey="Flujo de fondos" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} activeDot={<CustomActiveDot />} />
                    </ComposedChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}
