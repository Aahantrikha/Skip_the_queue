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
        "flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition-all min-w-[100px]",
        isVeg
          ? "bg-green-50 border-green-500 dark:bg-green-950/50"
          : "bg-red-50 border-red-500 dark:bg-red-950/50"
      )}
      data-testid="toggle-veg-nonveg"
    >
      <span className={cn(
        "text-xs font-bold uppercase tracking-wide",
        isVeg ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"
      )}>
        {isVeg ? "VEG" : "NON-VEG"}
      </span>
      <div className={cn(
        "relative w-10 h-5 rounded-full transition-colors",
        isVeg ? "bg-green-500" : "bg-red-500"
      )}>
        <div className={cn(
          "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-md transition-transform flex items-center justify-center",
          isVeg ? "translate-x-5" : "translate-x-0.5"
        )}>
          {isVeg ? (
            <span className="w-2 h-2 rounded-full bg-green-500" />
          ) : (
            <span className="w-0 h-0 border-l-[3px] border-r-[3px] border-b-[5px] border-l-transparent border-r-transparent border-b-red-500" />
          )}
        </div>
      </div>
    </button>
  );
}
