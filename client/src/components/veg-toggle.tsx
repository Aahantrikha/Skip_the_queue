import { cn } from "@/lib/utils";
import type { FoodFilter } from "@shared/schema";

interface VegToggleProps {
  value: FoodFilter;
  onChange: (value: FoodFilter) => void;
}

export function VegToggle({ value, onChange }: VegToggleProps) {
  const isVegOnly = value === "veg";

  const handleToggle = () => {
    onChange(isVegOnly ? "all" : "veg");
  };

  return (
    <button
      onClick={handleToggle}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all",
        isVegOnly
          ? "bg-green-50 border-green-500 dark:bg-green-950/50"
          : "bg-card border-muted hover:border-green-300"
      )}
      data-testid="toggle-veg"
    >
      <span className={cn(
        "text-xs font-semibold uppercase tracking-wide",
        isVegOnly ? "text-green-700 dark:text-green-400" : "text-muted-foreground"
      )}>
        VEG
      </span>
      <div className={cn(
        "relative w-10 h-5 rounded-full transition-colors",
        isVegOnly ? "bg-green-500" : "bg-muted"
      )}>
        <div className={cn(
          "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-md transition-transform flex items-center justify-center",
          isVegOnly ? "translate-x-5" : "translate-x-0.5"
        )}>
          <span className={cn(
            "w-2 h-2 rounded-full",
            isVegOnly ? "bg-green-500" : "bg-muted-foreground"
          )} />
        </div>
      </div>
    </button>
  );
}

export function NonVegToggle({ value, onChange }: VegToggleProps) {
  const isNonVegOnly = value === "nonveg";

  const handleToggle = () => {
    onChange(isNonVegOnly ? "all" : "nonveg");
  };

  return (
    <button
      onClick={handleToggle}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all",
        isNonVegOnly
          ? "bg-red-50 border-red-500 dark:bg-red-950/50"
          : "bg-card border-muted hover:border-red-300"
      )}
      data-testid="toggle-nonveg"
    >
      <span className={cn(
        "text-xs font-semibold uppercase tracking-wide",
        isNonVegOnly ? "text-red-700 dark:text-red-400" : "text-muted-foreground"
      )}>
        NON-VEG
      </span>
      <div className={cn(
        "relative w-10 h-5 rounded-full transition-colors",
        isNonVegOnly ? "bg-red-500" : "bg-muted"
      )}>
        <div className={cn(
          "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-md transition-transform flex items-center justify-center",
          isNonVegOnly ? "translate-x-5" : "translate-x-0.5"
        )}>
          <span className={cn(
            "w-0 h-0 border-l-[4px] border-r-[4px] border-b-[6px] border-l-transparent border-r-transparent",
            isNonVegOnly ? "border-b-red-500" : "border-b-muted-foreground"
          )} />
        </div>
      </div>
    </button>
  );
}
