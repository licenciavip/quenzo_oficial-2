"use client";

import { useMemo } from "react";
import { useBudgets } from "@/hooks/use-budgets";
import { useCurrency } from "@/hooks/use-currency";
import { useCategories } from "@/hooks/use-categories";
import type { Transaction } from "@/types";

interface SubcategoryBarChartProps {
    transactions: Transaction[];
}

interface BarData {
    subKey: string;
    label: string;
    actual: number;
    budget: number | null;
    color: string;
    pct: number | null;
}

const MIN_BAR_WIDTH = 90;

// Slightly lighten a hex color for gradient top
function lightenHex(hex: string, amount = 40): string {
    try {
        const n = parseInt(hex.replace("#", ""), 16);
        const r = Math.min(255, (n >> 16) + amount);
        const g = Math.min(255, ((n >> 8) & 0xff) + amount);
        const b = Math.min(255, (n & 0xff) + amount);
        return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
    } catch {
        return hex;
    }
}

export function SubcategoryBarChart({ transactions }: SubcategoryBarChartProps) {
    const { getCategoryByValue, getSubcategoryByValue } = useCategories();
    const { getColor, getBudget } = useBudgets();
    const { currency } = useCurrency();

    const formatter = (value: number) =>
        new Intl.NumberFormat("es-PE", {
            style: "currency",
            currency,
            maximumFractionDigits: 0,
        }).format(value);

    const data: BarData[] = useMemo(() => {
        const expenseTransactions = transactions.filter((t) => t.type === "expense");
        const totals: Record<string, { label: string; actual: number }> = {};

        expenseTransactions.forEach((t) => {
            const parts = t.category.split("/");
            const mainValue = parts[0];
            const subValue = parts[1] || "other";
            const subKey = `${mainValue}/${subValue}`;

            if (!totals[subKey]) {
                const mainCat = getCategoryByValue(mainValue);
                let label = "";
                if (subValue === "other") {
                    label = mainCat ? (mainCat.type === "income" ? `Otros ${mainCat.label}` : "Otros") : "Otros";
                } else {
                    const sub = getSubcategoryByValue(mainValue, subValue);
                    label = sub?.label || subValue.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
                }
                totals[subKey] = { label, actual: 0 };
            }
            totals[subKey].actual += t.amount;
        });

        return Object.entries(totals)
            .sort((a, b) => b[1].actual - a[1].actual)
            .map(([subKey, { label, actual }], index) => {
                const budgetEntry = getBudget(subKey);
                const budget = budgetEntry?.budget ?? null;
                const pct = budget && budget > 0 ? Math.round((actual / budget) * 100) : null;
                return { subKey, label, actual, budget, pct, color: getColor(subKey, index) };
            });
    }, [transactions, getCategoryByValue, getSubcategoryByValue, getColor, getBudget]);

    if (data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-14 gap-3">
                <div className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{
                        background: 'hsl(var(--primary) / 0.08)',
                        border: '1px solid hsl(var(--primary) / 0.15)',
                    }}
                >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="3" width="4" height="18" rx="1" />
                        <rect x="9" y="8" width="4" height="13" rx="1" />
                        <rect x="16" y="13" width="4" height="8" rx="1" />
                    </svg>
                </div>
                <p className="text-sm text-muted-foreground">Sin gastos en este período</p>
            </div>
        );
    }

    const maxVal = Math.max(...data.map((d) => Math.max(d.actual, d.budget ?? 0)));
    const totalWidth = Math.max(data.length * MIN_BAR_WIDTH, 300);

    return (
        <div className="w-full overflow-x-auto pb-2" style={{ WebkitOverflowScrolling: 'touch' }}>
            <div style={{ minWidth: totalWidth, paddingBottom: 4 }}>

                {/* Bars area — no Y-axis */}
                <div className="relative flex items-end justify-around gap-4 px-4" style={{ height: 160 }}>
                    {/* Subtle baseline */}
                    <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: 'hsl(var(--border) / 0.5)' }} />

                    {data.map((entry) => {
                        const barPct = maxVal > 0 ? (entry.actual / maxVal) : 0;
                        const budgetPct = entry.budget && maxVal > 0 ? (entry.budget / maxVal) : null;
                        const overBudget = entry.pct !== null && entry.pct >= 100;
                        const lightColor = lightenHex(entry.color);

                        return (
                            <div key={entry.subKey} className="group relative flex flex-col items-center justify-end" style={{ height: '100%', width: 44, flexShrink: 0 }}>
                                {/* Hover pill */}
                                <div className="absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20 pointer-events-none">
                                    <div className="px-2 py-0.5 rounded-full text-[10px] font-semibold text-white shadow-md"
                                        style={{ background: entry.color }}
                                    >
                                        {formatter(entry.actual)}
                                    </div>
                                </div>

                                {/* Budget dashed line */}
                                {budgetPct !== null && (
                                    <div className="absolute w-full left-0 pointer-events-none z-10"
                                        style={{ bottom: `${budgetPct * 160}px` }}
                                    >
                                        <div className="w-full h-[1.5px]" style={{
                                            background: `repeating-linear-gradient(90deg, ${entry.color} 0, ${entry.color} 4px, transparent 4px, transparent 8px)`,
                                            opacity: 0.65,
                                        }} />
                                    </div>
                                )}

                                {/* Bar */}
                                <div className="relative w-full rounded-t-xl overflow-hidden transition-transform duration-200 group-hover:scale-y-[1.03] origin-bottom"
                                    style={{
                                        height: `${Math.max(barPct * 100, 2)}%`,
                                        width: 44,
                                        background: `linear-gradient(180deg, ${lightColor} 0%, ${entry.color} 100%)`,
                                        boxShadow: `0 4px 14px ${entry.color}44, inset 0 1px 0 ${lightColor}99`,
                                        border: `1px solid ${entry.color}44`,
                                    }}
                                >
                                    <div className="absolute inset-x-0 top-0 h-1/3 rounded-t-xl"
                                        style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, transparent 100%)' }}
                                    />
                                    {overBudget && (
                                        <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-400 ring-1 ring-white/50" />
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* X-axis labels */}
                <div className="flex justify-around gap-4 px-4 pt-2">
                    {data.map((entry) => (
                        <div key={entry.subKey} className="flex flex-col items-center gap-1" style={{ width: 44, flexShrink: 0 }}>
                            <div className="w-1.5 h-1.5 rounded-full" style={{ background: entry.color, boxShadow: `0 0 5px ${entry.color}88` }} />
                            <span className="text-[10px] leading-tight text-center font-medium" style={{ color: 'hsl(var(--muted-foreground))', wordBreak: 'break-word' }}>
                                {entry.label}
                            </span>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
}
