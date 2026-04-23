

"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Transaction, Category, Subcategory } from "@/types";
import { MoreHorizontal, ArrowUp, Edit, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useCurrency } from "@/hooks/use-currency";
import { parseDateUTC } from "@/lib/utils";

export type ColumnDefinition<T> = {
  accessorKey: keyof T | "actions" | "description";
  header: React.ReactNode | (({ column }: { column: any }) => React.ReactNode);
  cell: (props: { row: any; getCategoryByValue: (value: string) => Category | undefined; getSubcategoryByValue: (parentValue: string, subValue: string) => Subcategory | undefined; getTransactionCategoryInfo: (categoryValue: string) => any; }) => React.ReactNode;
  className?: string;
};

export const formatDate = (dateInput: unknown) => {
  return format(parseDateUTC(dateInput), "d MMM, yyyy", { locale: es });
};


export const CategoryCell = ({ row, getCategoryByValue, getSubcategoryByValue }: { row: any; getCategoryByValue: (value: string) => Category | undefined; getSubcategoryByValue: (parentValue: string, subValue: string) => Subcategory | undefined; }) => {
    const categoryValue = row.original.category;
    const type = row.original.type;
    const [mainCategoryValue, subCategoryValue] = categoryValue.split('/');
    const mainCategory = getCategoryByValue(mainCategoryValue);

    const badgeVariant = type === 'income' ? 'success' : 'destructive';

    if (!mainCategory) {
        return <Badge variant={badgeVariant}>{categoryValue}</Badge>
    }
    
    if (subCategoryValue) {
        const subCategory = getSubcategoryByValue(mainCategoryValue, subCategoryValue);
        return <Badge variant={badgeVariant} className="font-normal">{mainCategory.label} / {subCategory?.label || subCategoryValue}</Badge>
    }

    return <Badge variant={badgeVariant} className="font-normal">{mainCategory.label}</Badge>

}

export const AmountCell = ({ row }: { row: any }) => {
    const { currency } = useCurrency();
    const amount = parseFloat(row.getValue("amount"));
    const formatted = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: currency,
    }).format(amount);

    return (
        <div
            className={cn(
                "text-right font-medium",
                row.original.type === "income" ? "text-green-600" : "text-destructive"
            )}
        >
            {formatted}
        </div>
    );
}

// NOTE: The actual ActionsCell with logic is now inside DataTable.tsx
// to have access to component state (for sheets/dialogs). This is just a placeholder for the column definition.
export const ActionsCell = () => {
    return null;
}

export const columns: ColumnDefinition<Transaction>[] = [
  {
    accessorKey: "date",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Fecha
          <ArrowUp className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => <div className="text-muted-foreground">{formatDate(row.original.date)}</div>,
  },
  {
    accessorKey: "description",
    header: "Descripción",
    cell: ({ row, getTransactionCategoryInfo }) => {
        const { categoryLabel, subcategoryLabel } = getTransactionCategoryInfo(row.original.category);
        const type = row.original.type;
        const badgeVariant = type === 'income' ? 'success' : 'destructive';

        return (
             <div className="flex items-center gap-3">
                <div className="flex flex-col gap-0.5">
                    <span className="font-medium">{categoryLabel}</span>
                    {subcategoryLabel && <Badge variant={badgeVariant} className="w-fit">{subcategoryLabel}</Badge>}
                    {row.original.notes && <span className="text-xs text-muted-foreground">{row.original.notes}</span>}
                </div>
             </div>
        )
    },
  },
   {
    accessorKey: "accountId",
    header: "Cuenta",
    cell: ({ row }) => {
        // This cell will be dynamically rendered in the DataTable component
        // where it has access to the useAccounts hook.
        return null;
    }
   },
  {
    accessorKey: "category",
    header: "Categoría",
    cell: ({ row, getCategoryByValue, getSubcategoryByValue }) => <CategoryCell row={row} getCategoryByValue={getCategoryByValue} getSubcategoryByValue={getSubcategoryByValue} />,
  },
  {
    accessorKey: "amount",
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Monto
            <ArrowUp className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row }) => <AmountCell row={row} />,
  },
  {
    accessorKey: "actions",
    header: () => null,
    cell: () => null, // Placeholder, logic is in DataTable
  },
];
