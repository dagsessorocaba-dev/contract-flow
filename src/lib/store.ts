import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import * as seed from "./seed-data";
import type { Contrato, ItemContrato, Medicao, NotaFiscal, Pagamento, Reajuste, Aditivo, Supressao, Alerta, Empresa } from "./types";
import { medicaoTotal } from "./seed-data";

type State = {
  empresas: Empresa[];
  contratos: Contrato[];
  itens: ItemContrato[];
  medicoes: Medicao[];
  notasFiscais: NotaFiscal[];
  pagamentos: Pagamento[];
  reajustes: Reajuste[];
  aditivos: Aditivo[];
  supressoes: Supressao[];
  alertas: Alerta[];
};

type Actions = {
  hydrated: boolean;
  setHydrated: (hydrated: boolean) => void;
  addEmpresa: (empresa: Omit<Empresa, "id">) => Empresa;
  upsertContrato: (contrato: Contrato) => void;
  deleteContrato: (id: string) => void;
  upsertItem: (item: ItemContrato) => void;
  deleteItem: (id: string) => void;
  addMedicao: (medicao: Omit<Medicao, "id">) => Medicao;
  deleteMedicao: (id: string) => void;
  addNotaFiscal: (notaFiscal: Omit<NotaFiscal, "id">) => NotaFiscal;
  deleteNotaFiscal: (id: string) => void;
  addPagamento: (pagamento: Omit<Pagamento, "id">) => Pagamento;
  deletePagamento: (id: string) => void;
  upsertReajuste: (reajuste: Reajuste) => void;
  upsertAditivo: (aditivo: Aditivo) => void;
  resolveAlerta: (id: string, resolvido?: boolean) => void;
  resetDemoData: () => void;
  clearOperationalData: () => void;
};

const demoState: State = {
  empresas: seed.empresas,
  contratos: seed.contratos,
  itens: seed.itens,
  medicoes: seed.medicoes,
  notasFiscais: seed.notasFiscais,
  pagamentos: seed.pagamentos,
  reajustes: seed.reajustes,
  aditivos: seed.aditivos,
  supressoes: seed.supressoes,
  alertas: seed.alertas,
};

const emptyState: State = {
  empresas: [],
  contratos: [],
  itens: [],
  medicoes: [],
  notasFiscais: [],
  pagamentos: [],
  reajustes: [],
  aditivos: [],
  supressoes: [],
  alertas: [],
};

const makeId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...demoState,
      hydrated: false,
      setHydrated: (hydrated) => set({ hydrated }),
      addEmpresa: (empresa) => {
        const found = get().empresas.find((e) => e.cnpj.replace(/\D/g, "") === empresa.cnpj.replace(/\D/g, ""));
        if (found) return found;
        const created = { ...empresa, id: makeId("emp") };
        set((s) => ({ empresas: [...s.empresas, created] }));
        return created;
      },
      upsertContrato: (contrato) => set((s) => ({
        contratos: s.contratos.some((c) => c.id === contrato.id)
          ? s.contratos.map((c) => c.id === contrato.id ? contrato : c)
          : [...s.contratos, contrato],
      })),
      deleteContrato: (id) => set((s) => ({
        contratos: s.contratos.filter((c) => c.id !== id),
        itens: s.itens.filter((i) => i.contratoId !== id),
        medicoes: s.medicoes.filter((m) => m.contratoId !== id),
        notasFiscais: s.notasFiscais.filter((n) => n.contratoId !== id),
        pagamentos: s.pagamentos.filter((p) => p.contratoId !== id),
        reajustes: s.reajustes.filter((r) => r.contratoId !== id),
        aditivos: s.aditivos.filter((a) => a.contratoId !== id),
        supressoes: s.supressoes.filter((x) => x.contratoId !== id),
        alertas: s.alertas.filter((a) => a.contratoId !== id),
      })),
      upsertItem: (item) => set((s) => ({
        itens: s.itens.some((i) => i.id === item.id)
          ? s.itens.map((i) => i.id === item.id ? item : i)
          : [...s.itens, item],
      })),
      deleteItem: (id) => set((s) => ({
        itens: s.itens.filter((i) => i.id !== id),
        medicoes: s.medicoes.map((m) => ({ ...m, itens: m.itens.filter((i) => i.itemId !== id) })),
      })),
      addMedicao: (medicao) => {
        const created = { ...medicao, id: makeId("med") };
        set((s) => ({ medicoes: [...s.medicoes, created] }));
        return created;
      },
      deleteMedicao: (id) => set((s) => ({
        medicoes: s.medicoes.filter((m) => m.id !== id),
        notasFiscais: s.notasFiscais.map((nf) => ({ ...nf, medicoesIds: nf.medicoesIds.filter((mId) => mId !== id) })),
      })),
      addNotaFiscal: (notaFiscal) => {
        const created = { ...notaFiscal, id: makeId("nf") };
        set((s) => ({
          notasFiscais: [...s.notasFiscais, created],
          medicoes: s.medicoes.map((m) => created.medicoesIds.includes(m.id) ? { ...m, status: "faturada", notaFiscalId: created.id } : m),
        }));
        return created;
      },
      deleteNotaFiscal: (id) => set((s) => ({
        notasFiscais: s.notasFiscais.filter((n) => n.id !== id),
        pagamentos: s.pagamentos.filter((p) => p.notaFiscalId !== id),
        medicoes: s.medicoes.map((m) => m.notaFiscalId === id ? { ...m, notaFiscalId: undefined, status: "aprovada" } : m),
      })),
      addPagamento: (pagamento) => {
        const created = { ...pagamento, id: makeId("pg") };
        set((s) => ({
          pagamentos: [...s.pagamentos, created],
          notasFiscais: s.notasFiscais.map((nf) => nf.id === created.notaFiscalId ? { ...nf, status: "paga" } : nf),
          medicoes: s.medicoes.map((m) => {
            const nf = s.notasFiscais.find((n) => n.id === created.notaFiscalId);
            return nf?.medicoesIds.includes(m.id) ? { ...m, status: "paga" } : m;
          }),
        }));
        return created;
      },
      deletePagamento: (id) => set((s) => ({ pagamentos: s.pagamentos.filter((p) => p.id !== id) })),
      upsertReajuste: (reajuste) => set((s) => ({
        reajustes: s.reajustes.some((r) => r.id === reajuste.id)
          ? s.reajustes.map((r) => r.id === reajuste.id ? reajuste : r)
          : [...s.reajustes, reajuste],
      })),
      upsertAditivo: (aditivo) => set((s) => ({
        aditivos: s.aditivos.some((a) => a.id === aditivo.id)
          ? s.aditivos.map((a) => a.id === aditivo.id ? aditivo : a)
          : [...s.aditivos, aditivo],
      })),
      resolveAlerta: (id, resolvido = true) => set((s) => ({
        alertas: s.alertas.map((a) => a.id === id ? { ...a, resolvido } : a),
      })),
      resetDemoData: () => set({ ...demoState }),
      clearOperationalData: () => set({ ...emptyState }),
    }),
    {
      name: "gestaoadm-contract-flow-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: ({ hydrated, setHydrated, ...state }) => state,
      onRehydrateStorage: () => (state) => state?.setHydrated(true),
    },
  ),
);

export const newId = makeId;

// ===== Seletores derivados =====
export function useEmpresa(id: string) {
  return useStore((s) => s.empresas.find((e) => e.id === id));
}

export type ContratoMetrics = {
  contrato: Contrato;
  empresa: Empresa | undefined;
  valorExecutado: number;
  valorFaturado: number;
  valorPago: number;
  saldoFinanceiro: number;
  pctExecutado: number;
  pctFaturado: number;
  pctPago: number;
  diasRestantes: number;
  ultimaCompetencia?: string;
  qtdMedicoes: number;
  qtdNotasFiscais: number;
};

export function getContratoMetrics(contratoId: string): ContratoMetrics | null {
  const s = useStore.getState();
  const contrato = s.contratos.find((c) => c.id === contratoId);
  if (!contrato) return null;
  const empresa = s.empresas.find((e) => e.id === contrato.empresaId);
  const meds = s.medicoes.filter((m) => m.contratoId === contratoId);
  const nfs = s.notasFiscais.filter((n) => n.contratoId === contratoId);
  const pgs = s.pagamentos.filter((p) => p.contratoId === contratoId);
  const valorExecutado = meds.reduce((sum, m) => sum + medicaoTotal(m), 0);
  const valorFaturado = nfs.reduce((sum, n) => sum + n.valorBruto, 0);
  const valorPago = pgs.reduce((sum, p) => sum + p.valorPago, 0);
  const saldoFinanceiro = contrato.valorAtualizado - valorExecutado;
  const today = new Date().toISOString().slice(0, 10);
  const diasRestantes = Math.round((new Date(contrato.dataFim).getTime() - new Date(today).getTime()) / 86400000);
  const ultimaCompetencia = meds.length ? meds.map((m) => m.competencia).sort().pop() : undefined;
  return {
    contrato, empresa,
    valorExecutado, valorFaturado, valorPago, saldoFinanceiro,
    pctExecutado: (valorExecutado / contrato.valorAtualizado) * 100,
    pctFaturado: (valorFaturado / contrato.valorAtualizado) * 100,
    pctPago: (valorPago / contrato.valorAtualizado) * 100,
    diasRestantes,
    ultimaCompetencia,
    qtdMedicoes: meds.length,
    qtdNotasFiscais: nfs.length,
  };
}

export function getAllMetrics(): ContratoMetrics[] {
  return useStore.getState().contratos.map((c) => getContratoMetrics(c.id)!).filter(Boolean);
}

export function getItemMetrics(itemId: string) {
  const s = useStore.getState();
  const item = s.itens.find((i) => i.id === itemId);
  if (!item) return null;
  const meds = s.medicoes.filter((m) => m.contratoId === item.contratoId);
  let qtdExecutada = 0;
  let valorExecutado = 0;
  for (const m of meds) {
    for (const mi of m.itens) {
      if (mi.itemId === itemId) {
        qtdExecutada += mi.quantidade;
        valorExecutado += mi.quantidade * mi.valorUnitario;
      }
    }
  }
  const valorTotalAtualizado = item.quantidadeAtualizada * item.valorUnitarioAtual;
  return {
    item,
    valorTotalInicial: item.quantidadeContratada * item.valorUnitarioInicial,
    valorTotalAtualizado,
    qtdExecutada,
    valorExecutado,
    saldoQtd: item.quantidadeAtualizada - qtdExecutada,
    saldoFinanceiro: valorTotalAtualizado - valorExecutado,
    pctExecucao: (qtdExecutada / item.quantidadeAtualizada) * 100,
  };
}
