import type { ReactNode } from "react";
import { X } from "lucide-react";

export function Modal({
  title,
  description,
  open,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/30 flex items-start justify-center overflow-y-auto p-4 sm:p-8">
      <div className="w-full max-w-3xl bg-card border border-border rounded-md shadow-xl">
        <div className="px-5 py-4 border-b border-border flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-bold">{title}</h2>
            {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="size-8 grid place-items-center rounded-md border border-border hover:bg-muted"
            aria-label="Fechar"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block text-xs font-semibold text-foreground ${className}`}>
      <span className="block mb-1.5">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/30";

export const selectClass = inputClass;

export const textareaClass =
  "w-full min-h-20 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/30";

export function FormActions({ onCancel, submitLabel = "Salvar" }: { onCancel: () => void; submitLabel?: string }) {
  return (
    <div className="flex justify-end gap-2 pt-4 border-t border-border">
      <button type="button" onClick={onCancel} className="px-3 py-2 rounded-md border border-border text-xs font-bold hover:bg-muted">
        Cancelar
      </button>
      <button type="submit" className="px-3 py-2 rounded-md bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90">
        {submitLabel}
      </button>
    </div>
  );
}

export function EmptyNotice({ children }: { children: ReactNode }) {
  return <div className="p-8 text-center text-sm text-muted-foreground">{children}</div>;
}
