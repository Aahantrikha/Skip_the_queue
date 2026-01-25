import { Sparkles, Clock } from "lucide-react";

export function PromoBanner() {
  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-primary to-secondary p-4 text-white">
      <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white/10" />
      <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-white/10" />
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-1">
          <Clock className="h-4 w-4" />
          <span className="text-xs font-semibold uppercase tracking-wider opacity-90">
            Skip the Wait
          </span>
        </div>
        <h3 className="text-lg font-bold">Order from your table!</h3>
        <p className="text-sm opacity-80">No waiting in line. Your food comes to you.</p>
      </div>
    </div>
  );
}
