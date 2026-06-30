import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { KpiCard, DataCard, ProgressBar, StatusBadge } from "@/components/ui-bits";
import { getAllMetrics, useStore } from "@/lib/store";
import { brl, brlCompact, pct, fmtCompetencia, daysUntil } from "@/lib/format";
import { medicaoTotal } from "@/lib/seed-data";
import { useMemo } from "react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line, Legend,
} from "recharts";
import { AlertTriangle, FileWarning, Calendar, TrendingUp, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — GestãoADM Contratos" },
      { name: "description", content: "Painel operacional de gestão de contratos administrativos: saldos, execução, faturamento e pagamentos." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const metrics = getAllMetrics();
  const medicoes = useStore((s) => s.medicoes);
  const allAlertas = useStore((s) => s.alertas);
  const notasFiscais = useStore((s) => s.notasFiscais);
  const alertas = useMemo(() => allAlertas.filter((a) => !a.resolvido), [allAlertas]);

  const totalContratado = metrics.reduce((s, m) => s + m.contrato.valorAtualizado, 0);
  const totalInicial = metrics.reduce((s, m) => s + m.contrato.valorInicial, 0);
  const totalExecutado = metrics.reduce((s, m) => s + m.valorExecutado, 0);
  const totalFaturado = metrics.reduce((s, m) => s + m.valorFaturado, 0);
  const totalPago = metrics.reduce((s, m) => s + m.valorPago, 0);
  const saldo = totalContratado - totalExecutado;
  const ativos = metrics.filter((m) => m.contrato.status === "ativo").length;
  const vencendo = metrics.filter((m) => m.diasRestantes > 0 && m.diasRestantes <= 90).length;
  const saldoBaixo = metrics.filter((m) => m.pctExecutado >= 80).length;
  const medicaoSemNF = useMemo(() => medicoes.filter((m) => !notasFiscais.some((nf) => nf.medicoesIds.includes(m.id))).length, [medicoes, notasFiscais]);
  const nfPendentes = notasFiscais.filter((nf) => nf.status === "em_conferencia" || nf.status === "recebida").length;

  const execMensal = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of medicoes) {
      map.set(m.competencia, (map.get(m.competencia) ?? 0) + medicaoTotal(m));
    }
    return [...map.entries()].sort().map(([k, v]) => ({ comp: fmtCompetencia(k), valor: Math.round(v) }));
  }, [medicoes]);

  const execPorContrato = metrics.map((m) => ({
    nome: m.contrato.numero,
    Executado: Math.round(m.valorExecutado),
    Saldo: Math.round(m.saldoFinanceiro),
  }));

  return (
    <AppShell title="Dashboard Operacional" subtitle="Visão consolidada da execução, faturamento e saldo dos contratos sob fiscalização.">
      {/* KPI Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Contratado (atualizado)" value={brlCompact(totalContratado)} hint={`Inicial: ${brlCompact(totalInicial)}`} accent="primary" />
        <KpiCard label="Executado (Medido)" value={brlCompact(totalExecutado)} hint={pct((totalExecutado / totalContratado) * 100) + " do total"} accent="default" trend={{ value: (totalExecutado / totalContratado) * 100 }} />
        <KpiCard label="Faturado (NF)" value={brlCompact(totalFaturado)} hint={pct((totalFaturado / totalContratado) * 100) + " do total"} />
        <KpiCard label="Total Pago" value={brlCompact(totalPago)} hint={pct((totalPago / totalContratado) * 100) + " do total"} />

        <KpiCard label="Saldo Disponível" value={brlCompact(saldo)} accent="success" trend={{ value: (saldo / totalContratado) * 100 }} />
        <KpiCard label="Contratos Ativos" value={ativos.toString().padStart(2, "0")} hint={`${metrics.length} contratos cadastrados`} />
        <KpiCard label="Vencendo em 90 dias" value={vencendo.toString().padStart(2, "0")} accent="warning" />
        <KpiCard label="Saldo Crítico (≥80%)" value={saldoBaixo.toString().padStart(2, "0")} accent="danger" />
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card border border-border rounded-md p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold">Execução Mensal Consolidada</h3>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">R$ por competência</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={execMensal}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.01 240)" />
                <XAxis dataKey="comp" tick={{ fontSize: 11 }} stroke="oklch(0.5 0.02 240)" />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0.02 240)" tickFormatter={(v) => brlCompact(v)} />
                <Tooltip formatter={(v: number) => brl(v)} contentStyle={{ fontSize: 12, borderRadius: 6 }} />
                <Line type="monotone" dataKey="valor" stroke="oklch(0.42 0.14 255)" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} name="Executado" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border rounded-md p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold">Saldo Contratual</h3>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Por contrato</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={execPorContrato} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.01 240)" />
                <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => brlCompact(v)} />
                <YAxis type="category" dataKey="nome" tick={{ fontSize: 10 }} width={70} />
                <Tooltip formatter={(v: number) => brl(v)} contentStyle={{ fontSize: 12, borderRadius: 6 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Executado" stackId="a" fill="oklch(0.42 0.14 255)" />
                <Bar dataKey="Saldo" stackId="a" fill="oklch(0.9 0.01 240)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Tabela de Contratos + Alertas */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DataCard
            title="Contratos sob Fiscalização"
            action={<Link to="/contratos" className="text-[10px] font-bold uppercase tracking-widest text-primary hover:underline">Ver todos →</Link>}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border bg-muted/20">
                    <th className="px-5 py-3">Contrato</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 w-44">Execução</th>
                    <th className="px-5 py-3 text-right">Saldo Financeiro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-sm">
                  {metrics.map((m) => (
                    <tr key={m.contrato.id} className="hover:bg-muted/30 transition-colors group">
                      <td className="px-5 py-3">
                        <Link to="/contratos/$id" params={{ id: m.contrato.id }} className="block">
                          <div className="font-bold text-foreground">CT {m.contrato.numero}</div>
                          <div className="text-[11px] text-muted-foreground truncate max-w-xs">{m.empresa?.razaoSocial}</div>
                        </Link>
                      </td>
                      <td className="px-3 py-3"><StatusBadge status={m.contrato.status} /></td>
                      <td className="px-3 py-3"><ProgressBar value={m.pctExecutado} /></td>
                      <td className="px-5 py-3 text-right">
                        <Link to="/contratos/$id" params={{ id: m.contrato.id }} className="inline-flex items-center gap-1 font-mono font-medium hover:text-primary">
                          {brl(m.saldoFinanceiro)}
                          <ChevronRight className="size-3 opacity-0 group-hover:opacity-100" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>

        <div className="space-y-6">
          <DataCard
            title="Alertas Prioritários"
            action={
              <span className="text-[10px] font-bold uppercase tracking-widest bg-danger/10 text-danger px-2 py-0.5 rounded-full">
                {alertas.filter((a) => a.severidade === "critico").length} críticos
              </span>
            }
          >
            <div className="divide-y divide-border max-h-80 overflow-y-auto">
              {alertas.slice(0, 6).map((a) => {
                const Icon = a.severidade === "critico" ? AlertTriangle : a.tipo.includes("medicao") ? FileWarning : a.tipo.includes("vencimento") ? Calendar : TrendingUp;
                const color = a.severidade === "critico" ? "text-danger" : a.severidade === "atencao" ? "text-warning" : "text-primary";
                return (
                  <div key={a.id} className="p-4 flex gap-3">
                    <Icon className={`size-4 mt-0.5 shrink-0 ${color}`} />
                    <div className="text-xs">
                      <div className="font-semibold leading-tight">{a.mensagem}</div>
                      <div className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">{a.tipo.replace(/_/g, " ")}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </DataCard>

          <DataCard title="Inconsistências Financeiras">
            <div className="p-5 space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Medições sem NF</span>
                <span className="font-mono font-bold text-warning">{medicaoSemNF}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">NFs pendentes conferência</span>
                <span className="font-mono font-bold">{nfPendentes}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Diferença executado vs faturado</span>
                <span className="font-mono font-bold">{brlCompact(totalExecutado - totalFaturado)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Diferença faturado vs pago</span>
                <span className="font-mono font-bold">{brlCompact(totalFaturado - totalPago)}</span>
              </div>
            </div>
          </DataCard>
        </div>
      </section>
    </AppShell>
  );
}
