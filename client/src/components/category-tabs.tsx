import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { categories, type Category } from "@shared/schema";
import { UtensilsCrossed, Salad, ChefHat, Cookie, Coffee, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface CategoryTabsProps {
  activeCategory: Category;
  onCategoryChange: (category: Category) => void;
}

const categoryIcons: Record<Category, LucideIcon> = {
  "All": Sparkles,
  "Appetizers": Salad,
  "Main Course": ChefHat,
  "Desserts": Cookie,
  "Beverages": Coffee,
};

export function CategoryTabs({
  activeCategory,
  onCategoryChange,
}: CategoryTabsProps) {
  return (
    <ScrollArea className="w-full">
      <div className="flex gap-2 pb-2">
        {categories.map((category) => {
          const Icon = categoryIcons[category];
          const isActive = activeCategory === category;
          return (
            <Button
              key={category}
              variant={isActive ? "default" : "outline"}
              size="sm"
              onClick={() => onCategoryChange(category)}
              className="gap-1.5 whitespace-nowrap"
              data-testid={`button-category-${category.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <Icon className="h-4 w-4" />
              {category}
            </Button>
          );
        })}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
