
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAccounts } from "@/hooks/use-accounts";
import { useToast } from "@/hooks/use-toast";
import type { Account } from "@/types";

const formSchema = z.object({
  name: z.string().min(1, "El nombre de la cuenta es requerido."),
  initialBalance: z.coerce.number().default(0),
});

type AccountFormValues = z.infer<typeof formSchema>;

interface AccountFormProps {
  account?: Account;
  onSuccess?: () => void;
}

export function AccountForm({ account, onSuccess }: AccountFormProps) {
  const { addAccount, updateAccount } = useAccounts();
  const { toast } = useToast();

  const form = useForm<AccountFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: account
      ? { name: account.name, initialBalance: account.initialBalance }
      : { name: "", initialBalance: 0 },
  });

  const onSubmit = (data: AccountFormValues) => {
    try {
        if (account) {
          updateAccount({ ...account, ...data });
        } else {
          addAccount(data);
        }

        toast({
          title: account ? "Cuenta Actualizada" : "Cuenta Creada",
          description: `La cuenta "${data.name}" fue ${account ? 'actualizada' : 'creada'} exitosamente.`,
        });

        if (onSuccess) {
          onSuccess();
        }
    } catch (error) {
        console.error("Failed to save account", error);
        toast({
            title: "Error",
            description: "No se pudo guardar la cuenta.",
            variant: "destructive"
        })
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre de la Cuenta</FormLabel>
              <FormControl>
                <Input placeholder="Ej: Efectivo, Banco, Tarjeta..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="initialBalance"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Saldo Inicial</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full">
          {account ? "Guardar Cambios" : "Crear Cuenta"}
        </Button>
      </form>
    </Form>
  );
}
