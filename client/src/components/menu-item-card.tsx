import { Plus, Minus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { MenuItem } from "@shared/schema";
import { useCart } from "@/lib/cart-context";
import { formatINR } from "@/lib/utils";
import { FoodTypeBadge } from "@/components/food-type-filter";
import { useState } from "react";

interface MenuItemCardProps {
  item: MenuItem;
}

export function MenuItemCard({ item }: MenuItemCardProps) {
  const { addItem, removeItem, items } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const cartItem = items.find((i) => i.menuItem.id === item.id);
  const quantityInCart = cartItem?.quantity || 0;

  const handleAdd = () => {
    addItem(item);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 600);
  };

  const handleRemove = () => {
    removeItem(item.id);
  };

  return (
    <Card
      className="group overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow duration-200"
      data-testid={`card-menu-item-${item.id}`}
    >
      <div className="relative aspect-[16/10] bg-muted overflow-hidden">
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 via-accent/10 to-secondary/10">
            <span className="text-5xl font-bold text-muted-foreground/20">
              {item.name.charAt(0)}
            </span>
          </div>
        )}
        
        {!item.available && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center">
            <span className="text-muted-foreground font-medium text-sm px-3 py-1 rounded-full bg-muted">
              Currently Unavailable
            </span>
          </div>
        )}
        
        <div className="absolute top-2 left-2">
          <FoodTypeBadge type={item.type} />
        </div>

        {item.available && (
          <div className="absolute bottom-2 right-2">
            {quantityInCart > 0 ? (
              <div className="flex items-center bg-white dark:bg-card rounded-lg shadow-lg border border-border/50">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleRemove}
                  data-testid={`button-remove-item-${item.id}`}
                >
                  <Minus className="h-4 w-4 text-primary" />
                </Button>
                <span className="min-w-6 text-center font-semibold text-primary text-sm">
                  {quantityInCart}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleAdd}
                  data-testid={`button-add-more-item-${item.id}`}
                >
                  <Plus className="h-4 w-4 text-primary" />
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={handleAdd}
                className="shadow-lg gap-1 font-semibold bg-white dark:bg-card"
                data-testid={`button-add-item-${item.id}`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    ADD
                  </>
                )}
              </Button>
            )}
          </div>
        )}
      </div>
      
      <div className="p-3 flex flex-col flex-1 gap-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-foreground leading-snug line-clamp-1">
            {item.name}
          </h3>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2 flex-1">
          {item.description}
        </p>
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="font-bold text-foreground">
            {formatINR(item.price)}
          </span>
          {quantityInCart > 0 && (
            <span className="text-xs text-primary font-medium">
              {quantityInCart} added
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
