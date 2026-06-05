import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { X } from "lucide-react";

interface Props {
  empresa: any;
  onClose: () => void;
}

export function EditEmpresaModal({ empresa, onClose }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    razao_social: empresa.razao_social ?? "",
    cnpj: empresa.cnpj ?? "",
    description: empresa.description ?? "",
    sector: empresa.sector ?? "",
    website: empresa.website ?? "",
    logo_url: empresa.logo_url ?? "",
  });

  const save = async () => {
    const { error } = await supabase
      .from("empresas")
      .update({ ...form, updated_at: new Date().toISOString() })
      .eq("id", empresa.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Empresa atualizada!");
    qc.invalidateQueries({ queryKey: ["my-empresa"] });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-lg rounded-2xl bg-background p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Editar empresa</h2>
          <button onClick={onClose}><X className="h-5 w-5" /></button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-muted-foreground">Razão Social</label>
            <input value={form.razao_social} onChange={(e) => setForm({ ...form, razao_social: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">CNPJ</label>
            <input value={form.cnpj} onChange={(e) => setForm({ ...form, cnpj: e.target.value })}
              placeholder="00.000.000/0001-00"
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Setor</label>
            <input value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })}
              placeholder="Tecnologia, Saúde..."
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-muted-foreground">Descrição</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3} className="mt-1 w-full rounded-lg border border-input bg-background p-3 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Website</label>
            <input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://..."
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">URL do Logo</label>
            <input value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
              placeholder="https://..."
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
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