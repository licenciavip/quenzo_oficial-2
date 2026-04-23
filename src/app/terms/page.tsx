import PageHeader from "@/components/shared/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="bg-background">
        <div className="container mx-auto max-w-3xl py-8 md:py-12">
        <PageHeader
            title="Términos y Condiciones"
            description="Última actualización: 3 de agosto de 2024"
        />
        <Card>
            <CardContent className="prose prose-sm sm:prose-base dark:prose-invert max-w-none pt-6 space-y-4">
            <h3 className="font-semibold">1. Aceptación de los Términos</h3>
            <p>
                Al crear una cuenta y utilizar Quenzo.app (en adelante, "la aplicación"), aceptas estos Términos y Condiciones y nuestra <Link href="/privacy" className="text-primary hover:underline">Política de Privacidad</Link>. Si no estás de acuerdo, no debes utilizar la aplicación.
            </p>

            <h3 className="font-semibold">2. Descripción del Servicio</h3>
            <p>
                Quenzo.app es una aplicación de finanzas personales que permite registrar ingresos y gastos. Ofrece funciones de análisis y categorización automatizadas mediante Inteligencia Artificial (IA) para facilitar la gestión financiera del usuario.
            </p>

            <h3 className="font-semibold">3. Registro y Cuenta de Usuario</h3>
            <p>
                Para usar la aplicación, debes registrarte con una cuenta de Google o un correo electrónico. Eres responsable de mantener la confidencialidad de tu cuenta y de todas las actividades que ocurran bajo ella.
            </p>

            <h3 className="font-semibold">4. Uso de Funciones de IA y WhatsApp</h3>
            <p>
                Al utilizar las funciones de registro por texto, voz, imagen o a través de WhatsApp, aceptas que el contenido que proporcionas (texto, audio o imágenes de recibos) será procesado por servicios de inteligencia artificial de terceros (Google Gemini) con el único fin de extraer la información de la transacción y categorizarla. Al conectar tu cuenta con WhatsApp, aceptas que usemos tu número de teléfono para identificarte y procesar tus mensajes.
            </p>

            <h3 className="font-semibold">5. Uso Aceptable</h3>
            <p>
                Te comprometes a utilizar la aplicación de forma legal y para los fines previstos. Está prohibido usarla para actividades ilícitas, fraudulentas o que puedan dañar el servicio o a otros usuarios.
            </p>
            
            <h3 className="font-semibold">6. Propiedad Intelectual</h3>
            <p>
                El diseño, la marca, el código y todo el contenido de Quenzo.app son propiedad de sus desarrolladores. No está permitida su copia, distribución o modificación sin autorización explícita.
            </p>

            <h3 className="font-semibold">7. Modificaciones y Terminación del Servicio</h3>
            <p>
                Nos reservamos el derecho de modificar, suspender o descontinuar el servicio en cualquier momento. También podemos rescindir o suspender tu cuenta si violas estos términos.
            </p>

            <h3 className="font-semibold">8. Limitación de Responsabilidad</h3>
            <p>
                Quenzo.app se proporciona "tal cual". Es una herramienta de apoyo y no ofrece asesoramiento financiero profesional. No nos responsabilizamos por las decisiones financieras que tomes basadas en la información o sugerencias de la aplicación. La precisión del análisis de la IA puede variar.
            </p>

            <h3 className="font-semibold">9. Contacto</h3>
            <p>
                Para cualquier consulta sobre estos términos, puedes escribirnos a <a href="mailto:infodeyvidgr@gmail.com" className="text-primary hover:underline">infodeyvidgr@gmail.com</a>.
            </p>
            </CardContent>
        </Card>
         <div className="text-center mt-8">
            <Link href="/dashboard" className="text-sm text-primary hover:underline">
                Volver a la aplicación
            </Link>
        </div>
        </div>
    </div>
  );
}
