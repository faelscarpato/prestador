import { useEffect, useState } from "react";

const KEY = "pn_splash_seen_v1";

export function SplashScreen() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem(KEY)) return;
    setVisible(true);
    sessionStorage.setItem(KEY, "1");
    const t1 = setTimeout(() => setLeaving(true), 1600);
    const t2 = setTimeout(() => setVisible(false), 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-brand-dark transition-opacity duration-500 ${leaving ? "opacity-0 pointer-events-none" : "opacity-100"}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,107,43,0.25),_transparent_60%)]" />
      <div className="relative flex flex-col items-center">
        <div className="relative">
          <span className="absolute inset-0 -m-4 animate-ping rounded-3xl bg-brand/30" />
          <span className="relative inline-flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-brand to-brand-dark text-3xl font-extrabold text-white shadow-2xl shadow-brand/40 animate-[scale-in_0.45s_ease-out]">
            PN
          </span>
        </div>
        <div className="mt-6 text-2xl font-extrabold tracking-tight text-white animate-[fade-in_0.6s_ease-out_0.2s_both]">
          Prestador<span className="text-brand">Now</span>
        </div>
        <div className="mt-2 text-xs uppercase tracking-[0.3em] text-white/60 animate-[fade-in_0.6s_ease-out_0.4s_both]">
          conectando você
        </div>
      </div>
    </div>
  );
}
