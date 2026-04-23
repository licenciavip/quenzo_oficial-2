
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ChevronLeft, Send } from "lucide-react";


const formSchema = z.object({
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Por favor, introduce un número de WhatsApp válido con código de país."),
});

type FormValues = z.infer<typeof formSchema>;


const WhatsAppIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2">
        <path d="M12.061 0C5.424 0 0 5.424 0 12.061s5.424 12.061 12.061 12.061c1.558 0 3.058-.3 4.451-.863l4.636.927-.945-4.542c.63-1.465.96-3.033.96-4.683C24.122 5.424 18.698 0 12.061 0zm7.343 18.455c-.273.436-1.24 1.01-2.12 1.133s-1.15.113-1.685-.114c-.534-.226-1.38-1.01-1.38-1.01s-1.01-1.133-1.424-1.246c-.412-.113-1.133.17-1.545.454s-1.01 1.133-1.01 1.133s-.454.568-1.133.568-1.59-.454-2.835-1.545c-1.246-1.09-2.5-2.834-2.834-3.513s-.057-1.133.17-1.36c.226-.226.51-.567.68-.737s.283-.283.453-.51c.17-.227.057-.51 0-.737s-1.246-2.95-1.7-3.91c-.453-.96-.906-1.01-.906-1.01s-.51 0-1.133.057-1.246.623-1.545 1.3c-.3.68-.453 1.545.113 2.893.568 1.348 1.36 2.64 2.835 4.082 1.474 1.442 3.29 2.64 5.388 3.29 2.098.652 3.742.227 4.31-.113.568-.34 1.424-1.424 1.424-1.424s.34-.34.397-.623c.057-.283-.17-.51-.397-.68-.227-.17-.51-.113-.51-.113z" fill="#25D366"></path>
    </svg>
);


export default function WhatsAppPage() {
  const { user, updateUserProfile } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      phone: user?.phone || '',
    },
  });

  const onSubmit = async (data: FormValues) => {
    try {
        if (data.phone !== user?.phone) {
            await updateUserProfile({ phone: data.phone });
        }
        
        const quenzoNumber = "51942980268"; // Número sin el +
        const message = encodeURIComponent("Hola Quenzo, quiero usar WhatsApp para registrar mis gastos.");
        const whatsappUrl = `https://wa.me/${quenzoNumber}?text=${message}`;

        window.open(whatsappUrl, '_blank');
        
        toast({
          title: "¡Acción Requerida!",
          description: "Se está abriendo WhatsApp para que envíes el mensaje de activación. ¡No olvides enviarlo!",
        });

    } catch (error) {
        toast({ title: "Error", description: "No se pudo guardar tu número de teléfono.", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader title="Conectar con WhatsApp">
        <Button variant="ghost" size="icon" onClick={() => router.push('/settings')} className="mr-4">
          <ChevronLeft className="h-5 w-5" />
          <span className="sr-only">Volver</span>
        </Button>
      </PageHeader>

      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><WhatsAppIcon/> Configurar Número</CardTitle>
            <CardDescription>
                Introduce tu número de WhatsApp para que podamos identificar tus mensajes. Luego, envía el mensaje de activación para empezar a registrar gastos desde tus chats.
            </CardDescription>
        </CardHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent>
                    <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Tu número de WhatsApp</FormLabel>
                                <FormControl>
                                    <Input placeholder="+51987654321" {...field} />
                                </FormControl>
                                <FormMessage />
                                <p className="text-xs text-muted-foreground pt-2">Asegúrate de incluir el código de tu país (ej. +51 para Perú).</p>
                            </FormItem>
                        )}
                    />
                </CardContent>
                <CardContent>
                     <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                        <Send className="mr-2 h-4 w-4" />
                        Guardar y Activar
                    </Button>
                </CardContent>
            </form>
        </Form>
      </Card>
    </div>
  );
}
