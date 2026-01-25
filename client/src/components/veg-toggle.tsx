import { cn } from "@/lib/utils";
import type { FoodFilter } from "@shared/schema";

interface VegToggleProps {
  value: FoodFilter;
  onChange: (value: FoodFilter) => void;
}

export function VegNonVegToggle({ value, onChange }: VegToggleProps) {
  const isVeg = value === "veg";

  const handleToggle = () => {
    onChange(isVeg ? "nonveg" : "veg");
  };

  return (
    <button
      onClick={handleToggle}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-full transition-all shadow-sm",
        isVeg
          ? "bg-green-500"
          : "bg-white dark:bg-card"
      )}
      data-testid="toggle-veg-nonveg"
    >
      <div className={cn(
        "relative w-10 h-5 rounded-full transition-colors",
        isVeg ? "bg-white/30" : "bg-muted"
      )}>
        <div className={cn(
          "absolute top-0.5 w-4 h-4 rounded-full shadow-md transition-all duration-200 flex items-center justify-center",
          isVeg 
            ? "translate-x-5 bg-white" 
            : "translate-x-0.5 bg-red-500"
        )}>
          {isVeg ? (
            <span className="w-2 h-2 rounded-full bg-green-500" />
          ) : (
            <span className="w-0 h-0 border-l-[3px] border-r-[3px] border-b-[5px] border-l-transparent border-r-transparent border-b-white" />
          )}
        </div>
      </div>
      <span className={cn(
        "text-xs font-bold uppercase tracking-wide",
        isVeg ? "text-white" : "text-muted-foreground"
      )}>
        {isVeg ? "VEG" : "ALL"}
      </span>
    </button>
  );
}
