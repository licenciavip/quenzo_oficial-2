
"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useCurrency } from "@/hooks/use-currency";
import type { Currency } from "@/hooks/use-currency";
import { useToast } from "@/hooks/use-toast";

import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { PasswordStrength } from "@/components/shared/PasswordStrength";
import {
  Loader2,
  ChevronLeft,
  User as UserIcon,
  Mail,
  KeyRound,
  Image as ImageIcon,
  Phone,
} from "lucide-react";

// Schemas
const profileSchema = z.object({
  displayName: z.string().min(2, "El nombre debe tener al menos 2 caracteres."),
  currency: z.enum(["PEN", "USD", "EUR"]),
});

const emailSchema = z.object({
  newEmail: z.string().email("Por favor, introduce un correo válido."),
  currentPassword: z.string().min(6, "La contraseña es necesaria."),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Debes introducir tu contraseña actual."),
  newPassword: z.string()
    .min(6, "La nueva contraseña debe tener al menos 6 caracteres.")
    .regex(/[a-z]/, "La contraseña debe contener al menos una minúscula.")
    .regex(/[A-Z]/, "La contraseña debe contener al menos una mayúscula.")
    .regex(/[0-9]/, "La contraseña debe contener al menos un número.")
    .regex(/[^a-zA-Z0-9]/, "La contraseña debe contener al menos un carácter especial."),
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
});


type ProfileFormValues = z.infer<typeof profileSchema>;
type EmailFormValues = z.infer<typeof emailSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const { user, updateUserProfile, updateUserEmail, updateUserPassword, loading: authLoading } = useAuth();
  const { currency, setCurrency } = useCurrency();
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState<Record<string, boolean>>({});

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName: user?.displayName || "", currency: currency },
  });

  const emailForm = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { newEmail: user?.email || "", currentPassword: "" },
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  
  const watchedPassword = passwordForm.watch("newPassword");
  
  useEffect(() => {
    if (!authLoading && user) {
        profileForm.reset({ displayName: user.displayName || "", currency: currency });
        emailForm.reset({ newEmail: user.email || "", currentPassword: "" });
    }
  }, [user, currency, authLoading, profileForm, emailForm]);

  const handleProfileSubmit = async (data: ProfileFormValues) => {
    setIsSubmitting(prev => ({...prev, profile: true}));
    try {
        if (data.displayName !== user?.displayName) {
            await updateUserProfile({ displayName: data.displayName });
        }
        if (data.currency !== currency) {
            setCurrency(data.currency as Currency);
        }
        toast({ title: "Perfil Actualizado" });
    } catch (error) {
        toast({ title: "Error", description: "No se pudo actualizar el perfil.", variant: "destructive" });
    } finally {
        setIsSubmitting(prev => ({...prev, profile: false}));
    }
  };
  
  // Placeholder for photo upload
  const handlePhotoUpload = () => {
    toast({ title: "Próximamente", description: "La carga de fotos estará disponible pronto."});
  }

  const handleEmailSubmit = async (data: EmailFormValues) => {
     setIsSubmitting(prev => ({...prev, email: true}));
    try {
        await updateUserEmail(data.newEmail, data.currentPassword);
        toast({ title: "Correo actualizado", description: "Tu correo electrónico ha sido cambiado." });
        emailForm.reset({ ...data, currentPassword: "" });
    } catch (error: any) {
        const desc = error.code === 'auth/wrong-password' ? "La contraseña actual es incorrecta." : "No se pudo actualizar el correo.";
        toast({ title: "Error", description: desc, variant: "destructive" });
    } finally {
        setIsSubmitting(prev => ({...prev, email: false}));
    }
  }

  const handlePasswordSubmit = async (data: PasswordFormValues) => {
     setIsSubmitting(prev => ({...prev, password: true}));
     try {
        await updateUserPassword(data.newPassword, data.currentPassword);
        toast({ title: "Contraseña actualizada", description: "Tu contraseña ha sido cambiada exitosamente." });
        passwordForm.reset();
    } catch (error: any) {
        const desc = error.code === 'auth/wrong-password' ? "La contraseña actual es incorrecta." : "No se pudo cambiar la contraseña.";
        toast({ title: "Error", description: desc, variant: "destructive" });
    } finally {
        setIsSubmitting(prev => ({...prev, password: false}));
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Editar Perfil">
        <Button variant="ghost" size="icon" onClick={() => router.push('/settings')} className="mr-4">
          <ChevronLeft className="h-5 w-5" />
          <span className="sr-only">Volver</span>
        </Button>
      </PageHeader>

      {/* Profile Picture Card */}
      <Card>
          <CardHeader>
              <CardTitle className="flex items-center gap-2"><ImageIcon className="h-5 w-5"/> Foto de Perfil</CardTitle>
              <CardDescription>Sube o actualiza tu foto de perfil.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={user?.photoURL || ""} alt={user?.displayName || ""} />
              <AvatarFallback>{user?.displayName?.[0] || "U"}</AvatarFallback>
            </Avatar>
            <Button onClick={handlePhotoUpload}>Subir Nueva Foto</Button>
          </CardContent>
      </Card>

      {/* General Info Card */}
      <FormProvider {...profileForm}>
        <form onSubmit={profileForm.handleSubmit(handleProfileSubmit)}>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><UserIcon className="h-5 w-5"/> Información General</CardTitle>
                    <CardDescription>Actualiza tu nombre y moneda de preferencia.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <FormField
                        control={profileForm.control}
                        name="displayName"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Nombre</FormLabel>
                            <FormControl><Input placeholder="Tu nombre" {...field} /></FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={profileForm.control}
                        name="currency"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Moneda</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar Moneda" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="PEN">PEN - Sol Peruano</SelectItem>
                                    <SelectItem value="USD">USD - Dólar Americano</SelectItem>
                                    <SelectItem value="EUR">EUR - Euro</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={isSubmitting['profile']}>
                        {isSubmitting['profile'] && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Guardar Información
                    </Button>
                </CardFooter>
            </Card>
        </form>
      </FormProvider>
      
      {/* Email Card */}
       <FormProvider {...emailForm}>
            <form onSubmit={emailForm.handleSubmit(handleEmailSubmit)}>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Mail className="h-5 w-5"/> Correo Electrónico</CardTitle>
                        <CardDescription>Cambia tu dirección de correo electrónico.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <FormField
                            control={emailForm.control}
                            name="newEmail"
                            render={({ field }) => (
                                <FormItem><FormLabel>Nuevo Correo</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                            )}
                        />
                         <FormField
                            control={emailForm.control}
                            name="currentPassword"
                            render={({ field }) => (
                                <FormItem><FormLabel>Contraseña Actual (para confirmar)</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem>
                            )}
                        />
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" disabled={isSubmitting['email']}>
                            {isSubmitting['email'] && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Actualizar Correo
                        </Button>
                    </CardFooter>
                </Card>
            </form>
       </FormProvider>

       {/* Password Card */}
        <FormProvider {...passwordForm}>
            <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><KeyRound className="h-5 w-5"/> Contraseña</CardTitle>
                        <CardDescription>Cambia tu contraseña de acceso.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <FormField
                            control={passwordForm.control}
                            name="currentPassword"
                            render={({ field }) => (
                                <FormItem><FormLabel>Contraseña Actual</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem>
                            )}
                        />
                         <FormField
                            control={passwordForm.control}
                            name="newPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nueva Contraseña</FormLabel>
                                    <FormControl><Input type="password" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <PasswordStrength password={watchedPassword || ''} />
                         <FormField
                            control={passwordForm.control}
                            name="confirmPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Confirmar Nueva Contraseña</FormLabel>
                                    <FormControl><Input type="password" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" disabled={isSubmitting['password']}>
                            {isSubmitting['password'] && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Cambiar Contraseña
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </FormProvider>
    </div>
  );
}
