import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { DataCard, StatusBadge } from "@/components/ui-bits";
import { useStore } from "@/lib/store";
import { brl, pct, fmtDate } from "@/lib/format";

export const Route = createFileRoute("/reajustes")({
  head: () => ({ meta: [{ title: "Reajustes — GestãoADM" }] }),
  component: () => {
    const lst = useStore((s) => s.reajustes);
    const contratos = useStore((s) => s.contratos);
    return (
      <AppShell title="Reajustes Contratuais" subtitle={`${lst.length} reajustes registrados (${lst.filter((r) => r.status === "aplicado").length} aplicados)`}>
        <DataCard title="Reajustes Aplicados e Simulados">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/30">
              <tr className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border">
                <th className="px-4 py-3">Contrato</th>
                <th className="px-3 py-3">Índice</th>
                <th className="px-3 py-3">Período Apuração</th>
                <th className="px-3 py-3">Data-base</th>
                <th className="px-3 py-3 text-right">Percentual</th>
                <th className="px-3 py-3 text-right">Impacto</th>
                <th className="px-3 py-3">Aplicação</th>
                <th className="px-3 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {lst.map((r) => {
                const ct = contratos.find((c) => c.id === r.contratoId);
                return (
                  <tr key={r.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3"><Link to="/contratos/$id" params={{ id: ct!.id }} className="font-mono font-bold hover:text-primary">CT {ct?.numero}</Link></td>
                    <td className="px-3 py-3 font-medium">{r.indice}</td>
                    <td className="px-3 py-3 text-muted-foreground">{r.periodoApuracao}</td>
                    <td className="px-3 py-3">{fmtDate(r.dataBase)}</td>
                    <td className="px-3 py-3 text-right font-mono font-bold text-primary">{pct(r.percentual)}</td>
                    <td className="px-3 py-3 text-right font-mono font-medium">{brl(r.impactoFinanceiro)}</td>
                    <td className="px-3 py-3">{r.dataAplicacao ? fmtDate(r.dataAplicacao) : "—"}</td>
                    <td className="px-3 py-3"><StatusBadge status={r.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </DataCard>
      </AppShell>
    );
  },
});
