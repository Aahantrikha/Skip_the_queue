import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatINR } from "@/lib/utils";
import { FoodTypeBadge } from "@/components/food-type-filter";
import type { OrderItem, PaymentMode } from "@shared/schema";
import { ArrowLeft, ShoppingCart, Minus, Plus, Trash2, CreditCard, Wallet, Banknote } from "lucide-react";

interface CheckoutPageProps {
  tableNumber: number;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CheckoutPage({ tableNumber }: CheckoutPageProps) {
  const onlinePaymentsEnabled = import.meta.env.VITE_ENABLE_ONLINE_PAYMENTS === "true";
  const [, setLocation] = useLocation();
  const { items, updateQuantity, removeItem, getTotal, clearCart, getItemCount } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const total = getTotal();
  const itemCount = getItemCount();
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("cash");
  const [isProcessing, setIsProcessing] = useState(false);

  const placeOrderMutation = useMutation({
    mutationFn: async (paymentModeOverride?: PaymentMode) => {
      const orderItems: OrderItem[] = items.map((item) => ({
        menuItemId: item.menuItem.id,
        name: item.menuItem.name,
        price: item.menuItem.price,
        quantity: item.quantity,
        type: item.menuItem.type as "veg" | "nonveg",
      }));

      const response = await apiRequest("POST", "/api/orders", {
        tableNumber,
        items: orderItems,
        paymentMode: paymentModeOverride || paymentMode,
      });
      return response.json();
    },
    onSuccess: (order) => {
      clearCart();
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      setLocation(`/order-success/${order.id}`);
    },
    onError: (error: any) => {
      if (error.message?.includes("401")) {
        toast({
          title: "Login Required",
          description: "Please login to place your order",
          variant: "destructive",
        });
        setLocation(`/login?redirect=/checkout/${tableNumber}`);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to place order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handlePayOnline = async () => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please login to place your order",
        variant: "destructive",
      });
      setLocation(`/login?redirect=/checkout/${tableNumber}`);
      return;
    }

    setIsProcessing(true);
    try {
      // First create the order
      const orderItems: OrderItem[] = items.map((item) => ({
        menuItemId: item.menuItem.id,
        name: item.menuItem.name,
        price: item.menuItem.price,
        quantity: item.quantity,
        type: item.menuItem.type as "veg" | "nonveg",
      }));

      const orderResponse = await apiRequest("POST", "/api/orders", {
        tableNumber,
        items: orderItems,
        paymentMode: "online",
      });
      const order = await orderResponse.json();

      // Create Razorpay order
      const paymentResponse = await apiRequest("POST", "/api/payment/create-order", {
        amount: total,
        orderId: order.id,
      });
      const paymentData = await paymentResponse.json();

      // Load Razorpay SDK if not loaded
      if (!window.Razorpay) {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        document.body.appendChild(script);
        await new Promise((resolve) => {
          script.onload = resolve;
        });
      }

      // Open Razorpay checkout
      const options = {
        key: paymentData.key,
        amount: paymentData.amount,
        currency: paymentData.currency,
        name: "Skip the Queue",
        description: `Order for Table ${tableNumber}`,
        order_id: paymentData.id,
        handler: async function (response: any) {
          try {
            // Verify payment
            await apiRequest("POST", "/api/payment/verify", {
              orderId: order.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            clearCart();
            queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
            setLocation(`/order-success/${order.id}`);
          } catch (error) {
            toast({
              title: "Payment Verification Failed",
              description: "Please contact support if amount was deducted.",
              variant: "destructive",
            });
          }
        },
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },
        theme: {
          color: "#FF6B35",
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
            toast({
              title: "Payment Cancelled",
              description: "Your order was not placed.",
            });
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error: any) {
      setIsProcessing(false);
      if (error.message?.includes("401")) {
        setLocation(`/login?redirect=/checkout/${tableNumber}`);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to initiate payment. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handlePayAtCounter = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please login to place your order",
        variant: "destructive",
      });
      setLocation(`/login?redirect=/checkout/${tableNumber}`);
      return;
    }
    placeOrderMutation.mutate("cash");
  };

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
    <div className="min-h-screen pb-6 bg-background">
      <header className="sticky top-0 z-40 bg-gradient-to-r from-primary via-orange-500 to-secondary shadow-lg">
        <div className="px-4 py-4">
          <div className="flex items-center gap-3">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setLocation(`/menu/${tableNumber}`)}
              className="text-white rounded-xl"
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="font-bold text-lg text-white">Checkout</h1>
              <p className="text-xs text-white/80">Table {tableNumber}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-2xl space-y-6">
        <Card>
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
                <div className="w-16 h-16 rounded-md bg-muted overflow-hidden flex-shrink-0 relative">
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
                  <div className="absolute top-1 left-1">
                    <FoodTypeBadge type={item.menuItem.type} />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium truncate">{item.menuItem.name}</h4>
                  <p className="text-primary font-semibold">
                    {formatINR(item.menuItem.price * item.quantity)}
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
                      className="ml-auto"
                      onClick={() => removeItem(item.menuItem.id)}
                      data-testid={`button-remove-${item.menuItem.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Method
            </CardTitle>
            <CardDescription>How would you like to pay?</CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={paymentMode}
              onValueChange={(value) => setPaymentMode(value as PaymentMode)}
              className="space-y-3"
            >
              {onlinePaymentsEnabled && <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50 cursor-pointer">
                <RadioGroupItem value="online" id="online" data-testid="radio-online" />
                <Label htmlFor="online" className="flex-1 flex items-center gap-3 cursor-pointer">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Wallet className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Pay Online</p>
                    <p className="text-xs text-muted-foreground">UPI, Debit Card, Credit Card</p>
                  </div>
                </Label>
              </div>}
              <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50 cursor-pointer">
                <RadioGroupItem value="cash" id="cash" data-testid="radio-cash" />
                <Label htmlFor="cash" className="flex-1 flex items-center gap-3 cursor-pointer">
                  <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                    <Banknote className="h-5 w-5 text-secondary" />
                  </div>
                  <div>
                    <p className="font-medium">Pay at Counter</p>
                    <p className="text-xs text-muted-foreground">Cash payment after meal</p>
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatINR(total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Table Number</span>
                <span>{tableNumber}</span>
              </div>
              {user && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Customer</span>
                  <span>{user.name}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">{formatINR(total)}</span>
              </div>
            </div>

            {!isAuthenticated && (
              <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  Please login to place your order
                </p>
              </div>
            )}

            <div className="mt-6 space-y-3">
              {paymentMode === "online" ? (
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handlePayOnline}
                  disabled={isProcessing || placeOrderMutation.isPending}
                  data-testid="button-pay-online"
                >
                  <Wallet className="h-4 w-4 mr-2" />
                  {isProcessing ? "Processing..." : `Pay ${formatINR(total)} Online`}
                </Button>
              ) : (
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handlePayAtCounter}
                  disabled={placeOrderMutation.isPending || isProcessing}
                  data-testid="button-place-order"
                >
                  <Banknote className="h-4 w-4 mr-2" />
                  {placeOrderMutation.isPending ? "Placing Order..." : "Place Order (Pay at Counter)"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
