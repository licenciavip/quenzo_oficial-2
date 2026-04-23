
"use client";

import { useEffect, useState } from 'react';
import { useNotifications } from '@/hooks/use-notifications';
import type { Notification } from '@/types';
import PageHeader from '@/components/shared/PageHeader';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Loader2, BellOff, ChevronLeft, FileText, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useWeeklyAnalysis } from '@/hooks/use-weekly-analysis';


function NotificationItem({ notification }: { notification: Notification }) {
  const safeCreatedAt = notification.createdAt instanceof Date
    ? notification.createdAt
    : new Date(notification.createdAt);



  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <h3 className="font-semibold">{notification.title}</h3>
              <p className="text-xs text-muted-foreground whitespace-nowrap">
                {formatDistanceToNow(safeCreatedAt, { addSuffix: true, locale: es })}
              </p>
            </div>
            <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">{notification.message}</p>
          </div>
        </div>
      </CardContent>
      {notification.cta && (
        <CardFooter className="flex justify-end gap-2 bg-muted/50 p-3">
          <Button asChild size="sm" variant="default">
            <Link href={notification.cta.url}>{notification.cta.label}</Link>
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}


export default function NotificationsPage() {
  const { notifications, loading, markAsSeen } = useNotifications();
  const { isAnalysisAvailable, isGenerated, generateAnalysis, loading: analysisLoading } = useWeeklyAnalysis();
  const router = useRouter();

  useEffect(() => {
    // Cuando el usuario visita esta página, marcamos todas las notificaciones como vistas.
    markAsSeen();
  }, [markAsSeen]);


  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const handleGenerateReport = async () => {
    await generateAnalysis();
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="shrink-0">
          <ChevronLeft className="h-5 w-5" />
          <span className="sr-only">Volver</span>
        </Button>
        <PageHeader
          title="Notificaciones"
          description="Aquí encontrarás las comunicaciones importantes."
        />
      </div>

      {isAnalysisAvailable && !isGenerated && (
        <Card className="bg-primary/10 border-primary/20">
          <CardHeader>
            <div className="flex items-center gap-3">
              <FileText className="h-6 w-6 text-primary" />
              <h3 className="text-lg font-semibold">¡Tu Informe Semanal está listo para generar!</h3>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Revisa el análisis de tu comportamiento financiero de la última semana y obtén recomendaciones personalizadas.</p>
          </CardContent>
          <CardFooter>
            <Button onClick={handleGenerateReport} disabled={analysisLoading}>
              {analysisLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Generar Informe Semanal
            </Button>
          </CardFooter>
        </Card>
      )}

      {isGenerated && (
        <Card className="bg-green-500/10 border-green-500/20">
          <CardHeader>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-6 w-6 text-green-600" />
              <h3 className="text-lg font-semibold">¡Informe generado con éxito!</h3>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Tu análisis financiero de la semana está listo para ser visualizado.</p>
          </CardContent>
          <CardFooter>
            <Button variant="default" onClick={() => router.push('/weekly-report')}>
              Ver Informe Generado
            </Button>
          </CardFooter>
        </Card>
      )}

      <div className="space-y-4">
        {notifications.length > 0 ? (
          notifications.map(notif => (
            <NotificationItem key={notif.id} notification={notif} />
          ))
        ) : (
          <div className="text-center py-20 text-muted-foreground flex flex-col items-center gap-4">
            <BellOff className="h-12 w-12" />
            <p className="text-lg font-medium">No hay comunicaciones nuevas</p>
            <p className="max-w-xs mx-auto">Cuando haya algo importante que necesites saber, aparecerá aquí.</p>
          </div>
        )}
      </div>
    </div>
  );
}
