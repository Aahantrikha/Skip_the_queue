import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { MenuItemCard } from "@/components/menu-item-card";
import { CategoryTabs } from "@/components/category-tabs";
import { FoodTypeFilter } from "@/components/food-type-filter";
import { CartSheet } from "@/components/cart-sheet";
import { TableSelector } from "@/components/table-selector";
import { ThemeToggle } from "@/components/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import type { MenuItem, Category, FoodFilter } from "@shared/schema";
import { UtensilsCrossed, User, LogOut } from "lucide-react";

interface MenuPageProps {
  tableNumber?: number;
}

export default function MenuPage({ tableNumber: initialTable }: MenuPageProps) {
  const [tableNumber, setTableNumber] = useState<number | null>(
    initialTable || null
  );
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [foodFilter, setFoodFilter] = useState<FoodFilter>("all");
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();

  const { data: menuItems, isLoading } = useQuery<MenuItem[]>({
    queryKey: ["/api/menu"],
  });

  const handleCheckout = () => {
    if (tableNumber) {
      setLocation(`/checkout/${tableNumber}`);
    }
  };

  if (!tableNumber) {
    return <TableSelector onSelectTable={setTableNumber} />;
  }

  const filteredItems = menuItems?.filter((item) => {
    const categoryMatch = activeCategory === "All" || item.category === activeCategory;
    const typeMatch = foodFilter === "all" || item.type === foodFilter;
    return categoryMatch && typeMatch;
  });

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <UtensilsCrossed className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-bold text-lg leading-tight">Skip the Queue</h1>
                <p className="text-xs text-muted-foreground">
                  Table {tableNumber}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {user ? (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={logout}
                  title={`Logged in as ${user.name}`}
                  data-testid="button-logout"
                >
                  <LogOut className="h-5 w-5" />
                </Button>
              ) : (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setLocation("/login")}
                  data-testid="button-login"
                >
                  <User className="h-5 w-5" />
                </Button>
              )}
              <ThemeToggle />
              <CartSheet onCheckout={handleCheckout} />
            </div>
          </div>
          <div className="mt-4 space-y-3">
            <FoodTypeFilter
              activeFilter={foodFilter}
              onFilterChange={setFoodFilter}
            />
            <CategoryTabs
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
            />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-[4/3] w-full rounded-lg" />
                <div className="space-y-2 p-4">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredItems && filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredItems.map((item) => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
              <UtensilsCrossed className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-1">No items found</h3>
            <p className="text-muted-foreground text-sm">
              Try changing your filters
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
