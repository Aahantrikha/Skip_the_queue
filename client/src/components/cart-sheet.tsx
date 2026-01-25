import { ShoppingBag, Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCart } from "@/lib/cart-context";
import { formatINR } from "@/lib/utils";
import { FoodTypeBadge } from "@/components/food-type-filter";

interface CartSheetProps {
  onCheckout: () => void;
}

export function CartSheet({ onCheckout }: CartSheetProps) {
  const { items, updateQuantity, removeItem, getTotal, getItemCount } =
    useCart();
  const itemCount = getItemCount();
  const total = getTotal();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          className="relative text-white rounded-xl"
          data-testid="button-open-cart"
        >
          <ShoppingBag className="h-5 w-5" />
          {itemCount > 0 && (
            <Badge
              className="absolute -top-1.5 -right-1.5 h-5 min-w-5 flex items-center justify-center p-0 text-xs bg-white text-primary font-bold shadow-lg"
            >
              {itemCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col p-0 w-full sm:max-w-md">
        <SheetHeader className="px-4 pt-4 pb-3 border-b bg-card">
          <SheetTitle className="flex items-center gap-2 text-lg">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <ShoppingBag className="h-4 w-4 text-primary" />
            </div>
            Your Cart
            {itemCount > 0 && (
              <Badge variant="secondary" className="ml-auto font-normal">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center mb-4">
              <ShoppingBag className="h-12 w-12 text-muted-foreground/50" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Your cart is empty</h3>
            <p className="text-muted-foreground text-sm max-w-[200px]">
              Explore our menu and add delicious items to your cart
            </p>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-3">
                {items.map((item) => (
                  <div
                    key={item.menuItem.id}
                    className="flex gap-3 p-3 rounded-xl bg-muted/50 border border-border/50"
                    data-testid={`cart-item-${item.menuItem.id}`}
                  >
                    <div className="w-16 h-16 rounded-lg bg-card overflow-hidden flex-shrink-0 relative shadow-sm">
                      {item.menuItem.image ? (
                        <img
                          src={item.menuItem.image}
                          alt={item.menuItem.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10">
                          <span className="text-lg font-bold text-muted-foreground/30">
                            {item.menuItem.name.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div className="absolute top-0.5 left-0.5">
                        <FoodTypeBadge type={item.menuItem.type} size="sm" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-medium text-sm line-clamp-2">
                          {item.menuItem.name}
                        </h4>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => removeItem(item.menuItem.id)}
                          data-testid={`button-remove-${item.menuItem.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <span className="font-bold text-foreground">
                          {formatINR(item.menuItem.price * item.quantity)}
                        </span>
                        <div className="flex items-center bg-card rounded-lg border">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              updateQuantity(
                                item.menuItem.id,
                                item.quantity - 1
                              )
                            }
                            data-testid={`button-decrease-${item.menuItem.id}`}
                          >
                            <Minus className="h-3 w-3 text-primary" />
                          </Button>
                          <span className="text-sm font-semibold min-w-6 text-center text-primary">
                            {item.quantity}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              updateQuantity(
                                item.menuItem.id,
                                item.quantity + 1
                              )
                            }
                            data-testid={`button-increase-${item.menuItem.id}`}
                          >
                            <Plus className="h-3 w-3 text-primary" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="p-4 border-t bg-card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-muted-foreground">To Pay</p>
                  <p className="text-2xl font-bold text-foreground">
                    {formatINR(total)}
                  </p>
                </div>
                <Button
                  size="lg"
                  onClick={onCheckout}
                  className="gap-2 px-6 rounded-xl shadow-lg"
                  data-testid="button-checkout"
                >
                  Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
