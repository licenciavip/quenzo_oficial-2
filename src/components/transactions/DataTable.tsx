

"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import type { Transaction } from "@/types";
import { columns, CategoryCell, formatDate, AmountCell } from "./Columns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCategories } from "@/hooks/use-categories";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, MoreHorizontal, Trash2, Edit, Filter } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { DateRange } from "react-day-picker";
import { format, subDays, startOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAccounts } from "@/hooks/use-accounts";
import { useAuth } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { TransactionForm } from "./TransactionForm";
import { useTransactions } from "@/hooks/use-transactions";
import { Badge } from "../ui/badge";
import { parseDateUTC } from "@/lib/utils";
import { useCurrency } from "@/hooks/use-currency";

type TimeRangePreset = '7d' | '30d' | '90d' | 'custom';

interface DataTableProps {
  data: Transaction[];
}

export function DataTable({ data }: DataTableProps) {
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortConfig, setSortConfig] = useState<{ key: keyof Transaction | 'description' | 'accountId' | null; direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [timeRangePreset, setTimeRangePreset] = useState<TimeRangePreset>('custom');
  
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>(undefined);
  
  const { deleteTransaction } = useTransactions();
  const isMobile = useIsMobile();
  const { categories, getCategoryByValue, getSubcategoryByValue } = useCategories();
  const { getAccountName } = useAccounts();
  const { user } = useAuth();
  const { currency } = useCurrency();
  const isProMode = user?.accountMode === 'pro';

  useEffect(() => {
    const now = startOfDay(new Date());
    if (timeRangePreset === '7d') {
      setDateRange({ from: subDays(now, 6), to: now });
    } else if (timeRangePreset === '30d') {
      setDateRange({ from: subDays(now, 29), to: now });
    } else if (timeRangePreset === '90d') {
      setDateRange({ from: subDays(now, 89), to: now });
    }
  }, [timeRangePreset]);

  const handleDateSelect = (range: DateRange | undefined) => {
    setDateRange(range);
    setTimeRangePreset('custom');
  }

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setSheetOpen(true);
  }

  const handleDelete = (id: string) => {
    deleteTransaction(id);
  }

  const handleSheetClose = (open: boolean) => {
    if (!open) {
      setEditingTransaction(undefined);
    }
    setSheetOpen(open);
  }


  const handleSort = (key: keyof Transaction | 'description' | 'accountId') => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };
  
  const accessorKeyToSortKey = (accessorKey: keyof Transaction | 'description' | 'accountId'): keyof Transaction | 'notes' | 'accountId' => {
      if (accessorKey === 'description') {
          return 'notes';
      }
      return accessorKey as keyof Transaction | 'accountId';
  }

  const filteredData = useMemo(() => {
    let filtered = data.filter((item) => {
      const categoryMatch = categoryFilter === 'all' || item.category.startsWith(categoryFilter);
      const dateMatch = !dateRange || !dateRange.from || 
                        (parseDateUTC(item.date) >= startOfDay(dateRange.from) && 
                         (!dateRange.to || parseDateUTC(item.date) <= startOfDay(dateRange.to)));
      
      return categoryMatch && dateMatch;
    });

    // Siempre ordenar por fecha descendente por defecto
    filtered = [...filtered].sort((a, b) => parseDateUTC(b.date).getTime() - parseDateUTC(a.date).getTime());
    
    if (sortConfig.key && sortConfig.key !== 'date') {
      const sortKey = accessorKeyToSortKey(sortConfig.key);
      filtered = [...filtered].sort((a, b) => {
        const aValue = a[sortKey as keyof Transaction];
        const bValue = b[sortKey as keyof Transaction];

        if (aValue === undefined || bValue === undefined) return 0;
        
        let comparison = 0;
        if (typeof aValue === 'string' && typeof bValue === 'string') {
            comparison = aValue.localeCompare(bValue);
        } else if (typeof aValue === 'number' && typeof bValue === 'number') {
            comparison = aValue - bValue;
        }
        
        return sortConfig.direction === 'asc' ? comparison : -comparison;
      });
    }

    return filtered;

  }, [data, categoryFilter, dateRange, sortConfig]);
  
  const visibleColumns = useMemo(() => {
    if (isMobile) {
      return isProMode
        ? columns.filter(c => ['description', 'amount', 'actions', 'accountId'].includes(c.accessorKey as string))
        : columns.filter(c => ['description', 'amount', 'actions'].includes(c.accessorKey as string));
    }
    
    // Vista de escritorio: siempre mostrar descripción, monto, acciones.
    let desktopColumns = ['description', 'amount', 'actions', 'date'];
    // Añadir cuenta si es modo Pro
    if (isProMode) {
      desktopColumns.push('accountId');
    }
    
    return columns.filter(c => desktopColumns.includes(c.accessorKey as string));

  }, [isProMode, isMobile]);

    const ActionsCell = ({ row }: { row: any }) => {
    const transaction = row.original;

    return (
        <div className="text-right">
             <AlertDialog>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Abrir menú</span>
                        <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => navigator.clipboard.writeText(transaction.id)}>
                            Copiar ID
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleEdit(transaction)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Editar
                        </DropdownMenuItem>
                        <AlertDialogTrigger asChild>
                            <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Eliminar
                            </DropdownMenuItem>
                        </AlertDialogTrigger>
                    </DropdownMenuContent>
                </DropdownMenu>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás seguro de que quieres eliminar esta transacción?</AlertDialogTitle>
                        <AlertDialogDescription>
                        Esta acción no se puede deshacer y la transacción será eliminada permanentemente.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(transaction.id)}>
                        Eliminar
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
             </AlertDialog>
        </div>
    );
}

  const getTransactionCategoryInfo = (categoryValue: string) => {
    const [mainCategoryValue, subCategoryValue] = categoryValue.split('/');
    const mainCategory = getCategoryByValue(mainCategoryValue);
    
    const capitalize = (s: string) => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';

    if (!mainCategory) {
        const formattedCategory = mainCategoryValue.replace(/-/g, ' ');
        return { 
            categoryLabel: capitalize(formattedCategory),
            subcategoryLabel: subCategoryValue ? capitalize(subCategoryValue.replace(/-/g, ' ')) : '',
        }
    }

    let subCategory = null;
    if (subCategoryValue) {
        subCategory = getSubcategoryByValue(mainCategoryValue, subCategoryValue);
    }
    
    let subcategoryLabel = subCategory?.label || '';
    if (!subcategoryLabel && subCategoryValue) {
        subcategoryLabel = subCategoryValue.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    return {
        categoryLabel: capitalize(mainCategory.label),
        subcategoryLabel: capitalize(subcategoryLabel),
    }
  }

  const formatCurrency = (amount: number) => {
     return new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: currency,
      }).format(amount);
  }

  const renderMobileView = () => (
    <div className="space-y-3">
        {filteredData.length > 0 ? filteredData.map(row => {
            const { categoryLabel, subcategoryLabel } = getTransactionCategoryInfo(row.category);
            const badgeVariant = row.type === 'income' ? 'success' : 'destructive';
            
            return (
                <Card key={row.id}>
                    <CardContent className="p-4 flex items-start gap-3">
                        <div className="flex-1 min-w-0 space-y-1">
                            <p className="font-semibold truncate text-sm">{categoryLabel}</p>
                            {subcategoryLabel && <Badge variant={badgeVariant} className="w-fit">{subcategoryLabel}</Badge>}
                            {(row.notes || isProMode) && (
                                <div className="flex items-center gap-2 mt-1 flex-wrap text-xs text-muted-foreground">
                                    {isProMode && <Badge variant="outline">{getAccountName(row.accountId)}</Badge>}
                                    {row.notes && <p className="truncate">{row.notes}</p>}
                                </div>
                            )}
                            <p className="text-xs text-muted-foreground pt-1">{formatDate(row.date)}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                            <span className={cn("font-semibold text-sm", row.type === "income" ? "text-green-600" : "text-destructive")}>
                                {row.type === 'income' ? '+' : '-'}{formatCurrency(row.amount)}
                            </span>
                             <ActionsCell row={{ original: row }} />
                        </div>
                    </CardContent>
                </Card>
            )
        }) : (
             <Card className="text-center py-12 text-muted-foreground">
                <CardContent>No hay transacciones para esta selección.</CardContent>
             </Card>
        )}
    </div>
  );

  const renderDesktopView = () => (
    <div className="space-y-3">
      {/* Header */}
      <div className="grid grid-cols-[1fr_2.5fr_1fr_1fr_min-content] gap-4 px-4 py-2 text-sm font-medium text-muted-foreground">
        {visibleColumns.map((column) => {
            if (column.accessorKey === 'actions') return <div key="actions-header" />;
            return (
              <div key={column.accessorKey.toString()} className={cn('text-left', {
                'text-right': column.accessorKey === 'amount'
              })}>
                {typeof column.header === 'function' 
                  ? column.header({ column: { toggleSorting: () => handleSort(column.accessorKey as any), getIsSorted: () => sortConfig.key === column.accessorKey ? sortConfig.direction : false } }) 
                  : column.header}
              </div>
            )
        })}
      </div>

      {/* Body */}
      {filteredData.length > 0 ? (
        filteredData.map((row) => {
             const { categoryLabel, subcategoryLabel } = getTransactionCategoryInfo(row.category);
             const badgeVariant = row.type === 'income' ? 'success' : 'destructive';
            return (
              <Card key={row.id} data-state={row.id === editingTransaction?.id ? "selected" : undefined}>
                <CardContent className="grid grid-cols-[1fr_2.5fr_1fr_1fr_min-content] gap-4 items-center p-4 text-sm">
                  <div className="text-muted-foreground">{formatDate(row.date)}</div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-semibold">{categoryLabel}</span>
                     {subcategoryLabel && <Badge variant={badgeVariant} className="w-fit">{subcategoryLabel}</Badge>}
                    {row.notes && <span className="text-xs text-muted-foreground">{row.notes}</span>}
                  </div>
                  <div className="text-muted-foreground">{isProMode && getAccountName(row.accountId)}</div>
                  <div className={cn("text-right font-semibold", row.type === "income" ? "text-green-600" : "text-destructive")}>{formatCurrency(row.amount)}</div>
                  <div><ActionsCell row={{ original: row }} /></div>
                </CardContent>
              </Card>
            )
        })
      ) : (
        <Card className="text-center py-12 text-muted-foreground">
          <CardContent>No hay transacciones para esta selección.</CardContent>
        </Card>
      )}
    </div>
  );

  const renderFilters = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full">
                  <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                  <SelectItem value="all">Todas las Categorías</SelectItem>
                  {categories.map(c => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
              </SelectContent>
          </Select>
          <Popover>
              <PopoverTrigger asChild>
                  <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !dateRange && "text-muted-foreground", timeRangePreset !== 'custom' && "border-primary/50")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange?.from ? (
                      dateRange.to ? (
                          <>
                          {format(dateRange.from, "LLL dd, y", {locale: es})} -{" "}
                          {format(dateRange.to, "LLL dd, y", {locale: es})}
                          </>
                      ) : (
                          format(dateRange.from, "LLL dd, y", {locale: es})
                      )
                      ) : (
                      <span>Seleccionar rango</span>
                      )}
                  </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                  <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={dateRange?.from}
                      selected={dateRange}
                      onSelect={handleDateSelect}
                      numberOfMonths={isMobile ? 1 : 2}
                      locale={es}
                  />
              </PopoverContent>
          </Popover>
      </div>
      <div className="flex items-center gap-2">
              {(['7d', '30d', '90d'] as TimeRangePreset[]).map(range => (
                  <Button
                      key={range}
                      variant={timeRangePreset === range ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTimeRangePreset(range)}
                      className="flex-1"
                  >
                      {range === '7d' && '7 Días'}
                      {range === '30d' && '30 Días'}
                      {range === '90d' && '90 Días'}
                  </Button>
              ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
       <Sheet open={sheetOpen} onOpenChange={handleSheetClose}>
          <SheetContent side="bottom" showHandle={true} className="h-[85vh] overflow-y-auto">
            <SheetHeader className="pt-4">
              <SheetTitle>Editar Transacción</SheetTitle>
              <SheetDescription>
                Realiza cambios en tu transacción.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-8">
                <TransactionForm transaction={editingTransaction} onSuccess={() => handleSheetClose(false)} />
            </div>
          </SheetContent>
        </Sheet>
      
      {isMobile ? (
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="filters">
            <AccordionTrigger>
              <div className="flex items-center gap-2 text-sm">
                <Filter className="h-4 w-4" />
                <span>Filtros y Opciones</span>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              {renderFilters()}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ) : (
        renderFilters()
      )}
      
      {isMobile ? renderMobileView() : renderDesktopView()}
    </div>
  );
}
