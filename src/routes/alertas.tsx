import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, RotateCcw } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { DataCard, StatusBadge } from "@/components/ui-bits";
import { useStore } from "@/lib/store";
import { fmtDate } from "@/lib/format";

export const Route = createFileRoute("/alertas")({
  head: () => ({ meta: [{ title: "Alertas - GestaoADM" }] }),
  component: AlertasPage,
});

function AlertasPage() {
  const alertas = useStore((s) => s.alertas);
  const contratos = useStore((s) => s.contratos);
  const resolveAlerta = useStore((s) => s.resolveAlerta);
  const ativos = alertas.filter((a) => !a.resolvido);
  return (
    <AppShell
      title="Alertas Automaticos"
      subtitle={`${ativos.length} alertas ativos - ${ativos.filter((a) => a.severidade === "critico").length} criticos`}
    >
      <DataCard title="Painel de Alertas">
        <ul className="divide-y divide-border">
          {alertas.map((a) => {
            const ct = a.contratoId ? contratos.find((c) => c.id === a.contratoId) : null;
            const Icon = a.resolvido ? CheckCircle2 : AlertTriangle;
            const color = a.resolvido ? "text-muted-foreground" : a.severidade === "critico" ? "text-danger" : a.severidade === "atencao" ? "text-warning" : "text-primary";
            return (
              <li key={a.id} className={`px-5 py-4 flex items-start gap-4 ${a.resolvido ? "opacity-60" : ""}`}>
                <Icon className={`size-5 mt-0.5 shrink-0 ${color}`} />
                <div className="flex-1">
                  <div className="font-semibold text-sm">{a.mensagem}</div>
                  <div className="text-[11px] text-muted-foreground mt-1 uppercase tracking-wider flex items-center gap-3">
                    <span>{a.tipo.replace(/_/g, " ")}</span>
                    <span>-</span>
                    <span>{fmtDate(a.data)}</span>
                    {ct && (<><span>-</span><Link to="/contratos/$id" params={{ id: ct.id }} className="text-primary hover:underline">CT {ct.numero}</Link></>)}
                  </div>
                </div>
                <StatusBadge status={a.resolvido ? "encerrado" : a.severidade} />
                <button
                  onClick={() => resolveAlerta(a.id, !a.resolvido)}
                  className="size-8 grid place-items-center rounded-md border border-border hover:bg-muted"
                  aria-label={a.resolvido ? "Reabrir alerta" : "Resolver alerta"}
                >
                  {a.resolvido ? <RotateCcw className="size-3.5" /> : <CheckCircle2 className="size-3.5" />}
                </button>
              </li>
            );
          })}
        </ul>
      </DataCard>
    </AppShell>
  );
}
