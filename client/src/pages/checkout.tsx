import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { OrderItem } from "@shared/schema";
import { ArrowLeft, ShoppingCart, Minus, Plus, Trash2 } from "lucide-react";

interface CheckoutPageProps {
  tableNumber: number;
}

export default function CheckoutPage({ tableNumber }: CheckoutPageProps) {
  const [, setLocation] = useLocation();
  const { items, updateQuantity, removeItem, getTotal, clearCart, getItemCount } = useCart();
  const { toast } = useToast();
  const total = getTotal();
  const itemCount = getItemCount();

  const placeOrderMutation = useMutation({
    mutationFn: async () => {
      const orderItems: OrderItem[] = items.map((item) => ({
        menuItemId: item.menuItem.id,
        name: item.menuItem.name,
        price: item.menuItem.price,
        quantity: item.quantity,
      }));

      const response = await apiRequest("POST", "/api/orders", {
        tableNumber,
        items: orderItems,
      });
      return response.json();
    },
    onSuccess: (order) => {
      clearCart();
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      setLocation(`/order-success/${order.id}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to place order. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
              <ShoppingCart className="h-10 w-10 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-bold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">
              Add some items from the menu to get started
            </p>
            <Button onClick={() => setLocation(`/menu/${tableNumber}`)} data-testid="button-back-to-menu">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Menu
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-6">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-3">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setLocation(`/menu/${tableNumber}`)}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="font-bold text-lg">Checkout</h1>
              <p className="text-xs text-muted-foreground">Table {tableNumber}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Your Order ({itemCount} items)
            </CardTitle>
            <CardDescription>Review your items before placing order</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {items.map((item) => (
              <div
                key={item.menuItem.id}
                className="flex gap-4 py-3 border-b last:border-0"
                data-testid={`checkout-item-${item.menuItem.id}`}
              >
                <div className="w-16 h-16 rounded-md bg-muted overflow-hidden flex-shrink-0">
                  {item.menuItem.image ? (
                    <img
                      src={item.menuItem.image}
                      alt={item.menuItem.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
                      <span className="text-lg font-bold text-muted-foreground/40">
                        {item.menuItem.name.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium truncate">{item.menuItem.name}</h4>
                  <p className="text-primary font-semibold">
                    ${(item.menuItem.price * item.quantity).toFixed(2)}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                      data-testid={`button-decrease-${item.menuItem.id}`}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="text-sm font-medium w-8 text-center">
                      {item.quantity}
                    </span>
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                      data-testid={`button-increase-${item.menuItem.id}`}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 ml-auto text-destructive hover:text-destructive"
                      onClick={() => removeItem(item.menuItem.id)}
                      data-testid={`button-remove-${item.menuItem.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Table Number</span>
                <span>{tableNumber}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">${total.toFixed(2)}</span>
              </div>
            </div>

            <Button
              className="w-full mt-6"
              size="lg"
              onClick={() => placeOrderMutation.mutate()}
              disabled={placeOrderMutation.isPending}
              data-testid="button-place-order"
            >
              {placeOrderMutation.isPending ? "Placing Order..." : "Place Order"}
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
