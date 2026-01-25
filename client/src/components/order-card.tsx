import { Clock, ChefHat, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Order, OrderStatus } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface OrderCardProps {
  order: Order;
  onUpdateStatus: (orderId: number, status: OrderStatus) => void;
  isUpdating: boolean;
}

const statusConfig: Record<
  OrderStatus,
  { label: string; icon: typeof Clock; variant: "default" | "secondary" | "outline"; color: string }
> = {
  pending: {
    label: "Pending",
    icon: Clock,
    variant: "secondary",
    color: "text-amber-500",
  },
  preparing: {
    label: "Preparing",
    icon: ChefHat,
    variant: "default",
    color: "text-blue-500",
  },
  served: {
    label: "Served",
    icon: CheckCircle,
    variant: "outline",
    color: "text-green-500",
  },
};

export function OrderCard({ order, onUpdateStatus, isUpdating }: OrderCardProps) {
  const config = statusConfig[order.status as OrderStatus];
  const StatusIcon = config.icon;
  const createdAt = new Date(order.createdAt);

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    if (currentStatus === "pending") return "preparing";
    if (currentStatus === "preparing") return "served";
    return null;
  };

  const nextStatus = getNextStatus(order.status as OrderStatus);

  return (
    <Card
      className={`transition-all ${order.status === "served" ? "opacity-60" : ""}`}
      data-testid={`card-order-${order.id}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-bold text-lg">
                {order.tableNumber}
              </span>
            </div>
            <div>
              <CardTitle className="text-base">Table {order.tableNumber}</CardTitle>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(createdAt, { addSuffix: true })}
              </p>
            </div>
          </div>
          <Badge variant={config.variant} className="gap-1">
            <StatusIcon className={`h-3 w-3 ${config.color}`} />
            {config.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          {order.items.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between text-sm"
            >
              <span className="text-muted-foreground">
                {item.quantity}x {item.name}
              </span>
              <span className="font-medium">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
        <div className="pt-2 border-t flex items-center justify-between">
          <span className="font-semibold">Total</span>
          <span className="font-bold text-primary">${order.total.toFixed(2)}</span>
        </div>
        {nextStatus && (
          <Button
            className="w-full"
            onClick={() => onUpdateStatus(order.id, nextStatus)}
            disabled={isUpdating}
            data-testid={`button-update-status-${order.id}`}
          >
            {nextStatus === "preparing" && (
              <>
                <ChefHat className="h-4 w-4 mr-2" />
                Start Preparing
              </>
            )}
            {nextStatus === "served" && (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Mark as Served
              </>
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
