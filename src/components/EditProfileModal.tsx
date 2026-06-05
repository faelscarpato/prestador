import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { X } from "lucide-react";

interface Props {
  profile: any;
  onClose: () => void;
}

export function EditProfileModal({ profile, onClose }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    full_name: profile.full_name ?? "",
    bio: profile.bio ?? "",
    city: profile.city ?? "",
    state: profile.state ?? "",
    phone_whatsapp: profile.phone_whatsapp ?? "",
    avatar_url: profile.avatar_url ?? "",
    cover_url: profile.cover_url ?? "",
  });
  const [loading, setLoading] = useState(false);

  const save = async () => {
    setLoading(true);
    const { error } = await supabase
      .from("profiles")
      .update({ ...form, updated_at: new Date().toISOString() })
      .eq("id", profile.id);
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Perfil atualizado!");
    qc.invalidateQueries({ queryKey: ["my-profile"] });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-lg rounded-2xl bg-background p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Editar perfil</h2>
          <button onClick={onClose}><X className="h-5 w-5" /></button>
        </div>

        <div className="grid gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Nome completo</label>
            <input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Bio</label>
            <textarea
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              rows={3}
              className="mt-1 w-full rounded-lg border border-input bg-background p-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Cidade</label>
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">UF</label>
              <input
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value.toUpperCase().slice(0, 2) })}
                className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm uppercase"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">WhatsApp</label>
            <input
              value={form.phone_whatsapp}
              onChange={(e) => setForm({ ...form, phone_whatsapp: e.target.value })}
              placeholder="(11) 99999-9999"
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">URL do Avatar</label>
            <input
              value={form.avatar_url}
              onChange={(e) => setForm({ ...form, avatar_url: e.target.value })}
              placeholder="https://..."
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">URL da Capa</label>
            <input
              value={form.cover_url}
              onChange={(e) => setForm({ ...form, cover_url: e.target.value })}
              placeholder="https://..."
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-sm">
            Cancelar
          </button>
          <button
            onClick={save}
            disabled={loading}
            className="rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </div>
    </div>
  );
}