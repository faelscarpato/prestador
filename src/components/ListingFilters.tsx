import { useEffect, useState } from "react";
import { Search, MapPin } from "lucide-react";

export interface Filters { q: string; cat: string; city: string; state: string; }

export function ListingFilters({
  initial,
  categories,
  onChange,
}: {
  initial: Filters;
  categories: { id: string; name: string; slug: string }[];
  onChange: (f: Filters) => void;
}) {
  const [f, setF] = useState<Filters>(initial);
  useEffect(() => {
    const t = setTimeout(() => onChange(f), 250);
    return () => clearTimeout(t);
  }, [f]);
  return (
    <div className="grid gap-2 rounded-2xl bg-card p-3 shadow-sm md:grid-cols-[1.4fr_1fr_1fr_140px] md:p-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} placeholder="Buscar por nome ou especialidade…" className="h-11 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-ring" />
      </div>
      <select value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })} className="h-11 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-ring">
        <option value="">Todas categorias</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} placeholder="Cidade" className="h-11 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-ring" />
      </div>
      <input value={f.state} onChange={(e) => setF({ ...f, state: e.target.value.toUpperCase().slice(0, 2) })} placeholder="UF" className="h-11 rounded-lg border border-input bg-background px-3 text-sm uppercase outline-none focus:border-brand focus:ring-2 focus:ring-ring" />
    </div>
  );
}
