import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Field, FormActions, inputClass, Modal, selectClass, textareaClass } from "@/components/crud-ui";
import { DataCard, StatusBadge } from "@/components/ui-bits";
import { medicaoTotal } from "@/lib/seed-data";
import { useStore } from "@/lib/store";
import { brl, fmtCompetencia, fmtDate } from "@/lib/format";
import type { NFStatus } from "@/lib/types";

export const Route = createFileRoute("/notas-fiscais")({
  head: () => ({ meta: [{ title: "Notas Fiscais - GestaoADM" }] }),
  component: NotasFiscaisPage,
});

function NotasFiscaisPage() {
  const nfs = useStore((s) => s.notasFiscais);
  const contratos = useStore((s) => s.contratos);
  const medicoes = useStore((s) => s.medicoes);
  const addNotaFiscal = useStore((s) => s.addNotaFiscal);
  const deleteNotaFiscal = useStore((s) => s.deleteNotaFiscal);
  const sorted = useMemo(() => [...nfs].sort((a, b) => b.dataEmissao.localeCompare(a.dataEmissao)), [nfs]);
  const [open, setOpen] = useState(false);

  function submitNotaFiscal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const medicaoId = String(data.get("medicaoId") || "");
    const medicao = medicoes.find((m) => m.id === medicaoId);
    if (!medicao) return;
    const valorBruto = Number(data.get("valorBruto") || 0);
    const retencoes = Number(data.get("retencoes") || 0);
    addNotaFiscal({
      contratoId: medicao.contratoId,
      numero: String(data.get("numero") || "").trim(),
      serie: String(data.get("serie") || "").trim() || "1",
      competencia: medicao.competencia,
      dataEmissao: String(data.get("dataEmissao") || ""),
      dataRecebimento: String(data.get("dataRecebimento") || ""),
      valorBruto,
      retencoes,
      valorLiquido: Number(data.get("valorLiquido") || (valorBruto - retencoes)),
      status: String(data.get("status") || "recebida") as NFStatus,
      medicoesIds: [medicao.id],
      observacoes: String(data.get("observacoes") || "").trim() || undefined,
    });
    setOpen(false);
  }

  return (
    <AppShell
      title="Notas Fiscais"
      subtitle={`${nfs.length} notas cadastradas - Total bruto ${brl(nfs.reduce((s, n) => s + n.valorBruto, 0))}`}
      actions={
        <button
          onClick={() => setOpen(true)}
          className="px-3 py-2 bg-primary text-primary-foreground rounded-md text-xs font-bold flex items-center gap-2 hover:bg-primary/90"
          disabled={medicoes.length === 0}
        >
          <Plus className="size-3.5" /> Cadastrar NF
        </button>
      }
    >
      <DataCard title="Notas Fiscais Vinculadas">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/30">
              <tr className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border">
                <th className="px-4 py-3">No NF / Serie</th>
                <th className="px-3 py-3">Contrato</th>
                <th className="px-3 py-3">Competencia</th>
                <th className="px-3 py-3">Emissao</th>
                <th className="px-3 py-3">Recebimento</th>
                <th className="px-3 py-3 text-right">Valor Bruto</th>
                <th className="px-3 py-3 text-right">Retencoes</th>
                <th className="px-3 py-3 text-right">Liquido</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-4 py-3 text-right">Acoes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sorted.map((nf) => {
                const ct = contratos.find((c) => c.id === nf.contratoId);
                if (!ct) return null;
                return (
                  <tr key={nf.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-mono font-bold">{nf.numero}/{nf.serie}</td>
                    <td className="px-3 py-3"><Link to="/contratos/$id" params={{ id: ct.id }} className="font-mono font-bold hover:text-primary">CT {ct.numero}</Link></td>
                    <td className="px-3 py-3">{fmtCompetencia(nf.competencia)}</td>
                    <td className="px-3 py-3">{fmtDate(nf.dataEmissao)}</td>
                    <td className="px-3 py-3">{fmtDate(nf.dataRecebimento)}</td>
                    <td className="px-3 py-3 text-right font-mono">{brl(nf.valorBruto)}</td>
                    <td className="px-3 py-3 text-right font-mono text-muted-foreground">{brl(nf.retencoes)}</td>
                    <td className="px-3 py-3 text-right font-mono font-medium">{brl(nf.valorLiquido)}</td>
                    <td className="px-3 py-3"><StatusBadge status={nf.status} /></td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          if (confirm("Excluir esta nota fiscal e pagamentos vinculados?")) deleteNotaFiscal(nf.id);
                        }}
                        className="size-8 inline-grid place-items-center rounded-md border border-border text-danger hover:bg-danger/10"
                        aria-label="Excluir nota fiscal"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </DataCard>

      <Modal open={open} onClose={() => setOpen(false)} title="Cadastrar Nota Fiscal" description="Vincule a nota fiscal a uma medicao ainda nao faturada.">
        <NotaFiscalForm onSubmit={submitNotaFiscal} onCancel={() => setOpen(false)} />
      </Modal>
    </AppShell>
  );
}

function NotaFiscalForm({ onSubmit, onCancel }: { onSubmit: (event: FormEvent<HTMLFormElement>) => void; onCancel: () => void }) {
  const medicoes = useStore((s) => s.medicoes);
  const contratos = useStore((s) => s.contratos);
  const nfs = useStore((s) => s.notasFiscais);
  const disponiveis = medicoes.filter((m) => !nfs.some((nf) => nf.medicoesIds.includes(m.id)));
  const [medicaoId, setMedicaoId] = useState(disponiveis[0]?.id ?? "");
  const medicao = disponiveis.find((m) => m.id === medicaoId);
  const contrato = medicao ? contratos.find((c) => c.id === medicao.contratoId) : undefined;
  const valorBruto = medicao ? medicaoTotal(medicao) : 0;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Field label="Medicao">
        <select name="medicaoId" value={medicaoId} onChange={(e) => setMedicaoId(e.target.value)} required className={selectClass}>
          {disponiveis.map((m) => {
            const ct = contratos.find((c) => c.id === m.contratoId);
            return <option key={m.id} value={m.id}>CT {ct?.numero} - {fmtCompetencia(m.competencia)} - {brl(medicaoTotal(m))}</option>;
          })}
        </select>
      </Field>

      {contrato && <div className="rounded-md border border-border bg-muted/30 p-3 text-xs text-muted-foreground">Contrato selecionado: <span className="font-bold text-foreground">CT {contrato.numero}</span></div>}

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Field label="Numero NF"><input name="numero" required className={inputClass} /></Field>
        <Field label="Serie"><input name="serie" defaultValue="1" className={inputClass} /></Field>
        <Field label="Emissao"><input name="dataEmissao" type="date" required defaultValue={today} className={inputClass} /></Field>
        <Field label="Recebimento"><input name="dataRecebimento" type="date" required defaultValue={today} className={inputClass} /></Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Field label="Valor bruto"><input name="valorBruto" type="number" step="0.01" required defaultValue={valorBruto.toFixed(2)} className={inputClass} /></Field>
        <Field label="Retencoes"><input name="retencoes" type="number" step="0.01" required defaultValue="0" className={inputClass} /></Field>
        <Field label="Valor liquido"><input name="valorLiquido" type="number" step="0.01" required defaultValue={valorBruto.toFixed(2)} className={inputClass} /></Field>
        <Field label="Status">
          <select name="status" defaultValue="recebida" className={selectClass}>
            <option value="recebida">Recebida</option>
            <option value="em_conferencia">Em conferencia</option>
            <option value="aprovada">Aprovada</option>
            <option value="recusada">Recusada</option>
          </select>
        </Field>
      </div>

      <Field label="Observacoes"><textarea name="observacoes" className={textareaClass} /></Field>
      <FormActions onCancel={onCancel} submitLabel="Cadastrar NF" />
    </form>
  );
}
