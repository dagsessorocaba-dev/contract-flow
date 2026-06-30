import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { DataCard, StatusBadge } from "@/components/ui-bits";
import { useStore } from "@/lib/store";
import { brl, pct, fmtDate } from "@/lib/format";

export const Route = createFileRoute("/aditivos")({
  head: () => ({ meta: [{ title: "Aditivos — GestãoADM" }] }),
  component: () => {
    const lst = useStore((s) => s.aditivos);
    const contratos = useStore((s) => s.contratos);
    return (
      <AppShell title="Aditivos Contratuais" subtitle={`${lst.length} aditivos registrados`}>
        <DataCard title="Histórico de Aditivos">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/30">
              <tr className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border">
                <th className="px-4 py-3">Contrato</th>
                <th className="px-3 py-3">Tipo</th>
                <th className="px-3 py-3">Data</th>
                <th className="px-3 py-3 text-right">Valor</th>
                <th className="px-3 py-3 text-right">% s/ Inicial</th>
                <th className="px-3 py-3 text-right">Itens Afetados</th>
                <th className="px-3 py-3">Justificativa</th>
                <th className="px-3 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {lst.map((a) => {
                const ct = contratos.find((c) => c.id === a.contratoId);
                return (
                  <tr key={a.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3"><Link to="/contratos/$id" params={{ id: ct!.id }} className="font-mono font-bold hover:text-primary">CT {ct?.numero}</Link></td>
                    <td className="px-3 py-3 capitalize">{a.tipo.replace(/_/g, " ")}</td>
                    <td className="px-3 py-3">{fmtDate(a.data)}</td>
                    <td className="px-3 py-3 text-right font-mono">{brl(a.valor)}</td>
                    <td className="px-3 py-3 text-right font-mono font-bold">{pct(a.percentual)}</td>
                    <td className="px-3 py-3 text-right font-mono">{a.itensAfetados.length}</td>
                    <td className="px-3 py-3 text-muted-foreground max-w-xs truncate">{a.justificativa}</td>
                    <td className="px-3 py-3"><StatusBadge status={a.status} /></td>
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
