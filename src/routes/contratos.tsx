import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { Edit2, Filter, Plus, Trash2 } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Field, FormActions, inputClass, Modal, selectClass, textareaClass } from "@/components/crud-ui";
import { DataCard, ProgressBar, StatusBadge } from "@/components/ui-bits";
import { getAllMetrics, newId, useStore } from "@/lib/store";
import type { Contrato, ContratoStatus, FormaExecucao } from "@/lib/types";
import { brl, cnpjMask, fmtDate } from "@/lib/format";

export const Route = createFileRoute("/contratos")({
  head: () => ({
    meta: [
      { title: "Contratos - GestaoADM" },
      { name: "description", content: "Listagem e cadastro de contratos administrativos." },
    ],
  }),
  component: ContratosPage,
});

function ContratosPage() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return pathname !== "/contratos" ? <Outlet /> : <ContratosListPage />;
}

function ContratosListPage() {
  const contratos = useStore((s) => s.contratos);
  const itens = useStore((s) => s.itens);
  const medicoes = useStore((s) => s.medicoes);
  const empresas = useStore((s) => s.empresas);
  const addEmpresa = useStore((s) => s.addEmpresa);
  const upsertContrato = useStore((s) => s.upsertContrato);
  const deleteContrato = useStore((s) => s.deleteContrato);
  const metrics = useMemo(() => getAllMetrics(), [contratos, itens, medicoes, empresas]);
  const [editing, setEditing] = useState<Contrato | null>(null);
  const [open, setOpen] = useState(false);

  function closeForm() {
    setOpen(false);
    setEditing(null);
  }

  function submitContrato(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const empresa = addEmpresa({
      razaoSocial: String(data.razaoSocial || "").trim(),
      cnpj: String(data.cnpj || "").replace(/\D/g, ""),
    });
    const valorInicial = Number(data.valorInicial || 0);
    upsertContrato({
      id: editing?.id ?? newId("ct"),
      numero: String(data.numero || "").trim(),
      ano: Number(data.ano || new Date().getFullYear()),
      processo: String(data.processo || "").trim(),
      modalidade: String(data.modalidade || "").trim(),
      empresaId: empresa.id,
      objeto: String(data.objeto || "").trim(),
      unidade: String(data.unidade || "").trim(),
      gestor: String(data.gestor || "").trim(),
      fiscalTecnico: String(data.fiscalTecnico || "").trim(),
      fiscalAdministrativo: String(data.fiscalAdministrativo || "").trim(),
      dataAssinatura: String(data.dataAssinatura || ""),
      dataInicio: String(data.dataInicio || ""),
      dataFim: String(data.dataFim || ""),
      prazoMeses: Number(data.prazoMeses || 0),
      valorInicial,
      valorAtualizado: Number(data.valorAtualizado || valorInicial),
      status: String(data.status || "ativo") as ContratoStatus,
      tipo: String(data.tipo || "").trim(),
      formaExecucao: String(data.formaExecucao || "mensal") as FormaExecucao,
      possuiItens: true,
      possuiReajuste: data.possuiReajuste === "on",
      indiceReajuste: String(data.indiceReajuste || "").trim() || undefined,
      dataBaseReajuste: String(data.dataBaseReajuste || "") || undefined,
      observacoes: String(data.observacoes || "").trim() || undefined,
    });
    closeForm();
  }

  return (
    <AppShell
      title="Contratos"
      subtitle={`${metrics.length} contratos cadastrados - ${metrics.filter((m) => m.contrato.status === "ativo").length} ativos`}
      actions={
        <div className="flex gap-2">
          <button className="px-3 py-2 bg-card border border-border rounded-md text-xs font-bold flex items-center gap-2 hover:bg-muted">
            <Filter className="size-3.5" /> Filtros
          </button>
          <button
            onClick={() => setOpen(true)}
            className="px-3 py-2 bg-primary text-primary-foreground rounded-md text-xs font-bold flex items-center gap-2 hover:bg-primary/90"
          >
            <Plus className="size-3.5" /> Novo Contrato
          </button>
        </div>
      }
    >
      <DataCard title="Todos os Contratos">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border bg-muted/20">
                <th className="px-5 py-3">No / Processo</th>
                <th className="px-3 py-3">Empresa</th>
                <th className="px-3 py-3">Objeto</th>
                <th className="px-3 py-3">Vigencia</th>
                <th className="px-3 py-3 w-40">Execucao</th>
                <th className="px-3 py-3 text-right">Saldo</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Acoes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {metrics.map((m) => (
                <tr key={m.contrato.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-5 py-3">
                    <Link to="/contratos/$id" params={{ id: m.contrato.id }} className="font-bold text-foreground hover:text-primary">
                      CT {m.contrato.numero}
                    </Link>
                    <div className="text-[11px] text-muted-foreground font-mono">Proc. {m.contrato.processo}</div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="font-medium text-foreground truncate max-w-[200px]">{m.empresa?.razaoSocial}</div>
                    <div className="text-[11px] text-muted-foreground font-mono">{cnpjMask(m.empresa?.cnpj ?? "")}</div>
                  </td>
                  <td className="px-3 py-3 max-w-xs">
                    <div className="text-xs text-muted-foreground truncate">{m.contrato.objeto}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground/70 mt-0.5">{m.contrato.unidade}</div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="text-xs">{fmtDate(m.contrato.dataFim)}</div>
                    <div className={`text-[11px] font-medium ${m.diasRestantes <= 90 ? "text-warning" : "text-muted-foreground"}`}>
                      {m.diasRestantes > 0 ? `${m.diasRestantes} dias` : "vencido"}
                    </div>
                  </td>
                  <td className="px-3 py-3"><ProgressBar value={m.pctExecutado} /></td>
                  <td className="px-3 py-3 text-right font-mono text-sm font-medium">{brl(m.saldoFinanceiro)}</td>
                  <td className="px-5 py-3"><StatusBadge status={m.contrato.status} /></td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => {
                          setEditing(m.contrato);
                          setOpen(true);
                        }}
                        className="size-8 grid place-items-center rounded-md border border-border hover:bg-muted"
                        aria-label="Editar contrato"
                      >
                        <Edit2 className="size-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm("Excluir este contrato e todos os registros vinculados?")) deleteContrato(m.contrato.id);
                        }}
                        className="size-8 grid place-items-center rounded-md border border-border text-danger hover:bg-danger/10"
                        aria-label="Excluir contrato"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataCard>

      <Modal
        open={open}
        onClose={closeForm}
        title={editing ? "Editar Contrato" : "Novo Contrato"}
        description="Cadastre os dados-base do contrato e da empresa contratada."
      >
        <ContratoForm contrato={editing} onSubmit={submitContrato} onCancel={closeForm} />
      </Modal>
    </AppShell>
  );
}

function ContratoForm({
  contrato,
  onSubmit,
  onCancel,
}: {
  contrato: Contrato | null;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}) {
  const empresas = useStore((s) => s.empresas);
  const empresa = contrato ? empresas.find((e) => e.id === contrato.empresaId) : undefined;
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label="No do contrato"><input name="numero" required defaultValue={contrato?.numero} className={inputClass} /></Field>
        <Field label="Ano"><input name="ano" type="number" required defaultValue={contrato?.ano ?? new Date().getFullYear()} className={inputClass} /></Field>
        <Field label="Processo"><input name="processo" required defaultValue={contrato?.processo} className={inputClass} /></Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Empresa"><input name="razaoSocial" required defaultValue={empresa?.razaoSocial} className={inputClass} /></Field>
        <Field label="CNPJ"><input name="cnpj" required defaultValue={empresa?.cnpj} className={inputClass} /></Field>
      </div>

      <Field label="Objeto"><textarea name="objeto" required defaultValue={contrato?.objeto} className={textareaClass} /></Field>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label="Modalidade"><input name="modalidade" required defaultValue={contrato?.modalidade ?? "Pregao Eletronico"} className={inputClass} /></Field>
        <Field label="Tipo"><input name="tipo" required defaultValue={contrato?.tipo ?? "Prestacao de Servicos"} className={inputClass} /></Field>
        <Field label="Forma de execucao">
          <select name="formaExecucao" defaultValue={contrato?.formaExecucao ?? "mensal"} className={selectClass}>
            <option value="mensal">Mensal</option>
            <option value="por_demanda">Por demanda</option>
            <option value="por_item">Por item</option>
            <option value="ordem_servico">Ordem de servico</option>
            <option value="continua">Continua</option>
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label="Unidade"><input name="unidade" required defaultValue={contrato?.unidade} className={inputClass} /></Field>
        <Field label="Gestor"><input name="gestor" required defaultValue={contrato?.gestor} className={inputClass} /></Field>
        <Field label="Fiscal tecnico"><input name="fiscalTecnico" required defaultValue={contrato?.fiscalTecnico} className={inputClass} /></Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label="Fiscal administrativo"><input name="fiscalAdministrativo" required defaultValue={contrato?.fiscalAdministrativo} className={inputClass} /></Field>
        <Field label="Status">
          <select name="status" defaultValue={contrato?.status ?? "ativo"} className={selectClass}>
            <option value="ativo">Ativo</option>
            <option value="em_alerta">Em alerta</option>
            <option value="em_renovacao">Em renovacao</option>
            <option value="suspenso">Suspenso</option>
            <option value="vencido">Vencido</option>
            <option value="encerrado">Encerrado</option>
          </select>
        </Field>
        <Field label="Prazo em meses"><input name="prazoMeses" type="number" required defaultValue={contrato?.prazoMeses ?? 12} className={inputClass} /></Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Field label="Assinatura"><input name="dataAssinatura" type="date" required defaultValue={contrato?.dataAssinatura} className={inputClass} /></Field>
        <Field label="Inicio"><input name="dataInicio" type="date" required defaultValue={contrato?.dataInicio} className={inputClass} /></Field>
        <Field label="Fim"><input name="dataFim" type="date" required defaultValue={contrato?.dataFim} className={inputClass} /></Field>
        <Field label="Data-base reajuste"><input name="dataBaseReajuste" type="date" defaultValue={contrato?.dataBaseReajuste} className={inputClass} /></Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label="Valor inicial"><input name="valorInicial" type="number" step="0.01" required defaultValue={contrato?.valorInicial ?? 0} className={inputClass} /></Field>
        <Field label="Valor atualizado"><input name="valorAtualizado" type="number" step="0.01" required defaultValue={contrato?.valorAtualizado ?? contrato?.valorInicial ?? 0} className={inputClass} /></Field>
        <Field label="Indice de reajuste"><input name="indiceReajuste" defaultValue={contrato?.indiceReajuste} className={inputClass} /></Field>
      </div>

      <label className="flex items-center gap-2 text-xs font-semibold">
        <input name="possuiReajuste" type="checkbox" defaultChecked={contrato?.possuiReajuste ?? true} />
        Possui reajuste
      </label>

      <Field label="Observacoes"><textarea name="observacoes" defaultValue={contrato?.observacoes} className={textareaClass} /></Field>
      <FormActions onCancel={onCancel} submitLabel={contrato ? "Salvar alteracoes" : "Cadastrar contrato"} />
    </form>
  );
}
