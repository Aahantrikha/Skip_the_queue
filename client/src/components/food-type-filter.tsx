import { Button } from "@/components/ui/button";
import type { FoodFilter } from "@shared/schema";
import { cn } from "@/lib/utils";

interface FoodTypeFilterProps {
  activeFilter: FoodFilter;
  onFilterChange: (filter: FoodFilter) => void;
}

export function FoodTypeFilter({
  activeFilter,
  onFilterChange,
}: FoodTypeFilterProps) {
  return (
    <div className="flex gap-2">
      <Button
        variant={activeFilter === "all" ? "default" : "outline"}
        size="sm"
        onClick={() => onFilterChange("all")}
        className="gap-1.5"
        data-testid="filter-all-food"
      >
        All
      </Button>
      <Button
        variant={activeFilter === "veg" ? "default" : "outline"}
        size="sm"
        onClick={() => onFilterChange("veg")}
        className="gap-1.5"
        data-testid="filter-veg"
      >
        <span className="w-3 h-3 rounded-sm border-2 border-green-600 flex items-center justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-green-600" />
        </span>
        Veg
      </Button>
      <Button
        variant={activeFilter === "nonveg" ? "default" : "outline"}
        size="sm"
        onClick={() => onFilterChange("nonveg")}
        className="gap-1.5"
        data-testid="filter-nonveg"
      >
        <span className="w-3 h-3 rounded-sm border-2 border-red-600 flex items-center justify-center">
          <span className="w-0 h-0 border-l-[4px] border-r-[4px] border-b-[6px] border-l-transparent border-r-transparent border-b-red-600" />
        </span>
        Non-Veg
      </Button>
    </div>
  );
}

interface FoodTypeBadgeProps {
  type: string;
  size?: "sm" | "md";
}

export function FoodTypeBadge({ type, size = "md" }: FoodTypeBadgeProps) {
  const sizeClasses = size === "sm" 
    ? { box: "w-3.5 h-3.5", dot: "w-1.5 h-1.5", triangle: "border-l-[4px] border-r-[4px] border-b-[6px]" }
    : { box: "w-4 h-4", dot: "w-2 h-2", triangle: "border-l-[5px] border-r-[5px] border-b-[8px]" };
  
  if (type === "veg") {
    return (
      <div 
        className="flex items-center gap-1 bg-white dark:bg-card rounded p-0.5 shadow-sm" 
        data-testid="badge-veg"
      >
        <span className={cn(
          "rounded-sm border-2 border-green-600 flex items-center justify-center",
          sizeClasses.box
        )}>
          <span className={cn("rounded-full bg-green-600", sizeClasses.dot)} />
        </span>
      </div>
    );
  }
  return (
    <div 
      className="flex items-center gap-1 bg-white dark:bg-card rounded p-0.5 shadow-sm" 
      data-testid="badge-nonveg"
    >
      <span className={cn(
        "rounded-sm border-2 border-red-600 flex items-center justify-center",
        sizeClasses.box
      )}>
        <span className={cn(
          "w-0 h-0 border-l-transparent border-r-transparent border-b-red-600",
          sizeClasses.triangle
        )} />
      </span>
    </div>
  );
}
