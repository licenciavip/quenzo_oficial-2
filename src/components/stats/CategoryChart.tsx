
"use client";

import { useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useTransactions } from "@/hooks/use-transactions";
import { useCategories } from "@/hooks/use-categories";
import { useCurrency } from "@/hooks/use-currency";
import { subDays, startOfDay } from 'date-fns';
import { parseDateUTC } from "@/lib/utils";

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export function CategoryChart() {
  const { transactions } = useTransactions();
  const { categories, getCategoryByValue } = useCategories();
  const { currency } = useCurrency();

  const data = useMemo(() => {
     const end = startOfDay(new Date());
     const start = startOfDay(subDays(end, 29));

    const expenseTransactions = transactions.filter(
      (t) => {
        const transactionDate = parseDateUTC(t.date);
        return t.type === "expense" && transactionDate >= start && transactionDate <= end
      }
    );
    
    const categoryTotals = expenseTransactions.reduce((acc, t) => {
      const mainCategoryValue = t.category.split('/')[0];
      const category = getCategoryByValue(mainCategoryValue);
      const categoryLabel = category?.label || mainCategoryValue;
      
      if (!acc[categoryLabel]) {
        let categoryIndex = categories.findIndex(c => c.value === mainCategoryValue);
        // Fallback color if category not found, to prevent black color
        if (categoryIndex === -1) {
            categoryIndex = 4; // Use a fallback color index
        }
        acc[categoryLabel] = { 
            name: categoryLabel, 
            value: 0, 
            color: COLORS[categoryIndex % COLORS.length]
        };
      }
      acc[categoryLabel].value += t.amount;
      return acc;
    }, {} as { [key: string]: { name: string, value: number, color: string } });

    return Object.values(categoryTotals).sort((a,b) => b.value - a.value);
  }, [transactions, getCategoryByValue, categories]);

  const currencyFormatter = (value: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: currency,
    }).format(value);
  };
  
  const CustomLegend = (props: any) => {
    const { payload } = props;
    return (
      <ul className="flex flex-col space-y-2 text-xs text-muted-foreground">
        {payload.map((entry: any, index: number) => (
            <li key={`item-${index}`} className="flex items-center">
              <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: entry.color }} />
              <span className="flex-1">{entry.value}</span>
              <span className="font-semibold">{currencyFormatter(entry.payload.value)}</span>
            </li>
          )
        )}
      </ul>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gastos por Categoría</CardTitle>
        <CardDescription>
          Desglose de gastos de los últimos 30 días.
        </CardDescription>
      </CardHeader>
      <CardContent>
         {data.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                 <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={100}
                            innerRadius={60}
                            paddingAngle={2}
                            cornerRadius={8}
                            fill="#8884d8"
                            dataKey="value"
                            nameKey="name"
                            stroke="hsl(var(--background))"
                            label={(props) => {
                                const RADIAN = Math.PI / 180;
                                const { cx, cy, midAngle, outerRadius, percent } = props;
                                const radius = outerRadius + 15;
                                const x  = cx + radius * Math.cos(-midAngle * RADIAN);
                                const y = cy  + radius * Math.sin(-midAngle * RADIAN);

                                return (
                                <text x={x} y={y} fill="hsl(var(--foreground))" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="text-xs">
                                    {`${(percent * 100).toFixed(0)}%`}
                                </text>
                                );
                            }}
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip 
                            cursor={{ fill: 'hsla(var(--accent) / 0.5)'}}
                            contentStyle={{ 
                                backgroundColor: 'hsl(var(--background) / 0.8)',
                                backdropFilter: 'blur(4px)',
                                borderColor: 'hsl(var(--border))',
                                borderRadius: 'var(--radius)'
                            }}
                            formatter={currencyFormatter}
                        />
                    </PieChart>
                </ResponsiveContainer>
                 <div className="max-h-[250px] overflow-y-auto">
                    <CustomLegend payload={data.map((entry, index) => ({
                            value: entry.name,
                            type: 'rect',
                            id: `ID-${index}`,
                            color: entry.color,
                            payload: entry
                        }))} 
                    />
                </div>
            </div>
        ) : (
            <div className="text-center py-12 text-muted-foreground">
                <p>No hay datos de gastos para mostrar.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
