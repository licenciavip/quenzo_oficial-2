import PageHeader from "@/components/shared/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="bg-background">
        <div className="container mx-auto max-w-3xl py-8 md:py-12">
            <PageHeader
                title="Política de Privacidad"
                description="Última actualización: 3 de agosto de 2024"
            />
            <Card>
                <CardContent className="prose prose-sm sm:prose-base dark:prose-invert max-w-none pt-6 space-y-4">
                <h3 className="font-semibold">1. Datos que recopilamos</h3>
                <p>Para proporcionar y mejorar nuestro servicio, recopilamos la siguiente información:</p>
                <ul className="list-disc pl-5">
                    <li><strong>Información de cuenta:</strong> Nombre, dirección de correo electrónico y, opcionalmente, tu número de teléfono para la integración con WhatsApp. Esta información es proporcionada durante tu registro a través de correo o un proveedor como Google.</li>
                    <li><strong>Datos financieros:</strong> Transacciones, incluyendo montos, categorías, notas y fechas, que ingresas manualmente o que son procesadas a través de texto, voz o imágenes de recibos.</li>
                    <li><strong>Datos de uso:</strong> Información anónima sobre cómo interactúas con la aplicación, que nos ayuda a identificar problemas y mejorar la experiencia.</li>
                </ul>

                <h3 className="font-semibold">2. Uso de la Información</h3>
                <p>Utilizamos tus datos para los siguientes fines:</p>
                <ul className="list-disc pl-5">
                    <li>Permitirte gestionar y visualizar tus registros financieros.</li>
                    <li>Vincular tu cuenta con WhatsApp para permitir el registro de transacciones desde esa plataforma.</li>
                    <li>Procesar tus entradas de texto, voz e imágenes de recibos utilizando servicios de Inteligencia Artificial (como Google Gemini) para extraer y clasificar automáticamente los detalles de la transacción.</li>
                    <li>Generar informes y estadísticas personalizadas sobre tus finanzas.</li>
                    <li>Mejorar la funcionalidad y la experiencia general de la aplicación.</li>
                </ul>

                <h3 className="font-semibold">3. Almacenamiento y Seguridad</h3>
                <p>
                    Tus datos se almacenan de forma segura en la infraestructura de Firebase (Google). Implementamos reglas de seguridad para asegurar que solo tú, como usuario autenticado, puedas acceder a tu información financiera.
                </p>

                <h3 className="font-semibold">4. Terceros</h3>
                <p>
                    No vendemos ni compartimos tu información personal identificable con terceros para fines de marketing. Solo compartimos datos con proveedores de servicios que son esenciales para el funcionamiento de la aplicación:
                </p>
                <ul className="list-disc pl-5">
                    <li><strong>Firebase (Google):</strong> Para la autenticación de usuarios y el almacenamiento seguro de datos en la base de datos Firestore.</li>
                    <li><strong>Google Gemini:</strong> Para procesar las entradas de texto, voz e imágenes con el fin de analizar y categorizar tus transacciones.</li>
                </ul>

                <h3 className="font-semibold">5. Tus Derechos</h3>
                <p>Como usuario, tienes control total sobre tus datos:</p>
                <ul className="list-disc pl-5">
                    <li>Puedes acceder y editar tu información de perfil y transacciones en cualquier momento desde la aplicación.</li>
                    <li>Puedes eliminar todo tu historial financiero (transacciones, cuentas, categorías) desde el panel de configuración.</li>
                    <li>Puedes eliminar tu cuenta y todos los datos asociados de forma permanente, también desde la configuración. Esta acción es irreversible.</li>
                </ul>

                <h3 className="font-semibold">6. Cambios en la Política</h3>
                <p>
                    Nos reservamos el derecho de actualizar esta política. Te notificaremos dentro de la aplicación si hay cambios relevantes que afecten tus derechos o la forma en que manejamos tus datos.
                </p>

                <h3 className="font-semibold">7. Contacto</h3>
                <p>
                    Para cualquier consulta sobre privacidad, contáctanos en <a href="mailto:infodeyvidgr@gmail.com" className="text-primary hover:underline">infodeyvidgr@gmail.com</a>.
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
