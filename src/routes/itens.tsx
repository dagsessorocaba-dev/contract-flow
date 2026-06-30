import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Field, FormActions, inputClass, Modal, selectClass, textareaClass } from "@/components/crud-ui";
import { DataCard, ProgressBar, StatusBadge } from "@/components/ui-bits";
import { getItemMetrics, newId, useStore } from "@/lib/store";
import type { ItemContrato } from "@/lib/types";
import { brl, num } from "@/lib/format";

export const Route = createFileRoute("/itens")({
  head: () => ({ meta: [{ title: "Itens do Contrato - GestaoADM" }] }),
  component: ItensPage,
});

function ItensPage() {
  const itens = useStore((s) => s.itens);
  const contratos = useStore((s) => s.contratos);
  const upsertItem = useStore((s) => s.upsertItem);
  const deleteItem = useStore((s) => s.deleteItem);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ItemContrato | null>(null);

  function closeForm() {
    setOpen(false);
    setEditing(null);
  }

  function submitItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const quantidade = Number(data.quantidadeAtualizada || data.quantidadeContratada || 0);
    const valorUnitario = Number(data.valorUnitarioAtual || data.valorUnitarioInicial || 0);
    upsertItem({
      id: editing?.id ?? newId("it"),
      contratoId: String(data.contratoId),
      codigo: String(data.codigo || "").trim(),
      descricao: String(data.descricao || "").trim(),
      unidade: String(data.unidade || "").trim(),
      quantidadeContratada: Number(data.quantidadeContratada || quantidade),
      quantidadeAtualizada: quantidade,
      valorUnitarioInicial: Number(data.valorUnitarioInicial || valorUnitario),
      valorUnitarioAtual: valorUnitario,
      status: String(data.status || "ativo") as ItemContrato["status"],
    });
    closeForm();
  }

  return (
    <AppShell
      title="Itens dos Contratos"
      subtitle={`${itens.length} itens cadastrados em ${contratos.length} contratos`}
      actions={
        <button
          onClick={() => setOpen(true)}
          className="px-3 py-2 bg-primary text-primary-foreground rounded-md text-xs font-bold flex items-center gap-2 hover:bg-primary/90"
          disabled={contratos.length === 0}
        >
          <Plus className="size-3.5" /> Novo Item
        </button>
      }
    >
      <DataCard title="Todos os Itens">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/30">
              <tr className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border">
                <th className="px-4 py-3">Contrato</th>
                <th className="px-3 py-3">Cod</th>
                <th className="px-3 py-3">Descricao</th>
                <th className="px-3 py-3">Un</th>
                <th className="px-3 py-3 text-right">Qtd Contratada</th>
                <th className="px-3 py-3 text-right">Vlr Unit</th>
                <th className="px-3 py-3 text-right">Vlr Total</th>
                <th className="px-3 py-3 text-right">Qtd Exec</th>
                <th className="px-3 py-3 text-right">Saldo Qtd</th>
                <th className="px-3 py-3 w-32">Execucao</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-4 py-3 text-right">Acoes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {itens.map((i) => {
                const ct = contratos.find((c) => c.id === i.contratoId);
                const im = getItemMetrics(i.id);
                if (!ct || !im) return null;
                return (
                  <tr key={i.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3"><Link to="/contratos/$id" params={{ id: ct.id }} className="font-mono font-bold hover:text-primary">CT {ct.numero}</Link></td>
                    <td className="px-3 py-3 font-mono font-bold">{i.codigo}</td>
                    <td className="px-3 py-3 max-w-xs truncate">{i.descricao}</td>
                    <td className="px-3 py-3 text-muted-foreground">{i.unidade}</td>
                    <td className="px-3 py-3 text-right font-mono">{num(i.quantidadeAtualizada)}</td>
                    <td className="px-3 py-3 text-right font-mono">{brl(i.valorUnitarioAtual)}</td>
                    <td className="px-3 py-3 text-right font-mono font-medium">{brl(im.valorTotalAtualizado)}</td>
                    <td className="px-3 py-3 text-right font-mono">{num(im.qtdExecutada)}</td>
                    <td className="px-3 py-3 text-right font-mono">{num(im.saldoQtd)}</td>
                    <td className="px-3 py-3"><ProgressBar value={im.pctExecucao} /></td>
                    <td className="px-3 py-3"><StatusBadge status={i.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => {
                            setEditing(i);
                            setOpen(true);
                          }}
                          className="size-8 grid place-items-center rounded-md border border-border hover:bg-muted"
                          aria-label="Editar item"
                        >
                          <Edit2 className="size-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm("Excluir este item? Ele tambem sera removido das medicoes.")) deleteItem(i.id);
                          }}
                          className="size-8 grid place-items-center rounded-md border border-border text-danger hover:bg-danger/10"
                          aria-label="Excluir item"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </DataCard>

      <Modal open={open} onClose={closeForm} title={editing ? "Editar Item" : "Novo Item"} description="Cadastre o item contratado, sua quantidade e valor unitario.">
        <ItemForm item={editing} onSubmit={submitItem} onCancel={closeForm} />
      </Modal>
    </AppShell>
  );
}

function ItemForm({
  item,
  onSubmit,
  onCancel,
}: {
  item: ItemContrato | null;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}) {
  const contratos = useStore((s) => s.contratos);
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label="Contrato">
          <select name="contratoId" defaultValue={item?.contratoId ?? contratos[0]?.id} required className={selectClass}>
            {contratos.map((c) => <option key={c.id} value={c.id}>CT {c.numero}</option>)}
          </select>
        </Field>
        <Field label="Codigo"><input name="codigo" required defaultValue={item?.codigo} className={inputClass} /></Field>
        <Field label="Unidade"><input name="unidade" required defaultValue={item?.unidade ?? "un"} className={inputClass} /></Field>
      </div>

      <Field label="Descricao"><textarea name="descricao" required defaultValue={item?.descricao} className={textareaClass} /></Field>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Field label="Qtd contratada"><input name="quantidadeContratada" type="number" step="0.0001" required defaultValue={item?.quantidadeContratada ?? 1} className={inputClass} /></Field>
        <Field label="Qtd atualizada"><input name="quantidadeAtualizada" type="number" step="0.0001" required defaultValue={item?.quantidadeAtualizada ?? 1} className={inputClass} /></Field>
        <Field label="Valor unit. inicial"><input name="valorUnitarioInicial" type="number" step="0.01" required defaultValue={item?.valorUnitarioInicial ?? 0} className={inputClass} /></Field>
        <Field label="Valor unit. atual"><input name="valorUnitarioAtual" type="number" step="0.01" required defaultValue={item?.valorUnitarioAtual ?? 0} className={inputClass} /></Field>
      </div>

      <Field label="Status">
        <select name="status" defaultValue={item?.status ?? "ativo"} className={selectClass}>
          <option value="ativo">Ativo</option>
          <option value="encerrado">Encerrado</option>
          <option value="suspenso">Suspenso</option>
          <option value="esgotado">Esgotado</option>
        </select>
      </Field>

      <FormActions onCancel={onCancel} submitLabel={item ? "Salvar alteracoes" : "Cadastrar item"} />
    </form>
  );
}
