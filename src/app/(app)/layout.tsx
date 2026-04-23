
"use client";

import { Header } from "@/components/layout/Header";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { useAuth } from "@/hooks/use-auth";
import { redirect, usePathname } from 'next/navigation';
import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { ClientProviders } from "@/components/providers/client-providers";


function AppLayoutContent({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  useEffect(() => {
    // If loading is finished and there's no user, redirect to welcome page.
    if (!loading && !user) {
      redirect('/welcome');
    }
  }, [user, loading]);

  // While loading, show a spinner to prevent rendering the app with no user data.
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  // If there is a user and the profile is complete, render the full app layout.
  if (user && user.profileComplete) {
    return (
        <ClientProviders>
            <div className="flex flex-col h-screen">
            <Header />
            <main className="flex-1 overflow-y-auto px-4 py-4 md:px-6 lg:px-8 pb-28">
                {children}
            </main>
            <BottomNavBar />
            </div>
        </ClientProviders>
    );
  }

  // If user exists but profile is not complete, `useAuth` handles redirection.
  // We render children here to allow the complete-profile page to be displayed.
  if (user && !user.profileComplete) {
    return <>{children}</>;
  }

  // If loading is done and there's no user, this will be null while redirecting.
  return null;
}


export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <AppLayoutContent>{children}</AppLayoutContent>
  );
}
