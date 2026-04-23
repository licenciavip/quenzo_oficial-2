
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { useAuth } from "@/hooks/use-auth";
import { Bell, Settings } from "lucide-react";
import { useNotifications } from "@/hooks/use-notifications";
import { AppLogo } from "../shared/AppLogo";

export function Header() {
  const { user } = useAuth();
  const { hasUnread } = useNotifications();

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 px-4 md:px-6"
      style={{
        background: 'hsl(var(--header-background))',
        backdropFilter: 'blur(24px) saturate(180%)',
        WebkitBackdropFilter: 'blur(24px) saturate(180%)',
        borderBottom: '1px solid hsl(var(--glass-border))',
        boxShadow: '0 1px 0 hsl(var(--glass-highlight)), 0 4px 16px rgb(0 0 0 / 0.04)',
      }}
    >
      {/* Logo */}
      <Link href="/dashboard" className="flex items-center gap-2 select-none">
        <div className="flex items-center justify-center w-8 h-8 rounded-[10px] bg-primary shadow-sm"
          style={{ boxShadow: '0 2px 8px hsl(211 100% 50% / 0.35)' }}
        >
          <AppLogo className="h-4 w-4 text-white" />
        </div>
        <span className="font-bold text-[17px] tracking-tight">Quenzo</span>
      </Link>

      {/* Actions */}
      <div className="flex items-center gap-1">
        {/* Notification bell */}
        <Link href="/notifications"
          className="relative flex items-center justify-center w-9 h-9 rounded-full transition-colors active:bg-black/5 dark:active:bg-white/5"
        >
          <Bell className="h-[19px] w-[19px] text-foreground/80" />
          {hasUnread && (
            <span className="absolute top-[7px] right-[7px] flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
            </span>
          )}
        </Link>

        {/* Settings */}
        <Link href="/settings"
          className="flex items-center justify-center w-9 h-9 rounded-full transition-colors active:bg-black/5 dark:active:bg-white/5"
        >
          <Settings className="h-[19px] w-[19px] text-foreground/80" />
        </Link>

        {/* Avatar */}
        {user && (
          <Link href="/settings/profile" className="ml-1">
            <Avatar className="h-8 w-8 ring-2 ring-white/70 dark:ring-white/20 shadow-sm">
              <AvatarImage src={user.photoURL || ''} alt={user.displayName || ''} />
              <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                {user.displayName?.[0] || user.email?.[0] || 'U'}
              </AvatarFallback>
            </Avatar>
          </Link>
        )}
      </div>
    </header>
  );
}
