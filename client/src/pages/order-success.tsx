import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/utils";
import { FoodTypeBadge } from "@/components/food-type-filter";
import type { Order } from "@shared/schema";
import { CheckCircle, Clock, ChefHat, Home, UtensilsCrossed, CreditCard, Banknote } from "lucide-react";

interface OrderSuccessPageProps {
  orderId: number;
}

const statusConfig = {
  pending: {
    label: "Pending",
    icon: Clock,
    color: "text-amber-500",
    message: "Your order has been received and is waiting to be prepared.",
  },
  preparing: {
    label: "Preparing",
    icon: ChefHat,
    color: "text-blue-500",
    message: "The kitchen is now preparing your delicious meal!",
  },
  served: {
    label: "Served",
    icon: CheckCircle,
    color: "text-green-500",
    message: "Your order has been served. Enjoy your meal!",
  },
};

export default function OrderSuccessPage({ orderId }: OrderSuccessPageProps) {
  const { data: order, isLoading } = useQuery<Order>({
    queryKey: ["/api/orders", orderId],
    refetchInterval: 5000,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 space-y-4">
            <Skeleton className="h-20 w-20 rounded-full mx-auto" />
            <Skeleton className="h-8 w-48 mx-auto" />
            <Skeleton className="h-4 w-64 mx-auto" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <h2 className="text-xl font-bold mb-4">Order not found</h2>
            <Link href="/">
              <Button data-testid="button-go-home">
                <Home className="h-4 w-4 mr-2" />
                Go Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const status = statusConfig[order.status as keyof typeof statusConfig];
  const StatusIcon = status.icon;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-green-50 to-background dark:from-green-900/10 dark:to-background">
      <Card className="w-full max-w-md" data-testid="order-success-card">
        <CardContent className="pt-8 pb-8 text-center space-y-6">
          <div className="relative">
            <div className="w-24 h-24 mx-auto rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400" />
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-bold mb-2">Order Placed!</h1>
            <p className="text-muted-foreground">
              Thank you for your order. Your food will be ready soon.
            </p>
          </div>

          <div className="bg-muted/50 rounded-lg p-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Order #</span>
              <span className="font-medium">{order.id}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Table</span>
              <span className="font-medium">{order.tableNumber}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Items</span>
              <span className="font-medium">{order.items.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Payment</span>
              <span className="font-medium flex items-center gap-1">
                {order.paymentMode === "online" ? (
                  <><CreditCard className="h-3 w-3" /> Online</>
                ) : (
                  <><Banknote className="h-3 w-3" /> At Counter</>
                )}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Payment Status</span>
              <Badge variant={order.paymentStatus === "paid" ? "default" : "secondary"}>
                {order.paymentStatus === "paid" ? "Paid" : "Pending"}
              </Badge>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total</span>
              <span className="font-bold text-primary">{formatINR(order.total)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2">
              <StatusIcon className={`h-5 w-5 ${status.color}`} />
              <Badge variant="secondary">{status.label}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{status.message}</p>
          </div>

          <div className="border-t pt-4 space-y-3">
            <h3 className="font-semibold text-left">Order Items</h3>
            {order.items.map((item, index) => (
              <div key={index} className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  {item.type && <FoodTypeBadge type={item.type} />}
                  {item.quantity}x {item.name}
                </span>
                <span>{formatINR(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <Link href={`/menu/${order.tableNumber}`}>
              <Button className="w-full" variant="outline" data-testid="button-order-more">
                <UtensilsCrossed className="h-4 w-4 mr-2" />
                Order More
              </Button>
            </Link>
            <Link href="/">
              <Button className="w-full" variant="ghost" data-testid="button-home">
                <Home className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
