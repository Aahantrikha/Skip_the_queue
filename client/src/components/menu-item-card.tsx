import { Plus, Check } from "lucide-react";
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
  const { addItem, items } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const cartItem = items.find((i) => i.menuItem.id === item.id);
  const quantityInCart = cartItem?.quantity || 0;

  const handleAdd = () => {
    addItem(item);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 800);
  };

  return (
    <Card
      className="overflow-hidden flex flex-col"
      data-testid={`card-menu-item-${item.id}`}
    >
      <div className="aspect-[4/3] bg-muted relative overflow-hidden">
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
            <span className="text-4xl font-bold text-muted-foreground/30">
              {item.name.charAt(0)}
            </span>
          </div>
        )}
        {!item.available && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <span className="text-muted-foreground font-medium">
              Unavailable
            </span>
          </div>
        )}
        <div className="absolute top-2 left-2">
          <FoodTypeBadge type={item.type} />
        </div>
      </div>
      <div className="p-4 flex flex-col flex-1 gap-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-foreground leading-tight">
            {item.name}
          </h3>
          <span className="font-bold text-primary whitespace-nowrap">
            {formatINR(item.price)}
          </span>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
          {item.description}
        </p>
        <div className="mt-2 flex items-center justify-between gap-2">
          {quantityInCart > 0 && (
            <span className="text-sm text-muted-foreground">
              {quantityInCart} in cart
            </span>
          )}
          <Button
            size="sm"
            onClick={handleAdd}
            disabled={!item.available}
            className="ml-auto gap-1"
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
                Add
              </>
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}
