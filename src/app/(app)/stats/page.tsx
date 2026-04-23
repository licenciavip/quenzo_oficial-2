
"use client";
import PageHeader from "@/components/shared/PageHeader";
import { BalanceTrendChart } from "@/components/stats/BalanceTrendChart";
import { CashFlowChart } from "@/components/stats/CashFlowChart";
import { CategoryChart } from "@/components/stats/CategoryChart";
import { TotalsChart } from "@/components/stats/TotalsChart";
import { CashFlowSummary } from "@/components/stats/CashFlowSummary";
import { CategoryTotals } from "@/components/stats/CategoryTotals";

export default function StatsPage() {

  return (
    <div className="space-y-8">
      <PageHeader
        title="Estadísticas"
        description="Analiza tus ingresos, gastos y categorías."
      />
      <div className="space-y-6">
        <BalanceTrendChart />
        <CashFlowChart />
        <CashFlowSummary />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CategoryChart />
            <TotalsChart />
        </div>
        <CategoryTotals />
      </div>
    </div>
  );
}
