import { Search } from "lucide-react";
import { AppSidebar } from "./app-sidebar";
import type { ReactNode } from "react";

export function AppShell({ title, subtitle, actions, children }: {
  title: string; subtitle?: string; actions?: ReactNode; children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <AppSidebar />
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-card border-b border-border px-8 flex items-center justify-between sticky top-0 z-10">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar contrato, empresa, processo ou nota fiscal..."
              className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-md text-sm outline-none focus:ring-2 focus:ring-ring/30"
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 bg-muted rounded-md ring-1 ring-border">
              <span className="text-[10px] font-bold text-muted-foreground tracking-widest">EXERCÍCIO 2024</span>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-6 flex-1">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
              {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
            </div>
            {actions}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
