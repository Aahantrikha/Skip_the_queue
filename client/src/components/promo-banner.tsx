import { Zap, Timer, Percent, Gift, Star } from "lucide-react";
import { useState, useEffect } from "react";
import foodBannerImg from "@assets/food-banner.jpg";

const promos = [
  {
    icon: Percent,
    title: "10% OFF First Order",
    subtitle: "Use code: SKIPQUEUE10",
    badge: "Limited Time",
  },
  {
    icon: Zap,
    title: "Quick Service",
    subtitle: "Food delivered to your table in minutes",
    badge: "Fast",
  },
  {
    icon: Timer,
    title: "Skip the Wait",
    subtitle: "Order ahead, no queues",
    badge: "Popular",
  },
  {
    icon: Gift,
    title: "Free Dessert",
    subtitle: "On orders above 500",
    badge: "Special",
  },
];

export function PromoBanner() {
  const [currentPromo, setCurrentPromo] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentPromo((prev) => (prev + 1) % promos.length);
        setIsTransitioning(false);
      }, 200);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const promo = promos[currentPromo];
  const Icon = promo.icon;

  return (
    <div className="relative overflow-hidden rounded-2xl shadow-lg h-28 animate-fade-in">
      <img 
        src={foodBannerImg} 
        alt="Delicious food" 
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40" />
      
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-primary/20 blur-2xl animate-pulse-subtle" />
        <div className="absolute -left-10 -bottom-10 w-32 h-32 rounded-full bg-secondary/20 blur-2xl animate-pulse-subtle" style={{ animationDelay: '1s' }} />
      </div>
      
      <div className={`relative z-10 h-full flex items-center p-4 transition-all duration-200 ${isTransitioning ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'}`}>
        <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm border border-white/20 mr-4 animate-bounce-subtle">
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="flex-1 text-white">
          <div className="flex items-center gap-2 mb-0.5">
            <h3 className="text-lg font-bold leading-tight">{promo.title}</h3>
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-primary/90 rounded-full uppercase tracking-wider">
              {promo.badge}
            </span>
          </div>
          <p className="text-sm opacity-90">{promo.subtitle}</p>
        </div>
        <div className="hidden sm:flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
          ))}
        </div>
      </div>
      
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
        {promos.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentPromo(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === currentPromo ? "w-6 bg-white" : "w-1.5 bg-white/40"
            }`}
            data-testid={`button-promo-${i}`}
          />
        ))}
      </div>
    </div>
  );
}
