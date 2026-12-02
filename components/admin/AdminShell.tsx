"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LogOut,
  ExternalLink,
  Menu,
  X,
  Home,
  Users,
  DollarSign,
  ShoppingBag,
  Package,
  PieChart,
  Truck,
  Clock,
  Briefcase,
  Settings,
  RefreshCw,
  Maximize2,
  Minimize2,
  Wifi,
  LayoutGrid,
  CreditCard,
  Building2,
  FileText,
  Sparkles,
  Image as ImageIcon,
  Tag,
  Mail,
  Palette,
  QrCode,
  Search,
  Bot,
  Trash2,
} from "lucide-react";
import { ThemeToggle } from "@/components/shop/ThemeToggle";
import { AdminSalesNotificationListener } from "@/components/admin/AdminSalesNotificationListener";

interface AdminShellProps {
  children: React.ReactNode;
  logoutAction: () => Promise<void>;
}

const CORE_POS_NAV = [
  { href: "/admin/pos", label: "POS", icon: Home },
  { href: "/admin/cuentas-por-cobrar", label: "Clientes", icon: Users },
  { href: "/admin/compras", label: "Stock", icon: DollarSign },
  { href: "/admin/ordenes", label: "Órdenes", icon: ShoppingBag },
  { href: "/admin/productos", label: "Productos", icon: Package },
  { href: "/admin/estadisticas", label: "Reportes", icon: PieChart },
  { href: "/admin/corte-caja", label: "Corte Caja", icon: FileText },
  { href: "/admin/conductores", label: "Flota", icon: Truck },
  { href: "/admin/asistencia", label: "Reloj", icon: Clock },
  { href: "/admin/nomina", label: "Nómina", icon: Briefcase },
  { href: "/admin/configuracion", label: "Ajustes", icon: Settings },
];

const EXTRA_MODULES = [
  { href: "/admin/proveedores", label: "Proveedores", icon: Building2 },
  { href: "/admin/cuentas-por-pagar", label: "Cuentas por Pagar", icon: CreditCard },
  { href: "/admin/pagos", label: "Cuentas Bancarias", icon: FileText },
  { href: "/admin/entregas", label: "Entregas", icon: Truck },
  { href: "/admin/doordash", label: "DoorDash Drive", icon: Truck },
  { href: "/admin/adicionales", label: "Adicionales", icon: Sparkles },
  { href: "/admin/sliders", label: "Banners", icon: ImageIcon },
  { href: "/admin/cupones", label: "Cupones", icon: Tag },
  { href: "/admin/correos", label: "Correos & Webmail", icon: Mail },
  { href: "/admin/tema", label: "Editor de Tema", icon: Palette },
  { href: "/admin/qr", label: "Códigos QR", icon: QrCode },
  { href: "/admin/seo", label: "SEO", icon: Search },
  { href: "/admin/blog", label: "Blogger", icon: FileText },
  { href: "/admin/configuracion?tab=chatbot", label: "Chatbot IA", icon: Bot },
  { href: "/admin/papelera", label: "Papelera", icon: Trash2 },
];

export function AdminShell({ children, logoutAction }: AdminShellProps) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isModulesOpen, setIsModulesOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-[#090D16] text-slate-900 dark:text-white flex flex-col transition-colors duration-200">
      <AdminSalesNotificationListener />

      {/* Top POS Header Bar */}
      <header className="h-14 bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Abrir menú"
          >
            {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link href="/admin/pos" className="flex items-center gap-2.5 select-none">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-black text-sm shadow-sm">
              V
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
              VKA POS
            </span>
          </Link>
        </div>

        {/* Right Utility Controls (Bagisto POS style) */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => window.location.reload()}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            title="Sincronizar / Recargar"
          >
            <RefreshCw size={16} />
          </button>

          <button
            onClick={toggleFullscreen}
            className="hidden sm:flex p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            title="Pantalla Completa (F11)"
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>

          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80">
            <ThemeToggle />
          </div>

          <div
            className="hidden sm:flex p-2 rounded-lg border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
            title="Conectado en línea"
          >
            <Wifi size={16} />
          </div>

          {/* Drawer button for secondary backoffice modules */}
          <div className="relative">
            <button
              onClick={() => setIsModulesOpen(!isModulesOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <LayoutGrid size={15} />
              <span className="hidden md:inline">Módulos</span>
            </button>

            {isModulesOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsModulesOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl p-2 z-50 grid grid-cols-1 gap-0.5 max-h-[75vh] overflow-y-auto">
                  <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
                    Backoffice & Tienda
                  </div>
                  {EXTRA_MODULES.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsModulesOpen(false)}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                          active
                            ? "bg-emerald-600 text-white"
                            : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        <Icon size={15} />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                  <div className="border-t border-slate-200 dark:border-slate-800 my-1" />
                  <Link
                    href="/"
                    target="_blank"
                    onClick={() => setIsModulesOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                  >
                    <ExternalLink size={15} />
                    <span>Ver Tienda Online</span>
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Mobile Backdrop */}
        {isMobileOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setIsMobileOpen(false)}
          />
        )}

        {/* Slim POS Icon Rail (Bagisto POS style) */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 top-14 z-50 w-20 bg-white dark:bg-[#0F172A] border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between py-3 px-2 transition-transform duration-200 ${
            isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <nav className="flex flex-col gap-1.5 overflow-y-auto no-scrollbar">
            {CORE_POS_NAV.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== "/admin/pos" && pathname?.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileOpen(false)}
                  className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl transition-all text-center gap-1 ${
                    isActive
                      ? "border-2 border-slate-900 dark:border-white bg-slate-100/80 dark:bg-slate-800/70 text-slate-900 dark:text-white font-bold shadow-sm"
                      : "border-2 border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
                  <span className="text-[10px] leading-tight truncate w-full">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Bottom Logout */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <form action={logoutAction}>
              <button
                type="submit"
                className="w-full flex flex-col items-center justify-center py-2 px-1 rounded-xl text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors gap-1"
              >
                <LogOut size={19} />
                <span className="text-[10px] font-medium">Salir</span>
              </button>
            </form>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 p-4 lg:p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
