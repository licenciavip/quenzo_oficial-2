
import PageHeader from "@/components/shared/PageHeader";
import { WhatsappParser } from "@/components/whatsapp/WhatsappParser";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";

export default function WhatsappImporterPage() {
  return (
    <div className="space-y-8">
      <Alert>
        <Terminal className="h-4 w-4" />
        <AlertTitle>Página Descontinuada</AlertTitle>
        <AlertDescription>
          Esta página ha sido descontinuada para enfocarnos en las nuevas funciones de IA. Será eliminada en futuras versiones.
        </AlertDescription>
      </Alert>
      <PageHeader
        title="Importador de WhatsApp"
        description="Añade transacciones sin esfuerzo pegando mensajes de WhatsApp."
      />
      <WhatsappParser />
    </div>
  );
}
