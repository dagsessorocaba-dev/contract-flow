import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { DataCard, EmptyState } from "@/components/ui-bits";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/supressoes")({
  head: () => ({ meta: [{ title: "Supressões — GestãoADM" }] }),
  component: () => {
    const lst = useStore((s) => s.supressoes);
    return (
      <AppShell title="Supressões Contratuais" subtitle={`${lst.length} supressões registradas`}>
        <DataCard title="Histórico de Supressões">
          {lst.length === 0 ? (
            <EmptyState label="Nenhuma supressão cadastrada. As supressões reduzem o valor ou quantitativo do contrato dentro dos limites legais." />
          ) : null}
        </DataCard>
      </AppShell>
    );
  },
});
