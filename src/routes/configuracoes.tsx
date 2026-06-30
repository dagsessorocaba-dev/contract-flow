import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/app-shell";
import { DataCard, StatusBadge } from "@/components/ui-bits";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/configuracoes")({
  head: () => ({ meta: [{ title: "Configuracoes - GestaoADM" }] }),
  component: ConfiguracoesPage,
});

function ConfiguracoesPage() {
  const hydrated = useStore((s) => s.hydrated);
  const contratos = useStore((s) => s.contratos.length);
  const itens = useStore((s) => s.itens.length);
  const medicoes = useStore((s) => s.medicoes.length);
  const nfs = useStore((s) => s.notasFiscais.length);
  const pagamentos = useStore((s) => s.pagamentos.length);
  const resetDemoData = useStore((s) => s.resetDemoData);
  const clearOperationalData = useStore((s) => s.clearOperationalData);

  return (
    <AppShell title="Configuracoes" subtitle="Parametros gerais, dados locais e limites de alertas">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DataCard title="Base de Dados Local">
          <div className="p-5 space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Persistencia no navegador</span>
              <StatusBadge status={hydrated ? "ativo" : "rascunho"} />
            </div>
            <Setting label="Contratos" value={String(contratos)} />
            <Setting label="Itens" value={String(itens)} />
            <Setting label="Medicoes" value={String(medicoes)} />
            <Setting label="Notas fiscais" value={String(nfs)} />
            <Setting label="Pagamentos" value={String(pagamentos)} />
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                onClick={() => {
                  if (confirm("Restaurar os dados de demonstracao? Seus cadastros locais serao substituidos.")) resetDemoData();
                }}
                className="px-3 py-2 rounded-md border border-border text-xs font-bold hover:bg-muted"
              >
                Restaurar demo
              </button>
              <button
                onClick={() => {
                  if (confirm("Zerar todos os dados operacionais deste navegador?")) clearOperationalData();
                }}
                className="px-3 py-2 rounded-md bg-danger text-danger-foreground text-xs font-bold hover:bg-danger/90"
              >
                Zerar base local
              </button>
            </div>
          </div>
        </DataCard>

        <DataCard title="Limites de Alerta">
          <div className="p-5 space-y-4 text-sm">
            <Setting label="Vencimento de contrato (dias)" value="90" />
            <Setting label="Saldo financeiro minimo (%)" value="15" />
            <Setting label="Saldo quantitativo minimo por item (%)" value="20" />
            <Setting label="Limite de aditivos acumulados (%)" value="25" />
            <Setting label="Desvio maximo execucao vs media (%)" value="30" />
          </div>
        </DataCard>

        <DataCard title="Indices de Reajuste">
          <div className="p-5 space-y-4 text-sm">
            <Setting label="IPCA acumulado 12m" value="4.65%" />
            <Setting label="INPC acumulado 12m" value="4.18%" />
            <Setting label="IGPM acumulado 12m" value="3.85%" />
          </div>
        </DataCard>

        <DataCard title="Proxima etapa de producao">
          <div className="p-5 text-sm text-muted-foreground space-y-3">
            <p>O app agora funciona localmente com dados persistidos no navegador.</p>
            <p>Para multiusuario, login e banco real, o proximo passo e conectar Supabase ou outra API e trocar a camada do store por chamadas de servidor.</p>
          </div>
        </DataCard>
      </div>
    </AppShell>
  );
}

function Setting({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border pb-3 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono font-bold">{value}</span>
    </div>
  );
}
