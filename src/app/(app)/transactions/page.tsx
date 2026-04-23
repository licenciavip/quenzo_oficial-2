
"use client"
import { useState } from "react";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/transactions/DataTable";
import { Plus } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";
import { TransactionForm } from "@/components/transactions/TransactionForm";
import { useTransactions } from "@/hooks/use-transactions";
import { useAuth } from "@/hooks/use-auth";
import { ALL_ACCOUNTS } from "@/components/dashboard/AccountSelector";

export default function TransactionsPage() {
    const [sheetOpen, setSheetOpen] = useState(false);
    const { transactions } = useTransactions();
    const { user } = useAuth();
    const isProMode = user?.accountMode === 'pro';
    
    const filteredTransactions = transactions.filter(t => {
        if (!isProMode || !user?.selectedAccountId || user.selectedAccountId === ALL_ACCOUNTS) {
            return true;
        }
        return t.accountId === user.selectedAccountId;
    });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Transacciones"
        description="Ve y gestiona todos tus ingresos y gastos."
      >
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Añadir 
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" showHandle={true} className="h-[85vh] overflow-y-auto">
            <SheetHeader className="pt-4">
              <SheetTitle>Crear Nueva Transacción</SheetTitle>
              <SheetDescription>
                Añade una nueva transacción a tu registro.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-8">
                <TransactionForm onSuccess={() => setSheetOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </PageHeader>
      <DataTable data={filteredTransactions} />
    </div>
  );
}
