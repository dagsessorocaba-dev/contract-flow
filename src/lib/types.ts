export type ContratoStatus = "ativo" | "encerrado" | "suspenso" | "em_renovacao" | "vencido" | "em_alerta";
export type FormaExecucao = "mensal" | "por_demanda" | "por_item" | "ordem_servico" | "continua";
export type MedicaoStatus = "rascunho" | "lancada" | "conferida" | "aprovada" | "faturada" | "paga" | "glosada";
export type NFStatus = "recebida" | "em_conferencia" | "aprovada" | "recusada" | "paga" | "cancelada";
export type AditivoTipo = "acrescimo_quantidade" | "acrescimo_valor" | "prorrogacao" | "inclusao_item" | "alteracao_item" | "outro";
export type AlertaSeveridade = "info" | "atencao" | "critico";

export type Empresa = {
  id: string;
  razaoSocial: string;
  cnpj: string;
};

export type ItemContrato = {
  id: string;
  contratoId: string;
  codigo: string;
  descricao: string;
  unidade: string;
  quantidadeContratada: number;
  quantidadeAtualizada: number;
  valorUnitarioInicial: number;
  valorUnitarioAtual: number;
  status: "ativo" | "encerrado" | "suspenso" | "esgotado";
};

export type Contrato = {
  id: string;
  numero: string;
  ano: number;
  processo: string;
  modalidade: string;
  empresaId: string;
  objeto: string;
  unidade: string;
  gestor: string;
  fiscalTecnico: string;
  fiscalAdministrativo: string;
  dataAssinatura: string;
  dataInicio: string;
  dataFim: string;
  prazoMeses: number;
  valorInicial: number;
  valorAtualizado: number;
  status: ContratoStatus;
  tipo: string;
  formaExecucao: FormaExecucao;
  possuiItens: boolean;
  possuiReajuste: boolean;
  indiceReajuste?: string;
  dataBaseReajuste?: string;
  observacoes?: string;
};

export type MedicaoItem = {
  itemId: string;
  quantidade: number;
  valorUnitario: number;
};

export type Medicao = {
  id: string;
  contratoId: string;
  competencia: string; // YYYY-MM
  dataLancamento: string;
  responsavel: string;
  unidadeSolicitante: string;
  status: MedicaoStatus;
  itens: MedicaoItem[];
  observacoes?: string;
  notaFiscalId?: string;
};

export type NotaFiscal = {
  id: string;
  contratoId: string;
  numero: string;
  serie?: string;
  competencia: string;
  dataEmissao: string;
  dataRecebimento: string;
  valorBruto: number;
  valorLiquido: number;
  retencoes: number;
  status: NFStatus;
  medicoesIds: string[];
  observacoes?: string;
};

export type Pagamento = {
  id: string;
  notaFiscalId: string;
  contratoId: string;
  dataPagamento: string;
  valorPago: number;
  ordemBancaria: string;
  status: "previsto" | "efetuado" | "cancelado";
  observacoes?: string;
};

export type Reajuste = {
  id: string;
  contratoId: string;
  itemIds: string[]; // [] = todos
  indice: string;
  dataBase: string;
  periodoApuracao: string;
  percentual: number;
  impactoFinanceiro: number;
  dataAplicacao: string;
  justificativa: string;
  status: "simulado" | "aprovado" | "aplicado";
};

export type Aditivo = {
  id: string;
  contratoId: string;
  tipo: AditivoTipo;
  data: string;
  valor: number;
  percentual: number;
  itensAfetados: { itemId: string; quantidadeAcrescida: number }[];
  novoPrazoFim?: string;
  justificativa: string;
  status: "simulado" | "aprovado" | "aplicado";
};

export type Supressao = {
  id: string;
  contratoId: string;
  data: string;
  valor: number;
  percentual: number;
  itensAfetados: { itemId: string; quantidadeReduzida: number }[];
  justificativa: string;
  status: "simulada" | "aprovada" | "aplicada";
};

export type Alerta = {
  id: string;
  contratoId?: string;
  tipo: string;
  mensagem: string;
  severidade: AlertaSeveridade;
  data: string;
  resolvido: boolean;
};
