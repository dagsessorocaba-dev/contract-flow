import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function KpiCard({
  label, value, hint, accent, trend,
}: {
  label: string; value: ReactNode; hint?: ReactNode;
  accent?: "default" | "success" | "warning" | "danger" | "primary";
  trend?: { value: number; label?: string };
}) {
  const accentBar = {
    default: "bg-border",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-danger",
    primary: "bg-primary",
  }[accent ?? "default"];
  return (
    <div className="bg-card border border-border rounded-md p-4 relative overflow-hidden">
      <div className={cn("absolute left-0 top-0 bottom-0 w-1", accentBar)} />
      <div className="pl-2">
        <p className="kpi-label">{label}</p>
        <div className="mt-2 text-2xl font-mono font-bold tabular">{value}</div>
        {hint && <p className="text-[11px] text-muted-foreground mt-2 font-medium">{hint}</p>}
        {trend && (
          <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
            <div className={cn("h-full", accentBar)} style={{ width: `${Math.min(100, Math.max(0, trend.value))}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const norm = status.toLowerCase().replace(/_/g, " ");
  const styles: Record<string, string> = {
    ativo: "bg-success/10 text-success ring-success/20",
    aprovada: "bg-success/10 text-success ring-success/20",
    aprovado: "bg-success/10 text-success ring-success/20",
    aplicado: "bg-success/10 text-success ring-success/20",
    aplicada: "bg-success/10 text-success ring-success/20",
    paga: "bg-success/10 text-success ring-success/20",
    efetuado: "bg-success/10 text-success ring-success/20",
    "em alerta": "bg-danger/10 text-danger ring-danger/20",
    critico: "bg-danger/10 text-danger ring-danger/20",
    vencido: "bg-danger/10 text-danger ring-danger/20",
    glosada: "bg-danger/10 text-danger ring-danger/20",
    recusada: "bg-danger/10 text-danger ring-danger/20",
    cancelado: "bg-danger/10 text-danger ring-danger/20",
    suspenso: "bg-warning/10 text-warning-foreground ring-warning/20",
    "em renovacao": "bg-warning/10 text-warning-foreground ring-warning/20",
    "em conferencia": "bg-warning/10 text-warning-foreground ring-warning/20",
    atencao: "bg-warning/10 text-warning-foreground ring-warning/20",
    simulado: "bg-accent text-accent-foreground ring-border",
    simulada: "bg-accent text-accent-foreground ring-border",
    rascunho: "bg-muted text-muted-foreground ring-border",
    lancada: "bg-primary/10 text-primary ring-primary/20",
    conferida: "bg-primary/10 text-primary ring-primary/20",
    faturada: "bg-primary/10 text-primary ring-primary/20",
    recebida: "bg-primary/10 text-primary ring-primary/20",
    previsto: "bg-muted text-muted-foreground ring-border",
    encerrado: "bg-muted text-muted-foreground ring-border",
    encerrada: "bg-muted text-muted-foreground ring-border",
    esgotado: "bg-muted text-muted-foreground ring-border",
    info: "bg-primary/10 text-primary ring-primary/20",
  };
  return (
    <span className={cn(
      "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ring-1",
      styles[norm] ?? "bg-muted text-muted-foreground ring-border"
    )}>
      {norm}
    </span>
  );
}

export function ProgressBar({ value, tone = "primary" }: { value: number; tone?: "primary" | "success" | "warning" | "danger" }) {
  const v = Math.min(100, Math.max(0, value));
  const auto = v >= 90 ? "danger" : v >= 75 ? "warning" : tone;
  const c = { primary: "bg-primary", success: "bg-success", warning: "bg-warning", danger: "bg-danger" }[auto];
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
        <div className={cn("h-full", c)} style={{ width: `${v}%` }} />
      </div>
      <span className="text-[10px] font-mono text-muted-foreground tabular w-10 text-right">{v.toFixed(0)}%</span>
    </div>
  );
}

export function DataCard({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-md overflow-hidden">
      <div className="px-5 py-3 border-b border-border flex items-center justify-between bg-muted/30">
        <h3 className="text-sm font-bold">{title}</h3>
        {action}
      </div>
      <div>{children}</div>
    </div>
  );
}

export function EmptyState({ label }: { label: string }) {
  return (
    <div className="py-16 text-center text-sm text-muted-foreground">
      {label}
    </div>
  );
}
