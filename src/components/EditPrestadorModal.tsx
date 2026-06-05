import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { X } from "lucide-react";

interface Props {
  prestador: any;
  onClose: () => void;
}

export function EditPrestadorModal({ prestador, onClose }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    specialty: prestador.specialty ?? "",
    portfolio_url: prestador.portfolio_url ?? "",
  });

  const save = async () => {
    const { error } = await supabase
      .from("prestadores")
      .update({ ...form, updated_at: new Date().toISOString() })
      .eq("id", prestador.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Dados atualizados!");
    qc.invalidateQueries({ queryKey: ["my-prestador"] });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md rounded-2xl bg-background p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Editar dados profissionais</h2>
          <button onClick={onClose}><X className="h-5 w-5" /></button>
        </div>

        <div className="grid gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Especialidade</label>
            <input
              value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              placeholder="Ex: Eletricista, Designer, Dev..."
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">URL do Portfólio</label>
            <input
              value={form.portfolio_url}
              onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })}
              placeholder="https://..."
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-sm">Cancelar</button>
          <button onClick={save} className="rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white">Salvar</button>
        </div>
      </div>
    </div>
  );
}