
"use client";
import PageHeader from "@/components/shared/PageHeader";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTransactions } from "@/hooks/use-transactions";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import {
  LogOut,
  Trash2,
  Mail,
  Info,
  Eraser,
  Loader2,
  Wallet,
  WalletCards,
  Edit,
  ChevronLeft,
  ChevronRight,
  Bell,
  Lock,
  FileText,
  Shield,
  MessageSquareQuote,
  User as UserIcon,
  Moon,
  Sun,
  Laptop,
  PiggyBank,
} from "lucide-react";

import { useCategories } from "@/hooks/use-categories";
import { ContactForm } from "@/components/shared/ContactForm";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Switch } from "@/components/ui/switch";
import { useAccounts } from "@/hooks/use-accounts";
import type { Account, AccountMode } from "@/types";
import { AccountForm } from "@/components/dashboard/AccountForm";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";


const WhatsAppIcon = () => (
  <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2">
    <path d="M12.061 0C5.424 0 0 5.424 0 12.061s5.424 12.061 12.061 12.061c1.558 0 3.058-.3 4.451-.863l4.636.927-.945-4.542c.63-1.465.96-3.033.96-4.683C24.122 5.424 18.698 0 12.061 0zm7.343 18.455c-.273.436-1.24 1.01-2.12 1.133s-1.15.113-1.685-.114c-.534-.226-1.38-1.01-1.38-1.01s-1.01-1.133-1.424-1.246c-.412-.113-1.133.17-1.545.454s-1.01 1.133-1.01 1.133s-.454.568-1.133.568-1.59-.454-2.835-1.545c-1.246-1.09-2.5-2.834-2.834-3.513s-.057-1.133.17-1.36c.226-.226.51-.567.68-.737s.283-.283.453-.51c.17-.227.057-.51 0-.737s-1.246-2.95-1.7-3.91c-.453-.96-.906-1.01-.906-1.01s-.51 0-1.133.057-1.246.623-1.545 1.3c-.3.68-.453 1.545.113 2.893.568 1.348 1.36 2.64 2.835 4.082 1.474 1.442 3.29 2.64 5.388 3.29 2.098.652 3.742.227 4.31-.113.568-.34 1.424-1.424 1.424-1.424s.34-.34.397-.623c.057-.283-.17-.51-.397-.68-.227-.17-.51-.113-.51-.113z" fill="#25D366"></path>
  </svg>
);


export default function SettingsPage() {
  const { clearTransactions } = useTransactions();
  const { clearCategories } = useCategories();
  const { accounts, clearAccounts, deleteAccount } = useAccounts();
  const { toast } = useToast();
  const { user, logout, deleteUserAccount, updateUserAccountMode } = useAuth();
  const [dialogsOpen, setDialogsOpen] = useState<Record<string, boolean>>({});
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const closeDialog = (key: string) => setDialogsOpen((prev) => ({ ...prev, [key]: false }));

  const handleClearData = async () => {
    await clearTransactions();
    await clearCategories();
    await clearAccounts();
    toast({
      title: "Historial Eliminado",
      description: "Todas las transacciones, categorías y cuentas han sido eliminadas.",
    });
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await clearTransactions();
      await clearCategories();
      await clearAccounts();
      await deleteUserAccount();
      toast({
        title: "Cuenta Eliminada",
        description: "Tu cuenta y todos tus datos han sido eliminados permanentemente.",
      });
      router.push("/welcome");
    } catch (error: any) {
      console.error("Error deleting account:", error);
      toast({
        title: "Error al Eliminar Cuenta",
        description: "Ocurrió un error. Es posible que necesites volver a iniciar sesión para completar esta acción.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAccountModeChange = async (isPro: boolean) => {
    const newMode: AccountMode = isPro ? 'pro' : 'simple';
    if (user?.accountMode === newMode) return;
    try {
      await updateUserAccountMode(newMode);
      toast({
        title: "Modo de cuenta actualizado",
        description: `Has cambiado al modo ${newMode === 'pro' ? 'Pro' : 'Simple'}.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo cambiar el modo de cuenta.",
        variant: "destructive",
      });
    }
  };


  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')} className="shrink-0">
          <ChevronLeft className="h-5 w-5" />
          <span className="sr-only">Volver al Dashboard</span>
        </Button>
        <PageHeader
          title="Configuración"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserIcon className="h-5 w-5" />
            Perfil de Usuario
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={user?.photoURL || ''} alt={user?.displayName || 'Usuario'} />
              <AvatarFallback>{user?.displayName?.[0] || user?.email?.[0] || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1">
              <p className="font-semibold text-lg">{user?.displayName || 'Usuario'}</p>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
              <p className="text-xs text-muted-foreground font-mono">{user?.uid}</p>
            </div>
            <Button asChild variant="outline" size="icon">
              <Link href="/settings/profile">
                <Edit className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Apariencia</CardTitle>
          <CardDescription>
            Personaliza el aspecto de la aplicación.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted p-1">
            <Button variant={theme === 'system' ? 'default' : 'ghost'} onClick={() => setTheme('system')} size="sm" className="flex items-center gap-2">
              <Laptop className="h-4 w-4" /> Sistema
            </Button>
            <Button variant={theme === 'light' ? 'default' : 'ghost'} onClick={() => setTheme('light')} size="sm" className="flex items-center gap-2">
              <Sun className="h-4 w-4" /> Claro
            </Button>
            <Button variant={theme === 'dark' ? 'default' : 'ghost'} onClick={() => setTheme('dark')} size="sm" className="flex items-center gap-2">
              <Moon className="h-4 w-4" /> Oscuro
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Gestión de Cuentas</CardTitle>
          <CardDescription>
            Elige cómo quieres gestionar tus cuentas financieras y configúralas.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between rounded-lg border-transparent bg-muted/50 p-4">
            <div className="space-y-0.5">
              <Label htmlFor="account-mode-switch" className="text-base font-medium flex items-center gap-2">
                {user?.accountMode === 'pro' ? <WalletCards className="h-5 w-5" /> : <Wallet className="h-5 w-5" />}
                Modo {user?.accountMode === 'pro' ? 'Pro' : 'Simple'}
              </Label>
              <p className="text-xs text-muted-foreground">
                {user?.accountMode === 'pro' ? 'Gestiona múltiples cuentas de forma individual.' : 'Usa una sola cuenta general para todo.'}
              </p>
            </div>
            <Switch
              id="account-mode-switch"
              checked={user?.accountMode === 'pro'}
              onCheckedChange={handleAccountModeChange}
              aria-label="Cambiar modo de cuenta"
            />
          </div>

          {user?.accountMode === 'pro' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Tus Cuentas</h4>
                <Dialog open={dialogsOpen["new-account"]} onOpenChange={(isOpen) => setDialogsOpen((prev) => ({ ...prev, "new-account": isOpen }))}>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline">Añadir Cuenta</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle>Crear Nueva Cuenta</DialogTitle></DialogHeader>
                    <AccountForm onSuccess={() => closeDialog("new-account")} />
                  </DialogContent>
                </Dialog>
              </div>
              <div className="rounded-md border-transparent bg-muted/50">
                {accounts.map((account, index) => {
                  const editKey = `edit-account-${account.id}`;
                  return (
                    <div key={account.id} className={cn("flex items-center p-3", index < accounts.length - 1 && "border-b border-b-muted")}>
                      <div className="flex-1">
                        <p>{account.name}</p>
                      </div>
                      <Dialog open={dialogsOpen[editKey]} onOpenChange={(isOpen) => setDialogsOpen((prev) => ({ ...prev, [editKey]: isOpen }))}>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader><DialogTitle>Editar Cuenta</DialogTitle></DialogHeader>
                          <AccountForm account={account} onSuccess={() => closeDialog(editKey)} />
                        </DialogContent>
                      </Dialog>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" disabled={accounts.length <= 1}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Seguro que quieres eliminar esta cuenta?</AlertDialogTitle>
                            <AlertDialogDescription>Esta acción es irreversible y todas las transacciones asociadas podrían quedar sin cuenta.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteAccount(account.id)}>Eliminar</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Integraciones</CardTitle>
          <CardDescription>
            Conecta Quenzo.app con otras aplicaciones para automatizar tus finanzas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/settings/whatsapp" className="w-full">
            <button className="w-full justify-start gap-3 p-6 text-left h-auto flex items-center rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-800 dark:text-green-300 dark:hover:bg-green-500/30">
              <WhatsAppIcon />
              <div className="flex flex-col">
                <span className="font-semibold">Conectar con WhatsApp</span>
                <span className="text-xs text-current/80">Registra gastos desde tus chats.</span>
              </div>
            </button>
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <Link href="/settings/budgets" className="w-full">
            <button className="w-full flex items-center gap-3 p-4 text-left rounded-lg bg-muted/50 hover:bg-muted transition-colors">
              <PiggyBank className="h-5 w-5 shrink-0" />
              <div className="flex-1">
                <p className="font-semibold text-sm">Presupuestos</p>
                <p className="text-xs text-muted-foreground">Configura límites y alertas por subcategoría</p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
            </button>
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Privacidad y seguridad</CardTitle>
          <CardDescription>
            Gestiona tus datos, notificaciones y la seguridad de tu cuenta.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-muted/50">
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5" />
              <Label htmlFor="notifications-switch" className="font-medium cursor-pointer">Activar notificaciones</Label>
            </div>
            <Switch id="notifications-switch" />
          </div>
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5" />
              <Label htmlFor="promotions-switch" className="font-medium cursor-pointer">Correos promocionales</Label>
            </div>
            <Switch id="promotions-switch" />
          </div>
          <div className="py-3">
            <Button variant="ghost" className="w-full justify-start gap-3 px-0 text-left h-auto font-medium">
              <Lock className="h-5 w-5" />
              <span>Gestionar Permisos</span>
            </Button>
          </div>
          <div className="py-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="w-full justify-start gap-3 p-6 text-left h-auto">
                  <Eraser className="h-5 w-5" />
                  <div className="flex flex-col">
                    <span className="font-semibold">Eliminar historial financiero</span>
                    <span className="text-xs text-muted-foreground">Borra transacciones y cuentas.</span>
                  </div>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta acción no se puede deshacer. Esto eliminará
                    permanentemente todas tus transacciones, cuentas y categorías
                    personalizadas.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearData}>
                    Continuar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full justify-start gap-3 p-6 text-left h-auto">
                  <Trash2 className="h-5 w-5" />
                  <div className="flex flex-col">
                    <span className="font-semibold">Eliminar cuenta y datos</span>
                    <span className="text-xs text-destructive-foreground/80">Acción irreversible.</span>
                  </div>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Estás seguro de que quieres eliminar tu cuenta?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta acción es irreversible y eliminará tu cuenta y todos tus
                    datos de forma permanente. Para continuar, haz clic en "Eliminar mi cuenta".
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteAccount} disabled={isDeleting}>
                    {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Eliminar mi cuenta
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Soporte y otros</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-muted/50 text-sm">
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Info className="h-5 w-5" />
              <span>Versión de la app</span>
            </div>
            <span className="text-muted-foreground">0.1.0</span>
          </div>
          <Dialog open={dialogsOpen["contact"]} onOpenChange={(isOpen) => setDialogsOpen((prev) => ({ ...prev, "contact": isOpen }))}>
            <DialogTrigger asChild>
              <button className="w-full text-left py-3 flex items-center gap-3 hover:bg-accent rounded-md px-2 -mx-2">
                <MessageSquareQuote className="h-5 w-5" />
                <span>Centro de ayuda / Contacto</span>
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Contacta con Soporte</DialogTitle>
              </DialogHeader>
              <ContactForm onSuccess={() => closeDialog("contact")} />
            </DialogContent>
          </Dialog>
          <Link href="/terms" className="w-full text-left py-3 flex items-center gap-3 hover:bg-accent rounded-md px-2 -mx-2">
            <FileText className="h-5 w-5" />
            <span>Términos y Condiciones</span>
          </Link>
          <Link href="/privacy" className="w-full text-left py-3 flex items-center gap-3 hover:bg-accent rounded-md px-2 -mx-2">
            <Shield className="h-5 w-5" />
            <span>Política de Privacidad</span>
          </Link>
        </CardContent>
        <CardFooter className="border-t border-t-muted/50 pt-4 mt-4">
          <Button variant="outline" className="w-full" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar sesión
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
