"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Receipt,
  Menu,
  Wallet,
  Bell,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    enabled: true,
  },
  {
    label: "Carteira",
    href: "/carteira",
    icon: Wallet,
    enabled: false,
  },
  {
    label: "Transações",
    href: "/transacao",
    icon: Receipt,
    enabled: true,
  },
  {
    label: "Alertas",
    href: "/alertas",
    icon: Bell,
    enabled: false,
  },
  {
    label: "Menu",
    href: "#menu",
    icon: Menu,
    enabled: true,
    isMenu: true,
  },
];

const menuItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Transações", href: "/transacao", icon: Receipt },
  { label: "Carteira", href: "/carteira", icon: Wallet, disabled: true },
  { label: "Alertas", href: "/alertas", icon: Bell, disabled: true },
  { label: "Relatórios", href: "/relatorios", icon: Receipt, disabled: true },
  { label: "Metas", href: "/metas", icon: Receipt, disabled: true },
  { label: "Categorias", href: "/categorias", icon: Receipt, disabled: true },
];

export function BottomNav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-xl border-t border-cyan-500/20 z-50">
        <div className="flex items-center justify-around h-full px-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            if (item.isMenu) {
              return (
                <Sheet
                  key={item.label}
                  open={menuOpen}
                  onOpenChange={setMenuOpen}
                >
                  <SheetTrigger asChild>
                    <button
                      className={cn(
                        "flex flex-col items-center justify-center gap-0.5 p-2 rounded-xl transition-all duration-300 relative group",
                        "text-foreground/50 hover:text-foreground/80"
                      )}
                    >
                      <div className="relative">
                        <Icon className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
                      </div>
                      <span className="text-[10px] font-medium">
                        {item.label}
                      </span>
                    </button>
                  </SheetTrigger>
                  <SheetContent
                    side="right"
                    className="w-72 bg-background/95 backdrop-blur-xl border-l border-cyan-500/20 p-0"
                  >
                    <div className="flex flex-col h-full">
                      {/* User Profile Section */}
                      <div className="p-4 bg-gradient-to-br from-cyan-500/10 via-purple-500/10 to-pink-500/10 border-b border-cyan-500/20">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-14 w-14 border-2 border-cyan-500/50 shadow-lg shadow-cyan-500/20">
                            <AvatarImage src="/diverse-user-avatars.png" />
                            <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-purple-500 text-white font-bold">
                              JD
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <h3 className="text-sm font-bold text-foreground">
                              João da Silva
                            </h3>
                            <p className="text-xs text-foreground/60">
                              joao@email.com
                            </p>
                            <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-semibold bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400 rounded-full border border-cyan-500/30">
                              Premium
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="flex-1 overflow-y-auto p-3 space-y-1">
                        <p className="text-[10px] font-semibold text-foreground/40 uppercase tracking-wider px-2 mb-2">
                          Navegação
                        </p>
                        {menuItems.map((menuItem) => {
                          const MenuIcon = menuItem.icon;
                          const isMenuActive = pathname === menuItem.href;
                          return (
                            <Link
                              key={menuItem.label}
                              href={menuItem.disabled ? "#" : menuItem.href}
                              onClick={() =>
                                !menuItem.disabled && setMenuOpen(false)
                              }
                              className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                                menuItem.disabled
                                  ? "opacity-40 cursor-not-allowed"
                                  : isMenuActive
                                  ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400 border border-cyan-500/30"
                                  : "hover:bg-foreground/5 text-foreground/70 hover:text-foreground"
                              )}
                            >
                              <MenuIcon className="h-4 w-4" />
                              <span className="text-sm font-medium">
                                {menuItem.label}
                              </span>
                              {menuItem.disabled && (
                                <span className="ml-auto text-[9px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground/40">
                                  Em breve
                                </span>
                              )}
                            </Link>
                          );
                        })}

                        <Separator className="my-3 bg-foreground/10" />

                        <p className="text-[10px] font-semibold text-foreground/40 uppercase tracking-wider px-2 mb-2">
                          Configurações
                        </p>
                        <Link
                          href="/configuracoes"
                          onClick={() => setMenuOpen(false)}
                          className={cn(
                            "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                            pathname === "/configuracoes"
                              ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400 border border-cyan-500/30"
                              : "hover:bg-foreground/5 text-foreground/70 hover:text-foreground"
                          )}
                        >
                          <Settings className="h-4 w-4" />
                          <span className="text-sm font-medium">
                            Configurações
                          </span>
                        </Link>
                        <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 hover:bg-foreground/5 text-foreground/70 hover:text-foreground w-full">
                          <span className="text-sm font-medium">
                            Notificações
                          </span>
                        </button>
                      </div>

                      {/* Footer */}
                      <div className="p-3 border-t border-foreground/10">
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        >
                          Sair da conta
                        </Button>
                      </div>
                    </div>
                  </SheetContent>
                </Sheet>
              );
            }

            if (!item.enabled) {
              return (
                <button
                  key={item.label}
                  disabled
                  className="flex flex-col items-center justify-center gap-0.5 p-2 rounded-xl opacity-30 cursor-not-allowed"
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </button>
              );
            }

            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 p-2 rounded-xl transition-all duration-300 relative group",
                  isActive
                    ? "text-cyan-400"
                    : "text-foreground/50 hover:text-foreground/80"
                )}
              >
                {/* Active indicator - glowing pill background */}
                {isActive && (
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-cyan-500/20 via-purple-500/10 to-transparent" />
                )}

                {/* Active top line indicator with glow */}
                {isActive && (
                  <div className="absolute -top-0 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 shadow-lg shadow-cyan-500/50" />
                )}

                <div className="relative z-10">
                  <Icon
                    className={cn(
                      "h-5 w-5 transition-all duration-300",
                      isActive && "drop-shadow-[0_0_8px_rgba(0,212,255,0.8)]"
                    )}
                  />
                </div>
                <span
                  className={cn(
                    "text-[10px] font-medium relative z-10 transition-all duration-300",
                    isActive && "font-bold"
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 bg-background/80 backdrop-blur-xl border-r border-cyan-500/20 flex-col z-50">
        {/* Logo */}
        <div className="h-14 flex items-center px-4 border-b border-cyan-500/20">
          <span className="text-lg font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Fin Sight
          </span>
        </div>

        {/* User Profile */}
        <div className="p-4 border-b border-cyan-500/20">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 border-2 border-cyan-500/50">
              <AvatarImage src="/diverse-user-avatars.png" />
              <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-purple-500 text-white font-bold text-sm">
                JD
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-foreground truncate">
                João da Silva
              </h3>
              <p className="text-xs text-foreground/60 truncate">
                joao@email.com
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.disabled ? "#" : item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 relative group",
                  item.disabled
                    ? "opacity-40 cursor-not-allowed"
                    : isActive
                    ? "text-cyan-400"
                    : "text-foreground/70 hover:text-foreground hover:bg-foreground/5"
                )}
              >
                {/* Active indicator */}
                {isActive && (
                  <>
                    <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-cyan-500/20 via-purple-500/10 to-transparent" />
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-gradient-to-b from-cyan-400 to-purple-400 shadow-lg shadow-cyan-500/50" />
                  </>
                )}
                <Icon
                  className={cn(
                    "h-4 w-4 relative z-10",
                    isActive && "drop-shadow-[0_0_6px_rgba(0,212,255,0.6)]"
                  )}
                />
                <span
                  className={cn(
                    "text-sm font-medium relative z-10",
                    isActive && "font-semibold"
                  )}
                >
                  {item.label}
                </span>
                {item.disabled && (
                  <span className="ml-auto text-[9px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground/40 relative z-10">
                    Em breve
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-cyan-500/20 space-y-1">
          <Link
            href="/configuracoes"
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 w-full text-sm",
              pathname === "/configuracoes"
                ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400"
                : "hover:bg-foreground/5 text-foreground/70 hover:text-foreground"
            )}
          >
            <Settings className="h-4 w-4" />
            Configurações
          </Link>
          <button className="flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 hover:bg-red-500/10 text-red-400 hover:text-red-300 w-full text-sm">
            Sair
          </button>
        </div>
      </aside>
    </>
  );
}
