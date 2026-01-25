import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { MenuItemCard } from "@/components/menu-item-card";
import { CategoryTabs } from "@/components/category-tabs";
import { SearchBar } from "@/components/search-bar";
import { VegNonVegToggle } from "@/components/veg-toggle";
import { PromoBanner } from "@/components/promo-banner";
import { CartSheet } from "@/components/cart-sheet";
import { TableSelector } from "@/components/table-selector";
import { ThemeToggle } from "@/components/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import type { MenuItem, Category, FoodFilter } from "@shared/schema";
import { UtensilsCrossed, User, LogOut, Search, MapPin } from "lucide-react";

interface MenuPageProps {
  tableNumber?: number;
}

export default function MenuPage({ tableNumber: initialTable }: MenuPageProps) {
  const [tableNumber, setTableNumber] = useState<number | null>(
    initialTable || null
  );
  const [activeCategory, setActiveCategory] = useState<Category>("Popular");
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

  const filteredItems = useMemo(() => {
    if (!menuItems) return [];
    
    return menuItems.filter((item) => {
      const categoryMatch = activeCategory === "Popular" || item.category === activeCategory;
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
    <div className="min-h-screen pb-24 bg-background">
      <header className="sticky top-0 z-40 bg-gradient-to-br from-primary via-orange-500 to-secondary shadow-lg">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg">
                <UtensilsCrossed className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-lg leading-tight text-white tracking-tight">
                  Skip the Queue
                </h1>
                <div className="flex items-center gap-1 text-white/80">
                  <MapPin className="h-3 w-3" />
                  <span className="text-xs font-medium">
                    Table {tableNumber}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {user ? (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={logout}
                  title={`Logged in as ${user.name}`}
                  className="text-white rounded-xl"
                  data-testid="button-logout"
                >
                  <LogOut className="h-5 w-5" />
                </Button>
              ) : (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setLocation("/login")}
                  className="text-white rounded-xl"
                  data-testid="button-login"
                >
                  <User className="h-5 w-5" />
                </Button>
              )}
              <ThemeToggle />
              <CartSheet onCheckout={handleCheckout} />
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <SearchBar 
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search for dishes..."
            />
            <VegNonVegToggle value={foodFilter} onChange={setFoodFilter} />
          </div>
        </div>
        
        <div className="px-4 pb-4">
          <PromoBanner />
        </div>
      </header>

      <div className="sticky top-[232px] z-30 bg-background/95 backdrop-blur-md border-b shadow-sm">
        <div className="px-4 py-3">
          <CategoryTabs
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
        </div>
      </div>

      <main className="px-4 py-4">
        {searchQuery && (
          <p className="text-sm text-muted-foreground mb-4">
            Showing results for "<span className="font-medium text-foreground">{searchQuery}</span>"
          </p>
        )}
        
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div 
                key={i} 
                className="bg-card rounded-xl overflow-hidden opacity-0 animate-fade-in"
                style={{ animationDelay: `${i * 0.05}s`, animationFillMode: 'forwards' }}
              >
                <div className="relative aspect-[16/10] w-full bg-muted overflow-hidden">
                  <div className="absolute inset-0 animate-shimmer" />
                </div>
                <div className="p-3 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredItems && filteredItems.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredItems.map((item, index) => (
              <div 
                key={item.id} 
                className="opacity-0 animate-fade-in-up"
                style={{ animationDelay: `${Math.min(index * 0.05, 0.4)}s`, animationFillMode: 'forwards' }}
              >
                <MenuItemCard item={item} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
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
