
"use client";

import { useRouter } from 'next/navigation';
import PageHeader from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ArrowUp, ArrowDown, Lightbulb, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useWeeklyAnalysis } from '@/hooks/use-weekly-analysis';
import { Loader2 } from 'lucide-react';
import { useCurrency } from '@/hooks/use-currency';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

function PercentageChange({ value }: { value: number }) {
    const isPositive = value >= 0;
    const isZero = Math.abs(value) < 0.01;

    if (isZero) {
        return (
            <span className="text-sm text-muted-foreground flex items-center">
                Sin cambios
            </span>
        );
    }
    
    return (
        <span className={cn("text-sm font-semibold flex items-center", isPositive ? "text-green-600" : "text-red-600")}>
            {isPositive ? <ArrowUp className="h-4 w-4 mr-1" /> : <ArrowDown className="h-4 w-4 mr-1" />}
            {Math.abs(value).toFixed(1)}%
        </span>
    );
}

export default function WeeklyReportPage() {
  const router = useRouter();
  const { analysisData, loading } = useWeeklyAnalysis();
  const { currency } = useCurrency();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: currency,
    }).format(amount);
  }

  const expenseBreakdownData = useMemo(() => {
    return analysisData?.expenseBreakdown
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5) // Top 5 categories
        .map(item => ({
            name: item.category,
            total: item.amount,
        }));
  }, [analysisData]);

  if (loading) {
    return (
        <div className="flex h-full flex-col items-center justify-center text-muted-foreground gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-lg">Generando tu informe...</p>
        </div>
    );
  }

  if (!analysisData) {
      return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="shrink-0">
                    <ChevronLeft className="h-5 w-5" />
                    <span className="sr-only">Volver</span>
                </Button>
                <PageHeader
                    title="Informe Financiero Semanal"
                    description="Tu resumen de la última semana."
                />
            </div>
            <Alert variant="destructive">
                <AlertTitle>Error al cargar el informe</AlertTitle>
                <AlertDescription>
                    No se pudieron cargar los datos del análisis. Por favor, intenta generar el informe de nuevo desde la página de notificaciones.
                </AlertDescription>
            </Alert>
        </div>
      )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="shrink-0">
          <ChevronLeft className="h-5 w-5" />
          <span className="sr-only">Volver</span>
        </Button>
        <PageHeader
          title="Informe Financiero Semanal"
          description="Tu resumen con recomendaciones de la IA."
        />
      </div>

       <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ingresos</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(analysisData.totalIncome)}</div>
               <PercentageChange value={analysisData.comparison.incomeChangePercentage} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Gastos</CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(analysisData.totalExpenses)}</div>
              <PercentageChange value={analysisData.comparison.expenseChangePercentage} />
            </CardContent>
          </Card>
           <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ahorro Neto</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={cn("text-2xl font-bold", analysisData.netSavings >= 0 ? "text-green-600" : "text-red-600")}>
                {formatCurrency(analysisData.netSavings)}
              </div>
               <p className="text-xs text-muted-foreground">Ingresos - Gastos</p>
            </CardContent>
          </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Análisis de PocketPilot</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground italic">
            "{analysisData.conclusion}"
          </p>
        </CardContent>
      </Card>
      
       <Card>
        <CardHeader>
            <div className="flex items-center gap-3">
                <Lightbulb className="h-6 w-6 text-yellow-500" />
                <CardTitle>Recomendaciones para ti</CardTitle>
            </div>
        </CardHeader>
        <CardContent>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                {analysisData.recommendations.map((rec, index) => (
                    <li key={index}>{rec}</li>
                ))}
            </ul>
        </CardContent>
      </Card>

      {expenseBreakdownData && expenseBreakdownData.length > 0 && (
         <Card>
            <CardHeader>
              <CardTitle>Principales Categorías de Gasto</CardTitle>
              <CardDescription>
                Un vistazo rápido a dónde se fue tu dinero esta semana.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={expenseBreakdownData} layout="vertical" margin={{ left: 10, right: 30 }}>
                    <XAxis type="number" hide />
                    <YAxis 
                        dataKey="name" 
                        type="category" 
                        axisLine={false}
                        tickLine={false}
                        width={80}
                        tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <Tooltip 
                        cursor={{ fill: 'hsl(var(--accent))' }}
                        contentStyle={{
                            backgroundColor: 'hsl(var(--background) / 0.8)',
                            backdropFilter: 'blur(4px)',
                            borderColor: 'hsl(var(--border))',
                            borderRadius: 'var(--radius)'
                        }}
                        formatter={(value) => [formatCurrency(value as number), 'Total']}
                    />
                    <Bar dataKey="total" radius={[0, 4, 4, 0]} fill="hsl(var(--primary))" background={{ fill: 'hsl(var(--muted))', radius: 4 }} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
