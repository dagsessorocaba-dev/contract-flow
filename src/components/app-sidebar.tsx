import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, FileText, ListTree, CalendarClock, ReceiptText, Banknote,
  TrendingUp, PlusCircle, MinusCircle, FileBarChart, Bell, Settings, Building2,
} from "lucide-react";

const items = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/contratos", label: "Contratos", icon: FileText },
  { to: "/itens", label: "Itens do Contrato", icon: ListTree },
  { to: "/medicoes", label: "Execução / Medições", icon: CalendarClock },
  { to: "/notas-fiscais", label: "Notas Fiscais", icon: ReceiptText },
  { to: "/pagamentos", label: "Pagamentos", icon: Banknote },
];

const ajustes = [
  { to: "/reajustes", label: "Reajustes", icon: TrendingUp },
  { to: "/aditivos", label: "Aditivos", icon: PlusCircle },
  { to: "/supressoes", label: "Supressões", icon: MinusCircle },
];

const sistema = [
  { to: "/relatorios", label: "Relatórios", icon: FileBarChart },
  { to: "/alertas", label: "Alertas", icon: Bell },
  { to: "/configuracoes", label: "Configurações", icon: Settings },
];

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname === to || pathname.startsWith(to + "/");

  const renderItem = (item: { to: string; label: string; icon: any; exact?: boolean }) => {
    const active = isActive(item.to, item.exact);
    const Icon = item.icon;
    return (
      <Link
        key={item.to}
        to={item.to}
        className={
          "flex items-center gap-3 px-3 py-2 rounded-md text-[13px] font-medium transition-colors " +
          (active
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50")
        }
      >
        <Icon className="size-4 shrink-0" />
        <span className="truncate">{item.label}</span>
        {active && <span className="ml-auto size-1.5 rounded-full bg-sidebar-primary" />}
      </Link>
    );
  };

  return (
    <aside className="w-64 bg-sidebar text-sidebar-foreground flex flex-col shrink-0 border-r border-sidebar-border h-screen sticky top-0">
      <div className="p-5 border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="size-9 bg-sidebar-primary rounded-md grid place-items-center">
            <Building2 className="size-5 text-sidebar-primary-foreground" />
          </div>
          <div>
            <div className="font-bold tracking-tight text-sidebar-foreground leading-tight">
              GESTÃO<span className="text-sidebar-primary">ADM</span>
            </div>
            <div className="text-[10px] uppercase tracking-widest text-sidebar-foreground/50">Contratos Públicos</div>
          </div>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {items.map(renderItem)}

        <div className="pt-4 pb-1">
          <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-sidebar-foreground/40">
            Ajustes & Prazos
          </div>
        </div>
        {ajustes.map(renderItem)}

        <div className="pt-4 pb-1">
          <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-sidebar-foreground/40">
            Sistema
          </div>
        </div>
        {sistema.map(renderItem)}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-full bg-sidebar-accent grid place-items-center text-sm font-bold">
            CE
          </div>
          <div className="text-xs leading-tight">
            <div className="font-semibold text-sidebar-foreground">Carlos Eduardo</div>
            <div className="text-sidebar-foreground/50 text-[10px] uppercase tracking-wider">Fiscal Técnico</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
