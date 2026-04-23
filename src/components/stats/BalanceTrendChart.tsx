
"use client";

import { useState, useMemo } from "react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  TooltipProps,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTransactions } from "@/hooks/use-transactions";
import { useCurrency } from "@/hooks/use-currency";
import { useAccounts } from "@/hooks/use-accounts";
import {
  subDays,
  startOfDay,
  format,
  eachDayOfInterval,
  addDays,
} from "date-fns";
import { es } from "date-fns/locale";
import { parseDateUTC } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { ArrowUp, ArrowDown } from "lucide-react";
import { Loader2, Plus } from "lucide-react";

const PercentageChange = ({ value }: { value: number }) => {
  const isPositive = value >= 0;
  const isInfinite = !isFinite(value);
  const isNan = isNaN(value);

  if (isNan || (Math.abs(value) < 0.01 && !isInfinite)) {
    return null; // Don't show if there's no significant change or NaN
  }

  const displayValue = isInfinite ? "100" : Math.abs(value).toFixed(0);

  return (
    <Badge
      variant="secondary"
      className={cn(
        "font-medium text-xs h-6",
        isPositive
          ? "bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400"
          : "bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400"
      )}
    >
      {isPositive ? (
        <ArrowUp className="h-3 w-3 mr-1" />
      ) : (
        <ArrowDown className="h-3 w-3 mr-1" />
      )}
      {displayValue}%
    </Badge>
  );
};

const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background/80 backdrop-blur-sm border border-border rounded-xl p-2.5 text-xs shadow-lg">
        <p className="font-bold mb-1">{label}</p>
        <p className="text-primary font-medium">
          Saldo:{" "}
          {new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency: "PEN", // Note: This should ideally come from useCurrency hook
          }).format(payload[0].value!)}
        </p>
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

export function BalanceTrendChart() {
  const { transactions, isLoading: transactionsLoading } = useTransactions();
  const { accounts, isLoading: accountsLoading } = useAccounts();
  const { currency } = useCurrency();
  const isMobile = useIsMobile();
  const isLoading = transactionsLoading || accountsLoading;

  const { chartData, currentPeriodBalance, balanceChangePercentage } =
    useMemo(() => {
      if (isLoading)
        return { chartData: [], currentPeriodBalance: 0, balanceChangePercentage: 0 };

      const timePeriodDays = 30;
      const end = startOfDay(new Date());
      const start = startOfDay(subDays(end, timePeriodDays - 1));

      // Calculate initial balance at the beginning of the period
      const totalInitialBalance = accounts.reduce(
        (sum, acc) => sum + acc.initialBalance,
        0
      );

      // Get transactions before the start date to calculate the starting balance
      const sortedAllTransactions = [...transactions].sort(
        (a, b) => parseDateUTC(a.date).getTime() - parseDateUTC(b.date).getTime()
      );

      let balanceAtStart = totalInitialBalance;
      sortedAllTransactions.forEach((t) => {
        if (parseDateUTC(t.date) < start) {
          balanceAtStart += t.type === "income" ? t.amount : -t.amount;
        }
      });
      
      const balanceAtPrevPeriodStart = sortedAllTransactions.filter(t => parseDateUTC(t.date) < subDays(start, timePeriodDays))
          .reduce((bal, t) => bal + (t.type === 'income' ? t.amount : -t.amount), totalInitialBalance);


      const days = eachDayOfInterval({ start, end });
      let runningBalance = balanceAtStart;

      const dailyBalances: { date: string; Saldo: number }[] = [];
      const transactionsInPeriod = sortedAllTransactions.filter(t => {
          const d = parseDateUTC(t.date);
          return d >= start && d <= end;
      });

      let transactionIndex = 0;
      days.forEach(day => {
          while (
              transactionIndex < transactionsInPeriod.length &&
              startOfDay(parseDateUTC(transactionsInPeriod[transactionIndex].date)).getTime() === day.getTime()
          ) {
              const t = transactionsInPeriod[transactionIndex];
              runningBalance += t.type === 'income' ? t.amount : -t.amount;
              transactionIndex++;
          }
          dailyBalances.push({
              date: format(day, "d MMM", { locale: es }),
              Saldo: runningBalance,
          });
      });
      
      const currentPeriodBalance = dailyBalances[dailyBalances.length - 1]?.Saldo || 0;
      
      const prevPeriodEndBalance = sortedAllTransactions.filter(t => parseDateUTC(t.date) < start)
          .reduce((bal, t) => bal + (t.type === 'income' ? t.amount : -t.amount), totalInitialBalance);
      
      let balanceChange = 0;
      if (prevPeriodEndBalance !== 0) {
          balanceChange = ((currentPeriodBalance - prevPeriodEndBalance) / Math.abs(prevPeriodEndBalance)) * 100;
      } else if (currentPeriodBalance > 0) {
          balanceChange = 100;
      }


      return {
        chartData: dailyBalances,
        currentPeriodBalance,
        balanceChangePercentage: balanceChange,
      };
    }, [isLoading, transactions, accounts]);

  const currencyFormatter = (value: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: currency,
    }).format(value);
  };

  const tickFormatter = (value: number) => {
    if (value === 0) return "0";
    return `${(value / 1000).toLocaleString()} mil`;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Tendencia de saldo</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>Tendencia de saldo</CardTitle>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">vs periodo anterior</p>
            <PercentageChange value={balanceChangePercentage} />
          </div>
        </div>
        <div className="pt-4">
            <p className="text-xs text-muted-foreground uppercase">Este Mes</p>
            <p className="text-2xl font-bold">{currencyFormatter(currentPeriodBalance)}</p>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart
            data={chartData}
            margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorSaldo" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="hsl(var(--primary))"
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor="hsl(var(--primary))"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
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
              domain={['dataMin - 500', 'dataMax + 500']}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: "hsl(var(--primary))", strokeDasharray: '3 3' }}
            />
            <Area
              type="monotone"
              dataKey="Saldo"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorSaldo)"
              dot={false}
              activeDot={<CustomActiveDot />}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
