
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Wallet,
  BarChart3,
  Tags,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetTrigger } from "../ui/sheet";
import { AIChatTransactionSheet } from "../transactions/AIChatTransactionSheet";
import { useState } from "react";

const leftLinks = [
  { href: "/dashboard", label: "Panel", icon: LayoutDashboard },
  { href: "/transactions", label: "Transacciones", icon: Wallet },
];

const rightLinks = [
  { href: "/categories", label: "Categorías", icon: Tags },
  { href: "/stats", label: "Stats", icon: BarChart3 },
];

export function BottomNavBar() {
  const pathname = usePathname();
  const [aiSheetOpen, setAiSheetOpen] = useState(false);

  const NavItem = ({
    href,
    label,
    icon: Icon,
  }: {
    href: string;
    label: string;
    icon: React.ElementType;
  }) => {
    const isActive = pathname === href;
    return (
      <Link
        href={href}
        className="flex flex-col items-center justify-center gap-1 flex-1 py-2 group"
      >
        <div
          className={cn(
            "flex items-center justify-center w-14 h-7 rounded-full transition-all duration-300 ease-out",
            isActive
              ? "bg-primary/[0.13] dark:bg-primary/[0.18]"
              : "group-active:bg-foreground/5"
          )}
        >
          <Icon
            className={cn(
              "w-[19px] h-[19px] transition-all duration-300",
              isActive
                ? "text-primary stroke-[2.2px]"
                : "text-muted-foreground stroke-[1.7px]"
            )}
          />
        </div>
        <span
          className={cn(
            "text-[10px] font-medium tracking-wide transition-colors duration-300",
            isActive ? "text-primary" : "text-muted-foreground"
          )}
        >
          {label}
        </span>
      </Link>
    );
  };

  return (
    <>
      {/* Bottom bar */}
      <div
        className="fixed bottom-0 left-0 z-40 w-full"
        style={{
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        <div
          className="flex items-center justify-around"
          style={{
            background: 'hsl(var(--header-background))',
            backdropFilter: 'blur(24px) saturate(180%)',
            WebkitBackdropFilter: 'blur(24px) saturate(180%)',
            borderTop: '1px solid hsl(var(--glass-border))',
            boxShadow: `inset 0 1px 0 hsl(var(--glass-highlight)),
                        0 -4px 20px rgb(0 0 0 / 0.05)`,
            height: '56px',
          }}
        >
          {leftLinks.map((link) => (
            <NavItem key={link.href} {...link} />
          ))}

          {/* FAB — AI Add button (iOS-style) */}
          <div className="flex items-center justify-center flex-shrink-0 px-3">
            <Sheet open={aiSheetOpen} onOpenChange={setAiSheetOpen}>
              <SheetTrigger asChild>
                <button
                  className="relative flex items-center justify-center w-14 h-14 rounded-full -mt-7 spring glow-primary"
                  style={{
                    background: 'linear-gradient(145deg, hsl(211 100% 58%), hsl(211 100% 45%))',
                    boxShadow: `0 4px 20px hsl(211 100% 50% / 0.45),
                                0 1px 4px hsl(211 100% 50% / 0.3),
                                inset 0 1px 0 hsl(0 0% 100% / 0.3)`,
                  }}
                  aria-label="Añadir transacción con IA"
                >
                  <Sparkles className="w-6 h-6 text-white drop-shadow-sm" />
                </button>
              </SheetTrigger>
              <AIChatTransactionSheet onSuccess={() => setAiSheetOpen(false)} />
            </Sheet>
          </div>

          {rightLinks.map((link) => (
            <NavItem key={link.href} {...link} />
          ))}
        </div>
      </div>
      {/* Spacer so content isn't hidden behind nav */}
      <div style={{ height: 'calc(56px + env(safe-area-inset-bottom))' }} />
    </>
  );
}
