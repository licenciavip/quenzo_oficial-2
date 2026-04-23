
"use client";
import { useAuth } from '@/hooks/use-auth';
import { redirect } from 'next/navigation';
import { Loader2 } from 'lucide-react';

function HomePage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
       <div className="flex h-screen items-center justify-center bg-background text-foreground">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    redirect('/welcome');
  } else {
    redirect('/dashboard');
  }

  return null;
}

export default HomePage;
