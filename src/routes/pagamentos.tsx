import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Field, FormActions, inputClass, Modal, selectClass, textareaClass } from "@/components/crud-ui";
import { DataCard, StatusBadge } from "@/components/ui-bits";
import { useStore } from "@/lib/store";
import { brl, fmtDate } from "@/lib/format";

export const Route = createFileRoute("/pagamentos")({
  head: () => ({ meta: [{ title: "Pagamentos - GestaoADM" }] }),
  component: PagamentosPage,
});

function PagamentosPage() {
  const pgs = useStore((s) => s.pagamentos);
  const nfs = useStore((s) => s.notasFiscais);
  const contratos = useStore((s) => s.contratos);
  const addPagamento = useStore((s) => s.addPagamento);
  const deletePagamento = useStore((s) => s.deletePagamento);
  const sorted = useMemo(() => [...pgs].sort((a, b) => b.dataPagamento.localeCompare(a.dataPagamento)), [pgs]);
  const total = pgs.reduce((s, p) => s + p.valorPago, 0);
  const [open, setOpen] = useState(false);

  function submitPagamento(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const notaFiscalId = String(data.get("notaFiscalId") || "");
    const nf = nfs.find((n) => n.id === notaFiscalId);
    if (!nf) return;
    addPagamento({
      notaFiscalId: nf.id,
      contratoId: nf.contratoId,
      dataPagamento: String(data.get("dataPagamento") || ""),
      valorPago: Number(data.get("valorPago") || 0),
      ordemBancaria: String(data.get("ordemBancaria") || "").trim(),
      status: String(data.get("status") || "efetuado") as never,
      observacoes: String(data.get("observacoes") || "").trim() || undefined,
    });
    setOpen(false);
  }

  return (
    <AppShell
      title="Pagamentos"
      subtitle={`${pgs.length} pagamentos - Total ${brl(total)}`}
      actions={
        <button
          onClick={() => setOpen(true)}
          className="px-3 py-2 bg-primary text-primary-foreground rounded-md text-xs font-bold flex items-center gap-2 hover:bg-primary/90"
          disabled={nfs.length === 0}
        >
          <Plus className="size-3.5" /> Novo Pagamento
        </button>
      }
    >
      <DataCard title="Historico de Pagamentos">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/30">
              <tr className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border">
                <th className="px-4 py-3">Ordem Bancaria</th>
                <th className="px-3 py-3">Contrato</th>
                <th className="px-3 py-3">NF Vinculada</th>
                <th className="px-3 py-3">Data Pagamento</th>
                <th className="px-3 py-3 text-right">Valor Pago</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-4 py-3 text-right">Acoes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sorted.map((p) => {
                const nf = nfs.find((n) => n.id === p.notaFiscalId);
                const ct = contratos.find((c) => c.id === p.contratoId);
                if (!ct) return null;
                return (
                  <tr key={p.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-mono font-bold">{p.ordemBancaria}</td>
                    <td className="px-3 py-3"><Link to="/contratos/$id" params={{ id: ct.id }} className="font-mono font-bold hover:text-primary">CT {ct.numero}</Link></td>
                    <td className="px-3 py-3 font-mono">NF {nf?.numero}</td>
                    <td className="px-3 py-3">{fmtDate(p.dataPagamento)}</td>
                    <td className="px-3 py-3 text-right font-mono font-medium">{brl(p.valorPago)}</td>
                    <td className="px-3 py-3"><StatusBadge status={p.status} /></td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          if (confirm("Excluir este pagamento?")) deletePagamento(p.id);
                        }}
                        className="size-8 inline-grid place-items-center rounded-md border border-border text-danger hover:bg-danger/10"
                        aria-label="Excluir pagamento"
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

      <Modal open={open} onClose={() => setOpen(false)} title="Novo Pagamento" description="Registre a ordem bancaria e baixe a nota fiscal selecionada.">
        <PagamentoForm onSubmit={submitPagamento} onCancel={() => setOpen(false)} />
      </Modal>
    </AppShell>
  );
}

function PagamentoForm({ onSubmit, onCancel }: { onSubmit: (event: FormEvent<HTMLFormElement>) => void; onCancel: () => void }) {
  const nfs = useStore((s) => s.notasFiscais);
  const contratos = useStore((s) => s.contratos);
  const pagamentos = useStore((s) => s.pagamentos);
  const pendentes = nfs.filter((nf) => !pagamentos.some((p) => p.notaFiscalId === nf.id));
  const [notaFiscalId, setNotaFiscalId] = useState(pendentes[0]?.id ?? "");
  const nf = pendentes.find((n) => n.id === notaFiscalId);
  const contrato = nf ? contratos.find((c) => c.id === nf.contratoId) : undefined;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Field label="Nota fiscal">
        <select name="notaFiscalId" value={notaFiscalId} onChange={(e) => setNotaFiscalId(e.target.value)} required className={selectClass}>
          {pendentes.map((n) => {
            const ct = contratos.find((c) => c.id === n.contratoId);
            return <option key={n.id} value={n.id}>NF {n.numero} - CT {ct?.numero} - {brl(n.valorLiquido)}</option>;
          })}
        </select>
      </Field>

      {contrato && <div className="rounded-md border border-border bg-muted/30 p-3 text-xs text-muted-foreground">Contrato selecionado: <span className="font-bold text-foreground">CT {contrato.numero}</span></div>}

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Field label="Ordem bancaria"><input name="ordemBancaria" required className={inputClass} /></Field>
        <Field label="Data pagamento"><input name="dataPagamento" type="date" required defaultValue={today} className={inputClass} /></Field>
        <Field label="Valor pago"><input name="valorPago" type="number" step="0.01" required defaultValue={nf?.valorLiquido ?? 0} className={inputClass} /></Field>
        <Field label="Status">
          <select name="status" defaultValue="efetuado" className={selectClass}>
            <option value="efetuado">Efetuado</option>
            <option value="previsto">Previsto</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </Field>
      </div>

      <Field label="Observacoes"><textarea name="observacoes" className={textareaClass} /></Field>
      <FormActions onCancel={onCancel} submitLabel="Registrar pagamento" />
    </form>
  );
}
