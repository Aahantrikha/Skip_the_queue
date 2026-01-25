import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { MenuItemCard } from "@/components/menu-item-card";
import { CategoryTabs } from "@/components/category-tabs";
import { SearchBar } from "@/components/search-bar";
import { VegToggle, NonVegToggle } from "@/components/veg-toggle";
import { PromoBanner } from "@/components/promo-banner";
import { CartSheet } from "@/components/cart-sheet";
import { TableSelector } from "@/components/table-selector";
import { ThemeToggle } from "@/components/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import type { MenuItem, Category, FoodFilter } from "@shared/schema";
import { UtensilsCrossed, User, LogOut, Search } from "lucide-react";

interface MenuPageProps {
  tableNumber?: number;
}

export default function MenuPage({ tableNumber: initialTable }: MenuPageProps) {
  const [tableNumber, setTableNumber] = useState<number | null>(
    initialTable || null
  );
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [foodFilter, setFoodFilter] = useState<FoodFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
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

  const handleVegChange = (filter: FoodFilter) => {
    if (filter === "veg") {
      setFoodFilter(foodFilter === "veg" ? "all" : "veg");
    } else {
      setFoodFilter(filter);
    }
  };

  const handleNonVegChange = (filter: FoodFilter) => {
    if (filter === "nonveg") {
      setFoodFilter(foodFilter === "nonveg" ? "all" : "nonveg");
    } else {
      setFoodFilter(filter);
    }
  };

  const filteredItems = useMemo(() => {
    if (!menuItems) return [];
    
    return menuItems.filter((item) => {
      const categoryMatch = activeCategory === "All" || item.category === activeCategory;
      const typeMatch = foodFilter === "all" || item.type === foodFilter;
      const searchMatch = !searchQuery || 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return categoryMatch && typeMatch && searchMatch;
    });
  }, [menuItems, activeCategory, foodFilter, searchQuery]);

  if (!tableNumber) {
    return <TableSelector onSelectTable={setTableNumber} />;
  }

  return (
    <div className="min-h-screen pb-20 bg-background">
      <header className="sticky top-0 z-40 bg-primary">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <UtensilsCrossed className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-lg leading-tight text-white">Skip the Queue</h1>
                <p className="text-xs text-white/70">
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
                  className="text-white hover:bg-white/20"
                  data-testid="button-logout"
                >
                  <LogOut className="h-5 w-5" />
                </Button>
              ) : (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setLocation("/login")}
                  className="text-white hover:bg-white/20"
                  data-testid="button-login"
                >
                  <User className="h-5 w-5" />
                </Button>
              )}
              <ThemeToggle />
              <CartSheet onCheckout={handleCheckout} />
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <SearchBar 
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search for dishes..."
            />
            <VegToggle value={foodFilter} onChange={handleVegChange} />
          </div>
        </div>
        
        <div className="container mx-auto px-4 pb-4">
          <PromoBanner />
        </div>
      </header>

      <div className="sticky top-[220px] z-30 bg-background border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-3">
            <CategoryTabs
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
            />
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-6">
        {searchQuery && (
          <p className="text-sm text-muted-foreground mb-4">
            Showing results for "<span className="font-medium">{searchQuery}</span>"
          </p>
        )}
        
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
              {searchQuery ? (
                <Search className="h-10 w-10 text-muted-foreground" />
              ) : (
                <UtensilsCrossed className="h-10 w-10 text-muted-foreground" />
              )}
            </div>
            <h3 className="font-semibold text-lg mb-1">
              {searchQuery ? "No results found" : "No items found"}
            </h3>
            <p className="text-muted-foreground text-sm">
              {searchQuery ? "Try a different search term" : "Try changing your filters"}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
