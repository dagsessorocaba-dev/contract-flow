import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { DataCard, KpiCard, ProgressBar, StatusBadge, EmptyState } from "@/components/ui-bits";
import { useStore, getContratoMetrics, getItemMetrics } from "@/lib/store";
import { medicaoTotal } from "@/lib/seed-data";
import { brl, fmtDate, fmtCompetencia, cnpjMask, pct, num } from "@/lib/format";
import { useState, useMemo } from "react";
import { ArrowLeft, FileText, Receipt, Banknote, TrendingUp, Plus, Minus, History, Folder, ListTree, CalendarClock } from "lucide-react";

export const Route = createFileRoute("/contratos/$id")({
  loader: ({ params }) => {
    const m = getContratoMetrics(params.id);
    if (!m) throw notFound();
    return { id: params.id };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `Contrato ${loaderData?.id ?? ""} — GestãoADM` }],
  }),
  component: ContratoDetalhe,
  notFoundComponent: () => (
    <AppShell title="Contrato não encontrado">
      <Link to="/contratos" className="text-primary text-sm">← Voltar para contratos</Link>
    </AppShell>
  ),
});

type Tab = "resumo" | "itens" | "medicoes" | "notas" | "pagamentos" | "reajustes" | "aditivos" | "supressoes" | "documentos" | "historico";

function ContratoDetalhe() {
  const { id } = Route.useParams();
  const m = getContratoMetrics(id)!;
  const [tab, setTab] = useState<Tab>("resumo");

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: "resumo", label: "Resumo", icon: FileText },
    { key: "itens", label: "Itens Contratados", icon: ListTree },
    { key: "medicoes", label: "Execuções Mensais", icon: CalendarClock },
    { key: "notas", label: "Notas Fiscais", icon: Receipt },
    { key: "pagamentos", label: "Pagamentos", icon: Banknote },
    { key: "reajustes", label: "Reajustes", icon: TrendingUp },
    { key: "aditivos", label: "Aditivos", icon: Plus },
    { key: "supressoes", label: "Supressões", icon: Minus },
    { key: "documentos", label: "Documentos", icon: Folder },
    { key: "historico", label: "Histórico", icon: History },
  ];

  return (
    <AppShell
      title={`CT ${m.contrato.numero}`}
      subtitle={m.contrato.objeto}
      actions={
        <Link to="/contratos" className="px-3 py-2 bg-card border border-border rounded-md text-xs font-bold flex items-center gap-2 hover:bg-muted">
          <ArrowLeft className="size-3.5" /> Voltar
        </Link>
      }
    >
      {/* Cabeçalho de identificação */}
      <div className="bg-card border border-border rounded-md p-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
        <Field label="Empresa contratada" value={m.empresa?.razaoSocial ?? "—"} sub={cnpjMask(m.empresa?.cnpj ?? "")} />
        <Field label="Processo" value={m.contrato.processo} sub={m.contrato.modalidade} />
        <Field label="Unidade Responsável" value={m.contrato.unidade} sub={`Gestor: ${m.contrato.gestor}`} />
        <Field label="Vigência" value={`${fmtDate(m.contrato.dataInicio)} → ${fmtDate(m.contrato.dataFim)}`} sub={`${m.diasRestantes} dias restantes`} />
        <Field label="Fiscal Técnico" value={m.contrato.fiscalTecnico} />
        <Field label="Fiscal Administrativo" value={m.contrato.fiscalAdministrativo} />
        <Field label="Forma de Execução" value={m.contrato.formaExecucao.replace(/_/g, " ")} />
        <Field label="Status" value={<StatusBadge status={m.contrato.status} />} />
      </div>

      {/* KPIs financeiros */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard label="Valor Inicial" value={brl(m.contrato.valorInicial)} />
        <KpiCard label="Valor Atualizado" value={brl(m.contrato.valorAtualizado)} accent="primary" />
        <KpiCard label="Executado" value={brl(m.valorExecutado)} hint={pct(m.pctExecutado)} trend={{ value: m.pctExecutado }} />
        <KpiCard label="Faturado" value={brl(m.valorFaturado)} hint={pct(m.pctFaturado)} />
        <KpiCard label="Pago" value={brl(m.valorPago)} hint={pct(m.pctPago)} />
        <KpiCard label="Saldo" value={brl(m.saldoFinanceiro)} accent={m.pctExecutado >= 80 ? "danger" : "success"} />
      </div>

      {/* Abas */}
      <div className="bg-card border border-border rounded-md overflow-hidden">
        <div className="flex border-b border-border overflow-x-auto bg-muted/20">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={
                  "px-4 py-3 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors " +
                  (tab === t.key
                    ? "border-primary text-primary bg-card"
                    : "border-transparent text-muted-foreground hover:text-foreground")
                }
              >
                <Icon className="size-3.5" /> {t.label}
              </button>
            );
          })}
        </div>
        <div className="p-5">
          {tab === "resumo" && <ResumoTab contratoId={id} />}
          {tab === "itens" && <ItensTab contratoId={id} />}
          {tab === "medicoes" && <MedicoesTab contratoId={id} />}
          {tab === "notas" && <NotasTab contratoId={id} />}
          {tab === "pagamentos" && <PagamentosTab contratoId={id} />}
          {tab === "reajustes" && <ReajustesTab contratoId={id} />}
          {tab === "aditivos" && <AditivosTab contratoId={id} />}
          {tab === "supressoes" && <SupressoesTab contratoId={id} />}
          {tab === "documentos" && <EmptyState label="Nenhum documento anexado ainda. Esta seção permitirá anexar contrato, termos aditivos, apostilamentos e notificações." />}
          {tab === "historico" && <HistoricoTab contratoId={id} />}
        </div>
      </div>
    </AppShell>
  );
}

function Field({ label, value, sub }: { label: string; value: any; sub?: string }) {
  return (
    <div>
      <div className="kpi-label">{label}</div>
      <div className="mt-1 font-semibold text-foreground">{value}</div>
      {sub && <div className="text-[11px] text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}

function ResumoTab({ contratoId }: { contratoId: string }) {
  const allMedicoes = useStore((s) => s.medicoes);
  const allNfs = useStore((s) => s.notasFiscais);
  const allPagamentos = useStore((s) => s.pagamentos);
  const medicoes = useMemo(() => allMedicoes.filter((x) => x.contratoId === contratoId), [allMedicoes, contratoId]);
  const nfs = useMemo(() => allNfs.filter((x) => x.contratoId === contratoId), [allNfs, contratoId]);
  const pagamentos = useMemo(() => allPagamentos.filter((p) => p.contratoId === contratoId), [allPagamentos, contratoId]);

  const linhas = useMemo(() => {
    const compsSet = new Set(medicoes.map((m) => m.competencia));
    return [...compsSet].sort().map((comp) => {
      const med = medicoes.find((m) => m.competencia === comp)!;
      const nf = nfs.find((n) => n.medicoesIds.includes(med.id));
      const pg = nf ? pagamentos.find((p) => p.notaFiscalId === nf.id) : undefined;
      const qtd = med.itens.reduce((s, i) => s + i.quantidade, 0);
      const valorMed = medicaoTotal(med);
      return { comp, qtd, valorMed, nf, pg, status: med.status };
    });
  }, [medicoes, nfs, pagamentos]);

  return (
    <DataCard title="Execução por Competência (Consolidado)">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/30">
            <tr className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border">
              <th className="px-4 py-3">Competência</th>
              <th className="px-4 py-3 text-right">Qtd Total</th>
              <th className="px-4 py-3 text-right">Valor Medido</th>
              <th className="px-4 py-3">Nota Fiscal</th>
              <th className="px-4 py-3 text-right">Valor Faturado</th>
              <th className="px-4 py-3 text-right">Valor Pago</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {linhas.map((l) => (
              <tr key={l.comp} className="hover:bg-muted/30">
                <td className="px-4 py-3 font-bold">{fmtCompetencia(l.comp)}</td>
                <td className="px-4 py-3 text-right font-mono">{num(l.qtd)}</td>
                <td className="px-4 py-3 text-right font-mono font-medium">{brl(l.valorMed)}</td>
                <td className="px-4 py-3 font-mono">{l.nf ? `Nº ${l.nf.numero}` : <span className="text-warning">— sem NF</span>}</td>
                <td className="px-4 py-3 text-right font-mono">{l.nf ? brl(l.nf.valorBruto) : "—"}</td>
                <td className="px-4 py-3 text-right font-mono">{l.pg ? brl(l.pg.valorPago) : "—"}</td>
                <td className="px-4 py-3"><StatusBadge status={l.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DataCard>
  );
}

function ItensTab({ contratoId }: { contratoId: string }) {
  const allItens = useStore((s) => s.itens);
  const itens = useMemo(() => allItens.filter((i) => i.contratoId === contratoId), [allItens, contratoId]);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-muted/30">
          <tr className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border">
            <th className="px-3 py-3">Código</th>
            <th className="px-3 py-3">Descrição</th>
            <th className="px-3 py-3">Un</th>
            <th className="px-3 py-3 text-right">Qtd Contratada</th>
            <th className="px-3 py-3 text-right">Vlr Unit Atual</th>
            <th className="px-3 py-3 text-right">Vlr Total</th>
            <th className="px-3 py-3 text-right">Qtd Executada</th>
            <th className="px-3 py-3 text-right">Saldo Qtd</th>
            <th className="px-3 py-3 w-32">Execução</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {itens.map((i) => {
            const im = getItemMetrics(i.id)!;
            return (
              <tr key={i.id}>
                <td className="px-3 py-3 font-mono font-bold">{i.codigo}</td>
                <td className="px-3 py-3 font-medium">{i.descricao}</td>
                <td className="px-3 py-3 text-muted-foreground">{i.unidade}</td>
                <td className="px-3 py-3 text-right font-mono">{num(i.quantidadeAtualizada)}</td>
                <td className="px-3 py-3 text-right font-mono">{brl(i.valorUnitarioAtual)}</td>
                <td className="px-3 py-3 text-right font-mono font-medium">{brl(im.valorTotalAtualizado)}</td>
                <td className="px-3 py-3 text-right font-mono">{num(im.qtdExecutada)}</td>
                <td className="px-3 py-3 text-right font-mono">{num(im.saldoQtd)}</td>
                <td className="px-3 py-3"><ProgressBar value={im.pctExecucao} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function MedicoesTab({ contratoId }: { contratoId: string }) {
  const allMedicoes = useStore((s) => s.medicoes);
  const medicoes = useMemo(
    () => allMedicoes.filter((m) => m.contratoId === contratoId).sort((a, b) => a.competencia.localeCompare(b.competencia)),
    [allMedicoes, contratoId],
  );
  return (
    <div className="space-y-4">
      {medicoes.map((m) => (
        <div key={m.id} className="border border-border rounded-md">
          <div className="px-4 py-3 bg-muted/30 border-b border-border flex items-center justify-between">
            <div>
              <span className="font-bold text-sm">{fmtCompetencia(m.competencia)}</span>
              <span className="text-[11px] text-muted-foreground ml-3">Lançada em {fmtDate(m.dataLancamento)} por {m.responsavel}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm font-bold">{brl(medicaoTotal(m))}</span>
              <StatusBadge status={m.status} />
            </div>
          </div>
          <table className="w-full text-xs">
            <thead className="text-[10px] uppercase tracking-wider text-muted-foreground">
              <tr><th className="px-4 py-2 text-left">Item</th><th className="px-4 py-2 text-right">Qtd</th><th className="px-4 py-2 text-right">Vlr Unit</th><th className="px-4 py-2 text-right">Subtotal</th></tr>
            </thead>
            <tbody>
              {m.itens.map((mi) => {
                const it = useStore.getState().itens.find((x) => x.id === mi.itemId)!;
                return (
                  <tr key={mi.itemId} className="border-t border-border">
                    <td className="px-4 py-2"><span className="font-mono font-bold">{it.codigo}</span> — {it.descricao}</td>
                    <td className="px-4 py-2 text-right font-mono">{num(mi.quantidade)}</td>
                    <td className="px-4 py-2 text-right font-mono">{brl(mi.valorUnitario)}</td>
                    <td className="px-4 py-2 text-right font-mono font-medium">{brl(mi.quantidade * mi.valorUnitario)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

function NotasTab({ contratoId }: { contratoId: string }) {
  const allNfs = useStore((s) => s.notasFiscais);
  const nfs = useMemo(() => allNfs.filter((n) => n.contratoId === contratoId), [allNfs, contratoId]);
  return (
    <table className="w-full text-left text-xs">
      <thead className="bg-muted/30">
        <tr className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border">
          <th className="px-3 py-3">Nº NF</th><th className="px-3 py-3">Competência</th><th className="px-3 py-3">Emissão</th><th className="px-3 py-3">Recebimento</th>
          <th className="px-3 py-3 text-right">Bruto</th><th className="px-3 py-3 text-right">Retenções</th><th className="px-3 py-3 text-right">Líquido</th><th className="px-3 py-3">Status</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {nfs.map((nf) => (
          <tr key={nf.id}>
            <td className="px-3 py-3 font-mono font-bold">{nf.numero}/{nf.serie}</td>
            <td className="px-3 py-3">{fmtCompetencia(nf.competencia)}</td>
            <td className="px-3 py-3">{fmtDate(nf.dataEmissao)}</td>
            <td className="px-3 py-3">{fmtDate(nf.dataRecebimento)}</td>
            <td className="px-3 py-3 text-right font-mono">{brl(nf.valorBruto)}</td>
            <td className="px-3 py-3 text-right font-mono text-muted-foreground">{brl(nf.retencoes)}</td>
            <td className="px-3 py-3 text-right font-mono font-medium">{brl(nf.valorLiquido)}</td>
            <td className="px-3 py-3"><StatusBadge status={nf.status} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PagamentosTab({ contratoId }: { contratoId: string }) {
  const allPagamentos = useStore((s) => s.pagamentos);
  const nfs = useStore((s) => s.notasFiscais);
  const pgs = useMemo(() => allPagamentos.filter((p) => p.contratoId === contratoId), [allPagamentos, contratoId]);
  return (
    <table className="w-full text-left text-xs">
      <thead className="bg-muted/30">
        <tr className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border">
          <th className="px-3 py-3">OB</th><th className="px-3 py-3">NF Vinculada</th><th className="px-3 py-3">Data</th>
          <th className="px-3 py-3 text-right">Valor</th><th className="px-3 py-3">Status</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {pgs.map((p) => {
          const nf = nfs.find((n) => n.id === p.notaFiscalId);
          return (
            <tr key={p.id}>
              <td className="px-3 py-3 font-mono font-bold">{p.ordemBancaria}</td>
              <td className="px-3 py-3 font-mono">NF {nf?.numero ?? "—"}</td>
              <td className="px-3 py-3">{fmtDate(p.dataPagamento)}</td>
              <td className="px-3 py-3 text-right font-mono font-medium">{brl(p.valorPago)}</td>
              <td className="px-3 py-3"><StatusBadge status={p.status} /></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function ReajustesTab({ contratoId }: { contratoId: string }) {
  const reajustes = useStore((s) => s.reajustes);
  const lst = useMemo(() => reajustes.filter((r) => r.contratoId === contratoId), [reajustes, contratoId]);
  if (!lst.length) return <EmptyState label="Nenhum reajuste registrado para este contrato." />;
  return (
    <div className="space-y-3">
      {lst.map((r) => (
        <div key={r.id} className="border border-border rounded-md p-4 grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
          <Field label="Índice" value={r.indice} sub={r.periodoApuracao} />
          <Field label="Data-base" value={fmtDate(r.dataBase)} />
          <Field label="Percentual" value={<span className="font-mono font-bold text-primary">{pct(r.percentual)}</span>} />
          <Field label="Impacto Financeiro" value={<span className="font-mono">{brl(r.impactoFinanceiro)}</span>} />
          <Field label="Status" value={<StatusBadge status={r.status} />} />
          <div className="col-span-full text-muted-foreground text-[11px]">{r.justificativa}</div>
        </div>
      ))}
    </div>
  );
}

function AditivosTab({ contratoId }: { contratoId: string }) {
  const aditivos = useStore((s) => s.aditivos);
  const lst = useMemo(() => aditivos.filter((a) => a.contratoId === contratoId), [aditivos, contratoId]);
  if (!lst.length) return <EmptyState label="Nenhum aditivo registrado." />;
  return (
    <div className="space-y-3">
      {lst.map((a) => (
        <div key={a.id} className="border border-border rounded-md p-4 grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
          <Field label="Tipo" value={a.tipo.replace(/_/g, " ")} />
          <Field label="Data" value={fmtDate(a.data)} />
          <Field label="Valor" value={<span className="font-mono">{brl(a.valor)}</span>} />
          <Field label="Percentual" value={<span className="font-mono font-bold">{pct(a.percentual)}</span>} />
          <Field label="Status" value={<StatusBadge status={a.status} />} />
          <div className="col-span-full text-muted-foreground text-[11px]">{a.justificativa}</div>
        </div>
      ))}
    </div>
  );
}

function SupressoesTab({ contratoId }: { contratoId: string }) {
  const supressoes = useStore((s) => s.supressoes);
  const lst = useMemo(() => supressoes.filter((x) => x.contratoId === contratoId), [supressoes, contratoId]);
  if (!lst.length) return <EmptyState label="Nenhuma supressão registrada." />;
  return <div>{lst.length}</div>;
}

function HistoricoTab({ contratoId }: { contratoId: string }) {
  const allMedicoes = useStore((s) => s.medicoes);
  const allNfs = useStore((s) => s.notasFiscais);
  const meds = useMemo(() => allMedicoes.filter((m) => m.contratoId === contratoId), [allMedicoes, contratoId]);
  const nfs = useMemo(() => allNfs.filter((n) => n.contratoId === contratoId), [allNfs, contratoId]);
  const events = [
    ...meds.map((m) => ({ data: m.dataLancamento, tipo: "Medição lançada", detail: `${fmtCompetencia(m.competencia)} • ${brl(medicaoTotal(m))} • por ${m.responsavel}` })),
    ...nfs.map((n) => ({ data: n.dataRecebimento, tipo: "NF recebida", detail: `Nº ${n.numero} • ${brl(n.valorBruto)}` })),
  ].sort((a, b) => b.data.localeCompare(a.data));
  return (
    <ol className="space-y-3 text-xs">
      {events.map((e, i) => (
        <li key={i} className="flex gap-4 border-l-2 border-border pl-4 relative">
          <div className="absolute -left-[5px] top-1 size-2 rounded-full bg-primary" />
          <div className="font-mono text-muted-foreground w-24">{fmtDate(e.data)}</div>
          <div>
            <div className="font-bold">{e.tipo}</div>
            <div className="text-muted-foreground">{e.detail}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}
