
"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Sparkles, BarChart3, ListChecks } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { redirect } from 'next/navigation';

const features = [
  {
    icon: Sparkles,
    title: 'Registro Inteligente con IA',
    description: 'Añade transacciones con lenguaje natural o simplemente tomando una foto de tu recibo. La IA se encarga del resto.',
  },
  {
    icon: BarChart3,
    title: 'Visualiza tus Finanzas',
    description: 'Entiende a dónde va tu dinero con gráficos interactivos y resúmenes mensuales claros y concisos.',
  },
  {
    icon: ListChecks,
    title: 'Control Total y Personalizado',
    description: 'Crea tus propias categorías y gestiona todas tus transacciones en un solo lugar. Tu presupuesto, tus reglas.',
  },
];

export default function WelcomePage() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  const { user, loading } = useAuth();
  
  useEffect(() => {
    if (api) {
      setCurrent(api.selectedScrollSnap());
      api.on("select", () => {
        setCurrent(api.selectedScrollSnap());
      });
    }
  }, [api]);

  if (loading) {
     return (
       <div className="flex h-screen items-center justify-center bg-[#1C1C1E] text-white">
        <p>Cargando...</p>
      </div>
    );
  }

  if (user) {
    redirect('/dashboard');
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-[#1C1C1E] text-white">
      <header className="flex justify-between items-center p-4">
        <span className="font-bold text-lg">Quenzo.app</span>
        <Button asChild variant="ghost">
          <Link href="/login">Ya tengo una cuenta</Link>
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
        <Carousel setApi={setApi} className="w-full max-w-md">
          <CarouselContent>
            {features.map((feature, index) => (
              <CarouselItem key={index}>
                <div className="flex flex-col items-center justify-center space-y-4">
                  <div className="space-y-2">
                     <feature.icon className="mx-auto h-8 w-8 text-blue-400" />
                    <h2 className="text-2xl font-bold tracking-tight">{feature.title}</h2>
                    <p className="text-white/70 max-w-xs mx-auto">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        <div className="py-4">
          <div className="flex items-center justify-center gap-2">
            {features.map((_, i) => (
              <button
                key={i}
                onClick={() => api?.scrollTo(i)}
                className={cn(
                  'h-2 w-2 rounded-full transition-all',
                  current === i ? 'w-4 bg-blue-500' : 'bg-gray-600'
                )}
                aria-label={`Ir a la diapositiva ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </main>

      <footer className="w-full p-6 space-y-4">
        <Button asChild size="lg" className="w-full bg-blue-600 hover:bg-blue-700 text-lg h-12">
          <Link href="/signup">Comenzar Ahora</Link>
        </Button>
      </footer>
    </div>
  );
}
