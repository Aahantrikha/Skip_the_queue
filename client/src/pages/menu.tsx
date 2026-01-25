import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { MenuItemCard } from "@/components/menu-item-card";
import { CategoryTabs } from "@/components/category-tabs";
import { CartSheet } from "@/components/cart-sheet";
import { TableSelector } from "@/components/table-selector";
import { ThemeToggle } from "@/components/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { MenuItem, Category, InsertOrder, OrderItem } from "@shared/schema";
import { UtensilsCrossed } from "lucide-react";

interface MenuPageProps {
  tableNumber?: number;
}

export default function MenuPage({ tableNumber: initialTable }: MenuPageProps) {
  const [tableNumber, setTableNumber] = useState<number | null>(
    initialTable || null
  );
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const { items, clearCart, getTotal } = useCart();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: menuItems, isLoading } = useQuery<MenuItem[]>({
    queryKey: ["/api/menu"],
  });

  const placeOrderMutation = useMutation({
    mutationFn: async (order: InsertOrder) => {
      const response = await apiRequest("POST", "/api/orders", order);
      return response.json();
    },
    onSuccess: () => {
      clearCart();
      toast({
        title: "Order Placed!",
        description: "Your order has been sent to the kitchen.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to place order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handlePlaceOrder = () => {
    if (!tableNumber || items.length === 0) return;

    const orderItems: OrderItem[] = items.map((item) => ({
      menuItemId: item.menuItem.id,
      name: item.menuItem.name,
      price: item.menuItem.price,
      quantity: item.quantity,
    }));

    placeOrderMutation.mutate({
      tableNumber,
      items: orderItems,
    });
  };

  if (!tableNumber) {
    return <TableSelector onSelectTable={setTableNumber} />;
  }

  const filteredItems = menuItems?.filter(
    (item) => activeCategory === "All" || item.category === activeCategory
  );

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
              <ThemeToggle />
              <CartSheet
                onPlaceOrder={handlePlaceOrder}
                isPlacingOrder={placeOrderMutation.isPending}
              />
            </div>
          </div>
          <div className="mt-4">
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
              {activeCategory === "All"
                ? "Menu items will appear here"
                : `No items in ${activeCategory}`}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
