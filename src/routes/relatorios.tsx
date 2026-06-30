import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { DataCard } from "@/components/ui-bits";
import { FileText, Download } from "lucide-react";

const relatorios = [
  "Relatório geral de contratos",
  "Saldo por contrato",
  "Saldo por item",
  "Execução mensal consolidada",
  "Serviços/exames realizados por mês",
  "Notas fiscais por período",
  "Pagamentos por período",
  "Medições pendentes de NF",
  "Contratos próximos do vencimento",
  "Histórico de reajustes",
  "Histórico de aditivos",
  "Histórico de supressões",
  "Extrato completo do contrato",
];

export const Route = createFileRoute("/relatorios")({
  head: () => ({ meta: [{ title: "Relatórios — GestãoADM" }] }),
  component: () => (
    <AppShell title="Relatórios" subtitle="Relatórios exportáveis em Excel e PDF">
      <DataCard title="Relatórios Disponíveis">
        <ul className="divide-y divide-border">
          {relatorios.map((r) => (
            <li key={r} className="flex items-center justify-between px-5 py-3 hover:bg-muted/20 text-sm">
              <div className="flex items-center gap-3">
                <FileText className="size-4 text-muted-foreground" />
                <span className="font-medium">{r}</span>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-card border border-border rounded-md hover:bg-muted flex items-center gap-1.5">
                  <Download className="size-3" /> PDF
                </button>
                <button className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-card border border-border rounded-md hover:bg-muted flex items-center gap-1.5">
                  <Download className="size-3" /> Excel
                </button>
              </div>
            </li>
          ))}
        </ul>
      </DataCard>
    </AppShell>
  ),
});
