import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Field, FormActions, inputClass, Modal, selectClass, textareaClass } from "@/components/crud-ui";
import { DataCard, StatusBadge } from "@/components/ui-bits";
import { medicaoTotal } from "@/lib/seed-data";
import { useStore } from "@/lib/store";
import { brl, fmtCompetencia, fmtDate, num } from "@/lib/format";

export const Route = createFileRoute("/medicoes")({
  head: () => ({ meta: [{ title: "Medicoes - GestaoADM" }] }),
  component: MedicoesPage,
});

function MedicoesPage() {
  const medicoes = useStore((s) => s.medicoes);
  const contratos = useStore((s) => s.contratos);
  const nfs = useStore((s) => s.notasFiscais);
  const addMedicao = useStore((s) => s.addMedicao);
  const deleteMedicao = useStore((s) => s.deleteMedicao);
  const sorted = useMemo(() => [...medicoes].sort((a, b) => b.competencia.localeCompare(a.competencia)), [medicoes]);
  const [open, setOpen] = useState(false);

  function submitMedicao(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const contratoId = String(data.get("contratoId") || "");
    const itens = useStore.getState().itens
      .filter((i) => i.contratoId === contratoId)
      .map((i) => ({
        itemId: i.id,
        quantidade: Number(data.get(`qtd:${i.id}`) || 0),
        valorUnitario: i.valorUnitarioAtual,
      }))
      .filter((i) => i.quantidade > 0);

    if (itens.length === 0) {
      alert("Informe ao menos uma quantidade executada.");
      return;
    }

    addMedicao({
      contratoId,
      competencia: String(data.get("competencia") || ""),
      dataLancamento: String(data.get("dataLancamento") || ""),
      responsavel: String(data.get("responsavel") || ""),
      unidadeSolicitante: String(data.get("unidadeSolicitante") || ""),
      status: String(data.get("status") || "lancada") as never,
      observacoes: String(data.get("observacoes") || "").trim() || undefined,
      itens,
    });
    setOpen(false);
  }

  return (
    <AppShell
      title="Execucao Mensal / Medicoes"
      subtitle={`${medicoes.length} medicoes lancadas no sistema`}
      actions={
        <button
          onClick={() => setOpen(true)}
          className="px-3 py-2 bg-primary text-primary-foreground rounded-md text-xs font-bold flex items-center gap-2 hover:bg-primary/90"
          disabled={contratos.length === 0}
        >
          <Plus className="size-3.5" /> Nova Medicao
        </button>
      }
    >
      <DataCard title="Todas as Medicoes">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/30">
              <tr className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border">
                <th className="px-4 py-3">Competencia</th>
                <th className="px-3 py-3">Contrato</th>
                <th className="px-3 py-3">Lancamento</th>
                <th className="px-3 py-3">Responsavel</th>
                <th className="px-3 py-3 text-right">Qtd Itens</th>
                <th className="px-3 py-3 text-right">Valor Total</th>
                <th className="px-3 py-3">NF Vinculada</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-4 py-3 text-right">Acoes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sorted.map((m) => {
                const ct = contratos.find((c) => c.id === m.contratoId);
                const nf = nfs.find((n) => n.medicoesIds.includes(m.id));
                if (!ct) return null;
                return (
                  <tr key={m.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-bold">{fmtCompetencia(m.competencia)}</td>
                    <td className="px-3 py-3"><Link to="/contratos/$id" params={{ id: ct.id }} className="font-mono font-bold hover:text-primary">CT {ct.numero}</Link></td>
                    <td className="px-3 py-3">{fmtDate(m.dataLancamento)}</td>
                    <td className="px-3 py-3 text-muted-foreground">{m.responsavel}</td>
                    <td className="px-3 py-3 text-right font-mono">{num(m.itens.length)}</td>
                    <td className="px-3 py-3 text-right font-mono font-medium">{brl(medicaoTotal(m))}</td>
                    <td className="px-3 py-3 font-mono">{nf ? `NF ${nf.numero}` : <span className="text-warning">-</span>}</td>
                    <td className="px-3 py-3"><StatusBadge status={m.status} /></td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          if (confirm("Excluir esta medicao?")) deleteMedicao(m.id);
                        }}
                        className="size-8 inline-grid place-items-center rounded-md border border-border text-danger hover:bg-danger/10"
                        aria-label="Excluir medicao"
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

      <Modal open={open} onClose={() => setOpen(false)} title="Nova Medicao" description="Informe a competencia e as quantidades executadas por item.">
        <MedicaoForm onSubmit={submitMedicao} onCancel={() => setOpen(false)} />
      </Modal>
    </AppShell>
  );
}

function MedicaoForm({ onSubmit, onCancel }: { onSubmit: (event: FormEvent<HTMLFormElement>) => void; onCancel: () => void }) {
  const contratos = useStore((s) => s.contratos);
  const itens = useStore((s) => s.itens);
  const [contratoId, setContratoId] = useState(contratos[0]?.id ?? "");
  const itensContrato = itens.filter((i) => i.contratoId === contratoId && i.status === "ativo");
  const today = new Date().toISOString().slice(0, 10);
  const competencia = today.slice(0, 7);

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label="Contrato">
          <select name="contratoId" value={contratoId} onChange={(e) => setContratoId(e.target.value)} required className={selectClass}>
            {contratos.map((c) => <option key={c.id} value={c.id}>CT {c.numero}</option>)}
          </select>
        </Field>
        <Field label="Competencia"><input name="competencia" type="month" required defaultValue={competencia} className={inputClass} /></Field>
        <Field label="Data lancamento"><input name="dataLancamento" type="date" required defaultValue={today} className={inputClass} /></Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label="Responsavel"><input name="responsavel" required defaultValue="Fiscal do Contrato" className={inputClass} /></Field>
        <Field label="Unidade solicitante"><input name="unidadeSolicitante" required defaultValue="Unidade Gestora" className={inputClass} /></Field>
        <Field label="Status">
          <select name="status" defaultValue="lancada" className={selectClass}>
            <option value="rascunho">Rascunho</option>
            <option value="lancada">Lancada</option>
            <option value="conferida">Conferida</option>
            <option value="aprovada">Aprovada</option>
          </select>
        </Field>
      </div>

      <div className="border border-border rounded-md overflow-hidden">
        <div className="px-4 py-3 bg-muted/30 text-xs font-bold uppercase tracking-widest text-muted-foreground">Itens executados</div>
        <div className="divide-y divide-border">
          {itensContrato.map((i) => (
            <label key={i.id} className="grid grid-cols-1 sm:grid-cols-[1fr_120px_140px] gap-3 p-4 items-center text-xs">
              <span>
                <span className="block font-semibold">{i.codigo} - {i.descricao}</span>
                <span className="text-muted-foreground">{i.unidade} - {brl(i.valorUnitarioAtual)}</span>
              </span>
              <input name={`qtd:${i.id}`} type="number" step="0.0001" min="0" defaultValue="0" className={inputClass} />
              <span className="font-mono text-right text-muted-foreground">Saldo atual por item</span>
            </label>
          ))}
          {itensContrato.length === 0 && <div className="p-5 text-sm text-muted-foreground">Cadastre itens ativos para este contrato antes de lancar uma medicao.</div>}
        </div>
      </div>

      <Field label="Observacoes"><textarea name="observacoes" className={textareaClass} /></Field>
      <FormActions onCancel={onCancel} submitLabel="Lancar medicao" />
    </form>
  );
}
