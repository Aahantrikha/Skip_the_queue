import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { OrderCard } from "@/components/order-card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Order, OrderStatus } from "@shared/schema";
import { ChefHat, RefreshCw, Clock, CheckCircle, Utensils } from "lucide-react";

type FilterStatus = "all" | OrderStatus;

export default function DashboardPage() {
  const [filter, setFilter] = useState<FilterStatus>("all");
  const { toast } = useToast();

  const { data: orders, isLoading, refetch, isRefetching } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
    refetchInterval: 10000,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      orderId,
      status,
    }: {
      orderId: string;
      status: OrderStatus;
    }) => {
      const response = await apiRequest("PATCH", `/api/orders/${orderId}`, {
        status,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Status Updated",
        description: "Order status has been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update order status.",
        variant: "destructive",
      });
    },
  });

  const handleUpdateStatus = (orderId: string, status: OrderStatus) => {
    updateStatusMutation.mutate({ orderId, status });
  };

  const filteredOrders = orders?.filter((order) =>
    filter === "all" ? true : order.status === filter
  );

  const orderCounts = {
    all: orders?.length || 0,
    pending: orders?.filter((o) => o.status === "pending").length || 0,
    preparing: orders?.filter((o) => o.status === "preparing").length || 0,
    served: orders?.filter((o) => o.status === "served").length || 0,
  };

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                <ChefHat className="h-5 w-5 text-secondary-foreground" />
              </div>
              <div>
                <h1 className="font-bold text-lg leading-tight">Kitchen Dashboard</h1>
                <p className="text-xs text-muted-foreground">
                  Manage incoming orders
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="outline"
                onClick={() => refetch()}
                disabled={isRefetching}
                data-testid="button-refresh-orders"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`}
                />
              </Button>
              <ThemeToggle />
            </div>
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
            <Button
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("all")}
              className="gap-2"
              data-testid="filter-all"
            >
              <Utensils className="h-4 w-4" />
              All
              <Badge variant="secondary" className="ml-1">
                {orderCounts.all}
              </Badge>
            </Button>
            <Button
              variant={filter === "pending" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("pending")}
              className="gap-2"
              data-testid="filter-pending"
            >
              <Clock className="h-4 w-4" />
              Pending
              <Badge variant="secondary" className="ml-1">
                {orderCounts.pending}
              </Badge>
            </Button>
            <Button
              variant={filter === "preparing" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("preparing")}
              className="gap-2"
              data-testid="filter-preparing"
            >
              <ChefHat className="h-4 w-4" />
              Preparing
              <Badge variant="secondary" className="ml-1">
                {orderCounts.preparing}
              </Badge>
            </Button>
            <Button
              variant={filter === "served" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("served")}
              className="gap-2"
              data-testid="filter-served"
            >
              <CheckCircle className="h-4 w-4" />
              Served
              <Badge variant="secondary" className="ml-1">
                {orderCounts.served}
              </Badge>
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-3 p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-12 w-12 rounded-lg" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
                <div className="space-y-2 pt-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
                <Skeleton className="h-9 w-full mt-4" />
              </div>
            ))}
          </div>
        ) : filteredOrders && filteredOrders.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onUpdateStatus={handleUpdateStatus}
                isUpdating={updateStatusMutation.isPending}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
              <ChefHat className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-1">No orders found</h3>
            <p className="text-muted-foreground text-sm">
              {filter === "all"
                ? "Orders will appear here when customers place them"
                : `No ${filter} orders at the moment`}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
