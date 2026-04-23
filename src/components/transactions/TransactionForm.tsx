

"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import type { Transaction } from "@/types";
import { useCategories } from "@/hooks/use-categories";
import { useEffect, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { useTransactions } from "@/hooks/use-transactions";
import { useAccounts } from "@/hooks/use-accounts";
import { useAuth } from "@/hooks/use-auth";
import { parseDateUTC } from "@/lib/utils";

export const transactionFormSchema = z.object({
  accountId: z.string().min(1, "La cuenta es requerida."),
  amount: z.coerce.number().positive("El monto debe ser positivo."),
  type: z.enum(["income", "expense"]),
  category: z.string().min(1, "La categoría es requerida."),
  subcategory: z.string().optional(),
  date: z.date({
    required_error: "La fecha es requerida.",
  }),
  notes: z.string().optional(),
});

export type TransactionFormValues = z.infer<typeof transactionFormSchema>;

interface TransactionFormProps {
  transaction?: Transaction;
  defaultValues?: Partial<TransactionFormValues>;
  onSuccess?: (data: TransactionFormValues) => void;
  onCancel?: () => void;
  submitButtonText?: string;
  className?: string;
}

export function TransactionForm({
  transaction,
  defaultValues,
  onSuccess,
  onCancel,
  submitButtonText,
  className,
}: TransactionFormProps) {
  const { toast } = useToast();
  const { addTransaction, updateTransaction } = useTransactions();
  const { categories, getCategoryByValue } = useCategories();
  const { accounts, getDefaultAccount } = useAccounts();
  const { user } = useAuth();
  const isProMode = user?.accountMode === 'pro';

  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      accountId: defaultValues?.accountId || transaction?.accountId || getDefaultAccount()?.id || '',
      amount: defaultValues?.amount || transaction?.amount || 0,
      type: defaultValues?.type || transaction?.type || 'expense',
      category: defaultValues?.category || transaction?.category.split('/')[0] || '',
      subcategory: defaultValues?.subcategory || transaction?.category.split('/')[1] || '',
      date: defaultValues?.date ? parseDateUTC(defaultValues.date) : (transaction?.date ? parseDateUTC(transaction.date) : new Date()),
      notes: defaultValues?.notes || transaction?.notes || '',
    },
  });

  useEffect(() => {
    // This effect ensures the form resets ONLY when the transaction ID or defaultValues object reference changes.
    if (transaction?.id || defaultValues) {
      form.reset({
        accountId: defaultValues?.accountId || transaction?.accountId || getDefaultAccount()?.id || '',
        amount: defaultValues?.amount || transaction?.amount || 0,
        type: defaultValues?.type || transaction?.type || 'expense',
        category: defaultValues?.category || transaction?.category.split('/')[0] || '',
        subcategory: defaultValues?.subcategory || transaction?.category.split('/')[1] || '',
        date: defaultValues?.date ? parseDateUTC(defaultValues.date) : (transaction?.date ? parseDateUTC(transaction.date) : new Date()),
        notes: defaultValues?.notes || transaction?.notes || '',
      });
    }
  }, [transaction?.id, defaultValues, form, getDefaultAccount]);


  const currentType = form.watch('type');
  const currentCategoryValue = form.watch('category');

  const selectedCategory = useMemo(() => {
    if (!currentCategoryValue) return null;
    return getCategoryByValue(currentCategoryValue);
  }, [currentCategoryValue, getCategoryByValue]);

  // When type changes, reset category and subcategory
  useEffect(() => {
    const subscription = form.watch((value, { name, type }) => {
      if (name === 'type' && type === 'change') {
        form.setValue('category', '');
        form.setValue('subcategory', '');
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);


  const onSubmit = async (data: TransactionFormValues) => {

    if (onSuccess) {
      onSuccess(data);
      return;
    }

    const finalCategory = data.subcategory ? `${data.category}/${data.subcategory}` : data.category;
    const accountId = isProMode ? data.accountId : (getDefaultAccount()?.id);

    if (!accountId) {
      toast({ title: "Error", description: "No se pudo encontrar una cuenta para asignar la transacción.", variant: "destructive" });
      return;
    }

    const transactionData = {
      accountId: accountId,
      amount: data.amount,
      type: data.type,
      category: finalCategory,
      date: data.date,
      notes: data.notes || '',
    };

    try {
      if (transaction?.id) {
        await updateTransaction({ ...transactionData, id: transaction.id });
      } else {
        await addTransaction(transactionData);
      }
      toast({
        title: transaction?.id ? "Transacción Actualizada" : "Transacción Creada",
        description: `La transacción fue ${transaction?.id ? 'actualizada' : 'creada'} exitosamente.`,
        variant: 'default'
      });
    } catch (error: any) {
      console.error('TransactionForm save error:', error);
      toast({ title: "Error al guardar", description: error?.message || "No se pudo guardar la transacción.", variant: "destructive" });
    }
  };

  const incomeCategories = categories.filter(c => c.type === 'income');
  const expenseCategories = categories.filter(c => c.type === 'expense');
  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={cn("space-y-6", className)}>
        {isProMode && (
          <FormField
            control={form.control}
            name="accountId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cuenta</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona una cuenta" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {accounts.map(account => (
                      <SelectItem key={account.id} value={account.id}>
                        {account.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un tipo de transacción" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="income">Ingreso</SelectItem>
                  <SelectItem value="expense">Gasto</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Monto</FormLabel>
              <FormControl>
                <Input type="number" placeholder="0.00" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Categoría</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una categoría" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {currentType === 'income' && incomeCategories.length > 0 && (
                    <SelectGroup>
                      <SelectLabel>Ingresos</SelectLabel>
                      {incomeCategories.map(category => (
                        <SelectItem key={category.value} value={category.value}>{category.label}</SelectItem>
                      ))}
                    </SelectGroup>
                  )}
                  {currentType === 'expense' && expenseCategories.length > 0 && (
                    <SelectGroup>
                      <SelectLabel>Gastos</SelectLabel>
                      {expenseCategories.map(category => (
                        <SelectItem key={category.value} value={category.value}>{category.label}</SelectItem>
                      ))}
                    </SelectGroup>
                  )}
                  {/* If the current value doesn't exist in the options, render it so it's visible */}
                  {field.value && !(currentType === 'income' ? incomeCategories : expenseCategories).some(c => c.value === field.value) && (
                    <SelectItem value={field.value} disabled>{capitalize(getCategoryByValue(field.value)?.label || field.value.replace(/-/g, ' '))}</SelectItem>
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="subcategory"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Subcategoría (Opcional)</FormLabel>
              <Select
                onValueChange={field.onChange}
                value={field.value}
                disabled={!currentCategoryValue}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={
                      !selectedCategory ? "Primero elige una categoría" :
                        (!selectedCategory.subcategories || selectedCategory.subcategories.length === 0) ? "Sin subcategorías" :
                          "Selecciona una subcategoría"
                    } />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {selectedCategory?.subcategories?.map(sub => (
                    <SelectItem key={sub.value} value={sub.value}>
                      {sub.label}
                    </SelectItem>
                  ))}
                  {/* If the current subcategory value doesn't exist in the options, render it so it's visible */}
                  {field.value && !selectedCategory?.subcategories?.some(s => s.value === field.value) && (
                    <SelectItem value={field.value} disabled>{capitalize(field.value.replace(/-/g, ' '))}</SelectItem>
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Fecha</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP", { locale: es })
                      ) : (
                        <span>Elige una fecha</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                    locale={es}
                    disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notas</FormLabel>
              <FormControl>
                <Textarea placeholder="Notas opcionales..." {...field} value={field.value ?? ''} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:gap-2">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel} className="mt-2 sm:mt-0">
              Cancelar
            </Button>
          )}
          <Button type="submit" className="w-full sm:w-auto">
            {submitButtonText || (transaction?.id ? 'Guardar Cambios' : 'Añadir Transacción')}
          </Button>
        </div>
      </form>
    </Form>
  );
}
