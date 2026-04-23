
"use client"

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useCurrency } from "@/hooks/use-currency";
import type { Currency } from "@/hooks/use-currency";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Wallet, Phone } from "lucide-react";
import Link from "next/link";


const profileSchema = z.object({
  displayName: z.string().min(3, "Tu nombre debe tener al menos 3 caracteres."),
  currency: z.enum(["PEN", "USD", "EUR"], { required_error: "Debes seleccionar una moneda." }),
  phone: z.string().optional(),
  termsAccepted: z.boolean().refine((val) => val === true, {
    message: "Debes aceptar los términos y condiciones para continuar.",
  }),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function CompleteProfilePage() {
    const { user, loading, completeUserProfile } = useAuth();
    const { currency, setCurrency } = useCurrency();
    const router = useRouter();
    const { toast } = useToast();

    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            displayName: user?.displayName || "",
            currency: currency,
            phone: user?.phone || "",
            termsAccepted: false,
        },
    });

    useEffect(() => {
        if (!loading && user) {
            form.reset({
                displayName: user.displayName || "",
                currency: (user.preferredCurrency as Currency) || currency,
                phone: user.phone || "",
                termsAccepted: false,
            });
        }
    }, [user, loading, currency, form]);

    const onSubmit = async (data: ProfileFormValues) => {
        try {
            await completeUserProfile(data);
            setCurrency(data.currency as Currency);
            toast({
                title: "¡Perfil Completo!",
                description: "Tu registro ha finalizado. ¡Bienvenido a Quenzo.app!",
            });
            router.push("/dashboard");
        } catch (error) {
            toast({
                title: "Error",
                description: "No se pudo completar tu perfil. Inténtalo de nuevo.",
                variant: "destructive",
            });
        }
    };
    
    if (loading) {
        return (
             <div className="flex h-screen items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-muted p-4">
             <div className="w-full max-w-md">
                <div className="text-center mb-6">
                    <Wallet className="mx-auto h-12 w-12 text-primary" />
                    <h1 className="text-3xl font-bold mt-4">Casi listo...</h1>
                    <p className="text-muted-foreground">Necesitamos algunos datos más para personalizar tu experiencia.</p>
                </div>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <Card>
                            <CardHeader>
                                <CardTitle>Completa tu Perfil</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <FormField
                                    control={form.control}
                                    name="displayName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nombre Completo</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Tu nombre y apellido" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="currency"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Moneda de Preferencia</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Selecciona tu moneda" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="PEN">S/ - Sol Peruano</SelectItem>
                                                    <SelectItem value="USD">$ - Dólar Americano</SelectItem>
                                                    <SelectItem value="EUR">€ - Euro</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="phone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-2"><Phone className="h-4 w-4"/> Número de WhatsApp</FormLabel>
                                            <FormControl><Input placeholder="+51987654321" {...field} value={field.value ?? ''} /></FormControl>
                                            <FormDescription>
                                                Opcional. Úsalo para registrar gastos desde WhatsApp. Incluye el código de país.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="termsAccepted"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow-sm">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                />
                                            </FormControl>
                                            <div className="space-y-1 leading-none">
                                                <FormLabel>
                                                   Acepto los <Link href="/terms" target="_blank" className="underline text-primary">Términos y Condiciones</Link> y la <Link href="/privacy" target="_blank" className="underline text-primary">Política de Privacidad</Link>.
                                                </FormLabel>
                                                <FormMessage />
                                            </div>
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                            <CardFooter>
                                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting || !form.watch('termsAccepted')}>
                                    {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Completar Registro
                                </Button>
                            </CardFooter>
                        </Card>
                    </form>
                </Form>
             </div>
        </div>
    );
}
