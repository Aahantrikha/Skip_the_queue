import { Zap, Sparkles, Timer, Percent } from "lucide-react";
import { useState, useEffect } from "react";

const promos = [
  {
    icon: Zap,
    title: "Quick Service",
    subtitle: "Food delivered to your table in minutes",
    gradient: "from-orange-500 to-red-500",
  },
  {
    icon: Percent,
    title: "10% OFF First Order",
    subtitle: "Use code: SKIPQUEUE10",
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    icon: Timer,
    title: "Skip the Wait",
    subtitle: "Order ahead, no queues",
    gradient: "from-violet-500 to-purple-500",
  },
];

export function PromoBanner() {
  const [currentPromo, setCurrentPromo] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentPromo((prev) => (prev + 1) % promos.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const promo = promos[currentPromo];
  const Icon = promo.icon;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-orange-500 to-secondary p-4 text-white shadow-lg">
      <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white/10 blur-xl" />
      <div className="absolute -left-8 -bottom-8 w-36 h-36 rounded-full bg-white/10 blur-xl" />
      <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-10">
        <Icon className="h-20 w-20" />
      </div>
      
      <div className="relative z-10 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h3 className="text-base font-bold leading-tight">{promo.title}</h3>
          <p className="text-xs opacity-90 mt-0.5">{promo.subtitle}</p>
        </div>
      </div>
      
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
        {promos.map((_, i) => (
          <div
            key={i}
            className={`h-1 rounded-full transition-all duration-300 ${
              i === currentPromo ? "w-4 bg-white" : "w-1 bg-white/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
