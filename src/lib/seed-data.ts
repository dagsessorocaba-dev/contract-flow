import type {
  Aditivo, Alerta, Contrato, Empresa, ItemContrato, Medicao, NotaFiscal, Pagamento, Reajuste, Supressao,
} from "./types";

// DADOS 100% FICTÍCIOS PARA DEMONSTRAÇÃO
export const empresas: Empresa[] = [
  { id: "emp-1", razaoSocial: "MedCore Diagnósticos Ltda", cnpj: "12345678000190" },
  { id: "emp-2", razaoSocial: "LimpServ Manutenção e Serviços S.A.", cnpj: "98765432000111" },
  { id: "emp-3", razaoSocial: "TechSupply Brasil Eireli", cnpj: "45678901000122" },
  { id: "emp-4", razaoSocial: "Consultek Soluções Públicas Ltda", cnpj: "33445566000177" },
  { id: "emp-5", razaoSocial: "VigilaMax Segurança Patrimonial", cnpj: "22113344000155" },
];

export const contratos: Contrato[] = [
  {
    id: "ct-1", numero: "042/2023", ano: 2023, processo: "2023.004921",
    modalidade: "Pregão Eletrônico", empresaId: "emp-1",
    objeto: "Prestação de serviços laboratoriais — exames clínicos e de imagem",
    unidade: "Secretaria Municipal de Saúde", gestor: "Ana Beatriz Martins",
    fiscalTecnico: "Carlos Eduardo Silva", fiscalAdministrativo: "Patrícia Ramos",
    dataAssinatura: "2023-12-15", dataInicio: "2024-01-02", dataFim: "2024-12-31",
    prazoMeses: 12, valorInicial: 1800000, valorAtualizado: 1980000,
    status: "ativo", tipo: "Prestação de Serviços", formaExecucao: "mensal",
    possuiItens: true, possuiReajuste: true, indiceReajuste: "IPCA", dataBaseReajuste: "2024-12-15",
  },
  {
    id: "ct-2", numero: "118/2022", ano: 2022, processo: "2022.001108",
    modalidade: "Concorrência", empresaId: "emp-2",
    objeto: "Manutenção predial preventiva e corretiva de unidades administrativas",
    unidade: "Secretaria de Administração", gestor: "Roberto Mendes",
    fiscalTecnico: "Júlio César Oliveira", fiscalAdministrativo: "Mariana Lopes",
    dataAssinatura: "2022-11-20", dataInicio: "2023-01-01", dataFim: "2026-07-15",
    prazoMeses: 42, valorInicial: 540000, valorAtualizado: 580000,
    status: "em_alerta", tipo: "Prestação de Serviços Contínuos", formaExecucao: "continua",
    possuiItens: true, possuiReajuste: true, indiceReajuste: "INPC", dataBaseReajuste: "2024-01-01",
  },
  {
    id: "ct-3", numero: "005/2024", ano: 2024, processo: "2024.000332",
    modalidade: "Pregão Eletrônico", empresaId: "emp-3",
    objeto: "Fornecimento e locação de equipamentos de informática",
    unidade: "Secretaria de Tecnologia", gestor: "Fernanda Souza",
    fiscalTecnico: "Diego Ramires", fiscalAdministrativo: "Lucas Aragão",
    dataAssinatura: "2024-01-10", dataInicio: "2024-02-01", dataFim: "2027-02-01",
    prazoMeses: 36, valorInicial: 1250000, valorAtualizado: 1250000,
    status: "ativo", tipo: "Locação", formaExecucao: "mensal",
    possuiItens: true, possuiReajuste: true, indiceReajuste: "IGPM", dataBaseReajuste: "2025-02-01",
  },
  {
    id: "ct-4", numero: "077/2023", ano: 2023, processo: "2023.007722",
    modalidade: "Dispensa", empresaId: "emp-4",
    objeto: "Consultoria técnica em gestão pública e processos administrativos",
    unidade: "Gabinete do Prefeito", gestor: "Helena Costa",
    fiscalTecnico: "Pedro Antunes", fiscalAdministrativo: "Camila Berto",
    dataAssinatura: "2023-08-01", dataInicio: "2023-08-15", dataFim: "2026-07-15",
    prazoMeses: 12, valorInicial: 240000, valorAtualizado: 240000,
    status: "ativo", tipo: "Consultoria", formaExecucao: "por_demanda",
    possuiItens: true, possuiReajuste: false,
  },
  {
    id: "ct-5", numero: "203/2021", ano: 2021, processo: "2021.020355",
    modalidade: "Pregão Eletrônico", empresaId: "emp-5",
    objeto: "Vigilância patrimonial armada e desarmada em próprios municipais",
    unidade: "Secretaria de Administração", gestor: "Roberto Mendes",
    fiscalTecnico: "Vinícius Marques", fiscalAdministrativo: "Sandra Vieira",
    dataAssinatura: "2021-12-01", dataInicio: "2022-01-01", dataFim: "2026-07-30",
    prazoMeses: 60, valorInicial: 2400000, valorAtualizado: 2640000,
    status: "ativo", tipo: "Serviços Contínuos", formaExecucao: "continua",
    possuiItens: true, possuiReajuste: true, indiceReajuste: "CCT Categoria", dataBaseReajuste: "2025-01-01",
  },
];

export const itens: ItemContrato[] = [
  // Contrato 1 - Exames laboratoriais
  { id: "it-1-1", contratoId: "ct-1", codigo: "EX-001", descricao: "Hemograma Completo", unidade: "exame", quantidadeContratada: 12000, quantidadeAtualizada: 13200, valorUnitarioInicial: 12.50, valorUnitarioAtual: 13.75, status: "ativo" },
  { id: "it-1-2", contratoId: "ct-1", codigo: "EX-002", descricao: "Glicemia em Jejum", unidade: "exame", quantidadeContratada: 8000, quantidadeAtualizada: 8800, valorUnitarioInicial: 8.20, valorUnitarioAtual: 9.02, status: "ativo" },
  { id: "it-1-3", contratoId: "ct-1", codigo: "EX-003", descricao: "Colesterol Total e Frações", unidade: "exame", quantidadeContratada: 6000, quantidadeAtualizada: 6600, valorUnitarioInicial: 18.00, valorUnitarioAtual: 19.80, status: "ativo" },
  { id: "it-1-4", contratoId: "ct-1", codigo: "EX-004", descricao: "Radiografia de Tórax PA/Perfil", unidade: "exame", quantidadeContratada: 3000, quantidadeAtualizada: 3300, valorUnitarioInicial: 45.00, valorUnitarioAtual: 49.50, status: "ativo" },
  { id: "it-1-5", contratoId: "ct-1", codigo: "EX-005", descricao: "Ultrassonografia Abdominal", unidade: "exame", quantidadeContratada: 1500, quantidadeAtualizada: 1650, valorUnitarioInicial: 95.00, valorUnitarioAtual: 104.50, status: "ativo" },
  // Contrato 2 - Manutenção
  { id: "it-2-1", contratoId: "ct-2", codigo: "MAN-01", descricao: "Hora técnica eletricista", unidade: "h", quantidadeContratada: 1200, quantidadeAtualizada: 1200, valorUnitarioInicial: 85.00, valorUnitarioAtual: 92.00, status: "ativo" },
  { id: "it-2-2", contratoId: "ct-2", codigo: "MAN-02", descricao: "Hora técnica hidráulico", unidade: "h", quantidadeContratada: 800, quantidadeAtualizada: 800, valorUnitarioInicial: 80.00, valorUnitarioAtual: 86.50, status: "ativo" },
  { id: "it-2-3", contratoId: "ct-2", codigo: "MAN-03", descricao: "Manutenção mensal de ar-condicionado split", unidade: "un", quantidadeContratada: 480, quantidadeAtualizada: 480, valorUnitarioInicial: 120.00, valorUnitarioAtual: 129.80, status: "ativo" },
  // Contrato 3 - Equipamentos TI
  { id: "it-3-1", contratoId: "ct-3", codigo: "TI-001", descricao: "Locação de notebook corporativo i5/8GB/SSD256", unidade: "mês", quantidadeContratada: 1800, quantidadeAtualizada: 1800, valorUnitarioInicial: 320.00, valorUnitarioAtual: 320.00, status: "ativo" },
  { id: "it-3-2", contratoId: "ct-3", codigo: "TI-002", descricao: "Locação de impressora multifuncional A3", unidade: "mês", quantidadeContratada: 360, quantidadeAtualizada: 360, valorUnitarioInicial: 480.00, valorUnitarioAtual: 480.00, status: "ativo" },
  { id: "it-3-3", contratoId: "ct-3", codigo: "TI-003", descricao: "Locação de monitor 24\" Full HD", unidade: "mês", quantidadeContratada: 1800, quantidadeAtualizada: 1800, valorUnitarioInicial: 95.00, valorUnitarioAtual: 95.00, status: "ativo" },
  // Contrato 4 - Consultoria
  { id: "it-4-1", contratoId: "ct-4", codigo: "CONS-01", descricao: "Hora de consultoria sênior", unidade: "h", quantidadeContratada: 800, quantidadeAtualizada: 800, valorUnitarioInicial: 300.00, valorUnitarioAtual: 300.00, status: "ativo" },
  // Contrato 5 - Vigilância
  { id: "it-5-1", contratoId: "ct-5", codigo: "VIG-01", descricao: "Posto vigilância armada 12x36 diurno", unidade: "posto/mês", quantidadeContratada: 240, quantidadeAtualizada: 264, valorUnitarioInicial: 7800.00, valorUnitarioAtual: 8580.00, status: "ativo" },
  { id: "it-5-2", contratoId: "ct-5", codigo: "VIG-02", descricao: "Posto vigilância desarmada 12x36 noturno", unidade: "posto/mês", quantidadeContratada: 180, quantidadeAtualizada: 198, valorUnitarioInicial: 5600.00, valorUnitarioAtual: 6160.00, status: "ativo" },
];

// Gera medições mensais para 2024 e parte de 2025
function gen(contratoId: string, comp: string, itensExec: { itemId: string; qtd: number }[], status: Medicao["status"] = "aprovada"): Medicao {
  const itensMap = Object.fromEntries(itens.map((i) => [i.id, i]));
  return {
    id: `med-${contratoId}-${comp}`,
    contratoId, competencia: comp,
    dataLancamento: `${comp}-10`,
    responsavel: "Carlos Eduardo Silva",
    unidadeSolicitante: "UBS Central",
    status,
    itens: itensExec.map((e) => ({ itemId: e.itemId, quantidade: e.qtd, valorUnitario: itensMap[e.itemId].valorUnitarioAtual })),
  };
}

const competencias2024 = ["2024-01","2024-02","2024-03","2024-04","2024-05","2024-06","2024-07","2024-08","2024-09","2024-10"];

export const medicoes: Medicao[] = [
  ...competencias2024.map((c, i) => gen("ct-1", c, [
    { itemId: "it-1-1", qtd: 900 + i * 20 },
    { itemId: "it-1-2", qtd: 620 + i * 12 },
    { itemId: "it-1-3", qtd: 460 + i * 10 },
    { itemId: "it-1-4", qtd: 240 + i * 5 },
    { itemId: "it-1-5", qtd: 120 + i * 3 },
  ])),
  ...competencias2024.map((c, i) => gen("ct-2", c, [
    { itemId: "it-2-1", qtd: 95 + i * 2 },
    { itemId: "it-2-2", qtd: 62 + i },
    { itemId: "it-2-3", qtd: 40 },
  ])),
  ...competencias2024.slice(1).map((c) => gen("ct-3", c, [
    { itemId: "it-3-1", qtd: 50 },
    { itemId: "it-3-2", qtd: 10 },
    { itemId: "it-3-3", qtd: 50 },
  ])),
  ...competencias2024.map((c, i) => gen("ct-4", c, [
    { itemId: "it-4-1", qtd: 40 + (i % 3) * 10 },
  ])),
  ...competencias2024.map((c) => gen("ct-5", c, [
    { itemId: "it-5-1", qtd: 22 },
    { itemId: "it-5-2", qtd: 16 },
  ])),
];

// Calcular total da medição
export const medicaoTotal = (m: Medicao) =>
  m.itens.reduce((s, i) => s + i.quantidade * i.valorUnitario, 0);

// Notas fiscais — uma por competência por contrato (geralmente)
export const notasFiscais: NotaFiscal[] = medicoes
  .filter((m) => Number(m.competencia.split("-")[1]) <= 9) // não emitiu NF de outubro ainda
  .map((m, idx) => {
    const total = medicaoTotal(m);
    return {
      id: `nf-${m.id}`,
      contratoId: m.contratoId,
      numero: String(10000 + idx).padStart(6, "0"),
      serie: "1",
      competencia: m.competencia,
      dataEmissao: `${m.competencia}-15`,
      dataRecebimento: `${m.competencia}-18`,
      valorBruto: total,
      valorLiquido: total * 0.95,
      retencoes: total * 0.05,
      status: Number(m.competencia.split("-")[1]) <= 8 ? "paga" : "aprovada",
      medicoesIds: [m.id],
    };
  });

// Pagamentos — somente para NFs status "paga"
export const pagamentos: Pagamento[] = notasFiscais
  .filter((nf) => nf.status === "paga")
  .map((nf, idx) => ({
    id: `pg-${nf.id}`,
    notaFiscalId: nf.id,
    contratoId: nf.contratoId,
    dataPagamento: `${nf.competencia}-28`,
    valorPago: nf.valorLiquido,
    ordemBancaria: `OB${String(50000 + idx).padStart(6, "0")}`,
    status: "efetuado",
  }));

export const reajustes: Reajuste[] = [
  {
    id: "rj-1", contratoId: "ct-1", itemIds: [], indice: "IPCA", dataBase: "2024-12-15",
    periodoApuracao: "Jan/2024 a Dez/2024", percentual: 10, impactoFinanceiro: 180000,
    dataAplicacao: "2024-12-16", justificativa: "Aplicação anual conforme cláusula 8.1",
    status: "aplicado",
  },
  {
    id: "rj-2", contratoId: "ct-5", itemIds: [], indice: "CCT Categoria", dataBase: "2025-01-01",
    periodoApuracao: "Jan/2024 a Dez/2024", percentual: 10, impactoFinanceiro: 240000,
    dataAplicacao: "2025-01-05", justificativa: "Convenção coletiva da categoria",
    status: "aplicado",
  },
  {
    id: "rj-3", contratoId: "ct-2", itemIds: [], indice: "INPC", dataBase: "2025-01-01",
    periodoApuracao: "Jan/2024 a Dez/2024", percentual: 8.2, impactoFinanceiro: 44280,
    dataAplicacao: "", justificativa: "Aguardando publicação do índice",
    status: "simulado",
  },
];

export const aditivos: Aditivo[] = [
  {
    id: "ad-1", contratoId: "ct-1", tipo: "acrescimo_quantidade", data: "2024-09-20",
    valor: 0, percentual: 10,
    itensAfetados: [
      { itemId: "it-1-1", quantidadeAcrescida: 1200 },
      { itemId: "it-1-2", quantidadeAcrescida: 800 },
      { itemId: "it-1-3", quantidadeAcrescida: 600 },
      { itemId: "it-1-4", quantidadeAcrescida: 300 },
      { itemId: "it-1-5", quantidadeAcrescida: 150 },
    ],
    justificativa: "Aumento da demanda de exames na rede municipal",
    status: "aplicado",
  },
  {
    id: "ad-2", contratoId: "ct-5", tipo: "acrescimo_quantidade", data: "2024-06-10",
    valor: 240000, percentual: 10,
    itensAfetados: [
      { itemId: "it-5-1", quantidadeAcrescida: 24 },
      { itemId: "it-5-2", quantidadeAcrescida: 18 },
    ],
    justificativa: "Inclusão de novos próprios municipais",
    status: "aplicado",
  },
];

export const supressoes: Supressao[] = [];

export const alertas: Alerta[] = [
  { id: "al-1", contratoId: "ct-2", tipo: "saldo_critico", mensagem: "Contrato 118/2022 com saldo financeiro abaixo de 15%", severidade: "critico", data: "2024-10-12", resolvido: false },
  { id: "al-2", contratoId: "ct-1", tipo: "reajuste_possivel", mensagem: "Contrato 042/2023 atinge data-base de reajuste em 60 dias", severidade: "atencao", data: "2024-10-15", resolvido: false },
  { id: "al-3", contratoId: "ct-3", tipo: "execucao_baixa", mensagem: "Contrato 005/2024 com execução abaixo do previsto (15%)", severidade: "atencao", data: "2024-10-10", resolvido: false },
  { id: "al-4", contratoId: "ct-1", tipo: "medicao_sem_nf", mensagem: "Medição de Out/2024 do CT 042/2023 sem nota fiscal vinculada", severidade: "atencao", data: "2024-11-02", resolvido: false },
  { id: "al-5", contratoId: "ct-2", tipo: "vencimento_proximo", mensagem: "Contrato 118/2022 vence em 60 dias", severidade: "atencao", data: "2024-11-01", resolvido: false },
  { id: "al-6", contratoId: "ct-1", tipo: "aditivo_limite", mensagem: "Contrato 042/2023 atingiu 10% de aditivos (limite 25%)", severidade: "info", data: "2024-09-21", resolvido: true },
];
