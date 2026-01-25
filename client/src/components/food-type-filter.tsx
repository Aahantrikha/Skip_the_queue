import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { FoodFilter } from "@shared/schema";
import { Leaf, Drumstick } from "lucide-react";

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

// Veg/Non-Veg badge component
export function FoodTypeBadge({ type }: { type: string }) {
  if (type === "veg") {
    return (
      <div className="flex items-center gap-1" data-testid="badge-veg">
        <span className="w-4 h-4 rounded-sm border-2 border-green-600 flex items-center justify-center">
          <span className="w-2 h-2 rounded-full bg-green-600" />
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1" data-testid="badge-nonveg">
      <span className="w-4 h-4 rounded-sm border-2 border-red-600 flex items-center justify-center">
        <span className="w-0 h-0 border-l-[5px] border-r-[5px] border-b-[8px] border-l-transparent border-r-transparent border-b-red-600" />
      </span>
    </div>
  );
}
