import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";

interface StatCardProps {
  title: string;
  amount: number;
  icon: LucideIcon;
  variant?: "default" | "success" | "destructive";
}

export function StatCard({ title, amount, icon: Icon, variant = "default" }: StatCardProps) {
  const { currency } = useCurrency();
  const formattedAmount = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: currency,
  }).format(amount);

  const colorClasses = {
    default: "text-primary",
    success: "text-green-600 dark:text-green-500",
    destructive: "text-red-600 dark:text-red-500",
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className={cn("h-5 w-5", colorClasses[variant])} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{formattedAmount}</div>
      </CardContent>
    </Card>
  );
}
