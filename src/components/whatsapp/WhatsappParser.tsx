
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { categorizeWhatsappExpense, CategorizeWhatsappExpenseOutput } from "@/ai/flows/categorize-whatsapp-expense";
import { Loader2, Wand2 } from "lucide-react";
import { TransactionForm } from "@/components/transactions/TransactionForm";
import { useToast } from "@/hooks/use-toast";
import { useTransactions } from "@/hooks/use-transactions";
import { parseDateUTC } from "@/lib/utils";

const formSchema = z.object({
  message: z.string().min(10, "El mensaje debe tener al menos 10 caracteres."),
});

type ParserFormValues = z.infer<typeof formSchema>;


export function WhatsappParser() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CategorizeWhatsappExpenseOutput | null>(null);
  const { toast } = useToast();
  const { addTransaction } = useTransactions();

  const form = useForm<ParserFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: ''
    }
  });

  const onSubmit = async (data: ParserFormValues) => {
    setLoading(true);
    setResult(null);
    try {
      const res = await categorizeWhatsappExpense(data);
      setResult(res);
    } catch (error) {
      console.error(error);
       toast({
        title: "Error",
        description: "No se pudo analizar el mensaje. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  const handleSuccess = () => {
    toast({
        title: "Transacción Guardada",
        description: "La transacción de tu mensaje ha sido guardada.",
    });
    setResult(null);
    form.reset({ message: '' });
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <Card>
        <CardHeader>
          <CardTitle>Analizar Mensaje de WhatsApp</CardTitle>
          <CardDescription>
            Pega un mensaje de WhatsApp para extraer automáticamente los detalles del gasto.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent>
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mensaje</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Ej: 'Gaté 25.50 en almuerzo en el café' o 'La factura del gas fue de 75 dólares'"
                        className="min-h-[150px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="mr-2 h-4 w-4" />
                )}
                Analizar Mensaje
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <Card className={result ? "" : "flex items-center justify-center"}>
        {result ? (
            <>
            <CardHeader>
                <CardTitle>Confirmar Transacción</CardTitle>
                <CardDescription>
                    La IA ha extraído los siguientes detalles. Por favor, confirma o edita antes de guardar.
                </CardDescription>
            </CardHeader>
            <CardContent>
               <TransactionForm 
                    transaction={{ 
                        id: `temp-${Date.now()}`,
                        accountId: '', // Will be set by form default
                        amount: result.amount,
                        type: 'expense',
                        category: result.category,
                        date: new Date(),
                        notes: form.getValues('message'),
                        createdAt: new Date()
                    }}
                    onSuccess={handleSuccess}
                />
            </CardContent>
            </>
        ) : (
            <div className="text-center text-muted-foreground p-8">
                <Wand2 className="mx-auto h-12 w-12 mb-4" />
                <p>Los resultados aparecerán aquí después del análisis.</p>
            </div>
        )}
      </Card>
    </div>
  );
}
