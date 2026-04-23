"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useCategories } from "@/hooks/use-categories";
import { useBudgets } from "@/hooks/use-budgets";
import { useCurrency } from "@/hooks/use-currency";
import {
    ChevronRight,
    ChevronDown,
    PiggyBank,
    Bell,
    BellOff,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SubcategoryRow {
    subKey: string;
    label: string;
    catLabel: string;
    index: number;
}

interface DraftState {
    budget: string;
    color: string;
    notifyEnabled: boolean;
}

export function BudgetsSettings() {
    const { categories } = useCategories();
    const { budgets, setBudget, getColor, setGlobalNotifyThreshold } = useBudgets();
    const { currency } = useCurrency();

    // ── Collapsible state ────────────────────────────────────
    const [expanded, setExpanded] = useState(false);

    // ── Per-subcategory dialog ───────────────────────────────
    const [open, setOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState<SubcategoryRow | null>(null);
    const [draft, setDraft] = useState<DraftState>({
        budget: "",
        color: "#6366f1",
        notifyEnabled: false,
    });
    const [saving, setSaving] = useState(false);

    // ── Global threshold local draft ─────────────────────────
    const [thresholdDraft, setThresholdDraft] = useState<number | null>(null);
    const globalThreshold = thresholdDraft ?? budgets.globalNotifyThreshold ?? 80;

    const getCurrencySymbol = () => {
        try {
            return (0)
                .toLocaleString("es-ES", { style: "currency", currency, minimumFractionDigits: 0 })
                .replace(/[\d.,\s]/g, "")
                .trim();
        } catch {
            return currency;
        }
    };
    const symbol = getCurrencySymbol();

    // ── Grouped subcategories ────────────────────────────────
    const grouped = categories
        .filter((c) => c.type === "expense" && (c.subcategories?.length ?? 0) > 0)
        .map((cat) => ({
            catLabel: cat.label,
            subs: (cat.subcategories || []).map((sub, idx) => ({
                subKey: `${cat.value}/${sub.value}`,
                label: sub.label,
                index: idx,
            })),
        }));

    const hasSubcategories = grouped.some((g) => g.subs.length > 0);

    // ── Open per-subcategory dialog ──────────────────────────
    const openDialog = (row: SubcategoryRow) => {
        const saved = budgets.items[row.subKey];
        setDraft({
            budget: saved?.budget ? String(saved.budget) : "",
            color: saved?.color ?? getColor(row.subKey, row.index),
            notifyEnabled: saved?.notifyEnabled ?? false,
        });
        setSelectedRow(row);
        setOpen(true);
    };

    const handleSave = async () => {
        if (!selectedRow) return;
        setSaving(true);
        await setBudget(
            selectedRow.subKey,
            parseFloat(draft.budget) || 0,
            draft.color,
            draft.notifyEnabled,
        );
        setSaving(false);
        setOpen(false);
    };

    // ── Global threshold save (on slider release) ────────────
    const handleThresholdCommit = async (value: number) => {
        setThresholdDraft(value);
        await setGlobalNotifyThreshold(value);
    };

    // ── Check if any subcategory has notifications enabled ───
    const anyNotifyEnabled = Object.values(budgets.items).some(
        (b) => b.notifyEnabled && b.budget > 0
    );

    return (
        <>
            {/* ── Collapse trigger ─────────────────────────────── */}
            <button
                onClick={() => setExpanded((v) => !v)}
                className="w-full flex items-center justify-between gap-2 p-1 rounded-lg hover:bg-muted/50 transition-colors"
            >
                <span className="text-sm text-muted-foreground">
                    {hasSubcategories
                        ? expanded
                            ? "Ocultar subcategorías"
                            : "Ver y configurar subcategorías"
                        : "Aún no tienes subcategorías de gastos"}
                </span>
                {expanded ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                )}
            </button>

            {/* ── Expanded content ─────────────────────────────── */}
            {expanded && hasSubcategories && (
                <div className="space-y-6 pt-2">
                    {/* Global notification threshold */}
                    <div className={cn(
                        "rounded-xl border p-4 space-y-4",
                        anyNotifyEnabled ? "border-primary/40 bg-primary/5" : "border-border bg-muted/30"
                    )}>
                        <div className="flex items-center gap-2">
                            {anyNotifyEnabled ? (
                                <Bell className="h-4 w-4 text-primary shrink-0" />
                            ) : (
                                <BellOff className="h-4 w-4 text-muted-foreground shrink-0" />
                            )}
                            <div>
                                <p className="text-sm font-medium">Umbral de notificación global</p>
                                <p className="text-xs text-muted-foreground">
                                    Porcentaje al que se activa la alerta para todas las subcategorías con notificaciones habilitadas
                                </p>
                            </div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <Label className="text-xs text-muted-foreground">Notificar al alcanzar el</Label>
                                <span className="text-sm font-bold text-primary tabular-nums">
                                    {globalThreshold}%
                                </span>
                            </div>
                            <Slider
                                min={10}
                                max={100}
                                step={5}
                                value={[globalThreshold]}
                                onValueChange={([v]) => setThresholdDraft(v)}
                                onValueCommit={([v]) => handleThresholdCommit(v)}
                                className="w-full"
                            />
                            <div className="flex justify-between text-xs text-muted-foreground">
                                <span>10%</span>
                                <span>50%</span>
                                <span>100%</span>
                            </div>
                        </div>
                    </div>

                    {/* Subcategory list */}
                    <div className="space-y-5">
                        {grouped.map(({ catLabel, subs }) => (
                            <div key={catLabel}>
                                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                                    {catLabel}
                                </p>
                                <div className="rounded-xl border border-border overflow-hidden divide-y divide-border">
                                    {subs.map(({ subKey, label, index }) => {
                                        const saved = budgets.items[subKey];
                                        const barColor = saved?.color ?? getColor(subKey, index);
                                        const hasBudget = saved?.budget && saved.budget > 0;
                                        return (
                                            <button
                                                key={subKey}
                                                onClick={() => openDialog({ subKey, label, catLabel, index })}
                                                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors text-left"
                                            >
                                                <span
                                                    className="shrink-0 w-3 h-3 rounded-full"
                                                    style={{ backgroundColor: barColor }}
                                                />
                                                <span className="flex-1 text-sm font-medium">{label}</span>
                                                {hasBudget ? (
                                                    <span className="text-xs text-muted-foreground font-mono">
                                                        {symbol}{saved.budget.toLocaleString("es-ES")}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground/50">Sin límite</span>
                                                )}
                                                {saved?.notifyEnabled && hasBudget && (
                                                    <Bell className="h-3.5 w-3.5 text-primary shrink-0" />
                                                )}
                                                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── Per-subcategory dialog ────────────────────────── */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <PiggyBank className="h-5 w-5" />
                            {selectedRow?.label}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-5 py-2">
                        {/* Color + Budget */}
                        <div className="flex items-end gap-3">
                            <div className="space-y-1.5 shrink-0">
                                <Label className="text-xs text-muted-foreground">Color</Label>
                                <div
                                    className="w-10 h-10 rounded-full border-2 border-border overflow-hidden cursor-pointer"
                                    style={{ backgroundColor: draft.color }}
                                >
                                    <input
                                        type="color"
                                        value={draft.color}
                                        onChange={(e) => setDraft((d) => ({ ...d, color: e.target.value }))}
                                        className="opacity-0 w-full h-full cursor-pointer"
                                        title="Color de la barra"
                                    />
                                </div>
                            </div>
                            <div className="flex-1 space-y-1.5">
                                <Label className="text-xs text-muted-foreground">
                                    Presupuesto máximo ({symbol})
                                </Label>
                                <Input
                                    type="number"
                                    min={0}
                                    step={1}
                                    placeholder="0"
                                    value={draft.budget}
                                    onChange={(e) => setDraft((d) => ({ ...d, budget: e.target.value }))}
                                />
                            </div>
                        </div>

                        {/* Notification toggle */}
                        <div className={cn(
                            "rounded-xl border p-4 transition-colors",
                            draft.notifyEnabled ? "border-primary/40 bg-primary/5" : "border-border bg-muted/30"
                        )}>
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                    {draft.notifyEnabled ? (
                                        <Bell className="h-4 w-4 text-primary" />
                                    ) : (
                                        <BellOff className="h-4 w-4 text-muted-foreground" />
                                    )}
                                    <div>
                                        <p className="text-sm font-medium">Notificar al superar el umbral</p>
                                        <p className="text-xs text-muted-foreground">
                                            Alerta al {globalThreshold}% del presupuesto
                                            {draft.budget && parseFloat(draft.budget) > 0 && (
                                                <> · {symbol}{((parseFloat(draft.budget) * globalThreshold) / 100).toLocaleString("es-ES", { maximumFractionDigits: 2 })}</>
                                            )}
                                        </p>
                                    </div>
                                </div>
                                <Switch
                                    checked={draft.notifyEnabled}
                                    onCheckedChange={(v) => setDraft((d) => ({ ...d, notifyEnabled: v }))}
                                />
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setOpen(false)} className="flex-1">Cancelar</Button>
                        <Button onClick={handleSave} disabled={saving} className="flex-1">
                            {saving ? "Guardando…" : "Guardar"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
