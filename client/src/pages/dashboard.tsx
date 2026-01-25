import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { OrderCard } from "@/components/order-card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Order, OrderStatus, RestaurantTable } from "@shared/schema";
import { ChefHat, RefreshCw, Clock, CheckCircle, Utensils, QrCode, Plus, Trash2, Download, LogOut, Lock } from "lucide-react";

type FilterStatus = "all" | OrderStatus;
type TabView = "orders" | "tables";

export default function DashboardPage() {
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [activeTab, setActiveTab] = useState<TabView>("orders");
  const [newTableNumber, setNewTableNumber] = useState("");
  const [isAddTableOpen, setIsAddTableOpen] = useState(false);
  const [selectedQrCode, setSelectedQrCode] = useState<{ qrCode: string; url: string; tableNumber: number } | null>(null);
  const { toast } = useToast();
  const { user, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();

  const isOwner = user?.role === "owner" || user?.role === "admin";

  useEffect(() => {
    if (!isAuthenticated || !isOwner) {
      setLocation("/owner-login");
    }
  }, [isAuthenticated, isOwner, setLocation]);

  const { data: orders, isLoading: ordersLoading, refetch: refetchOrders, isRefetching, error: ordersError } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
    refetchInterval: 10000,
    enabled: isOwner,
    retry: false,
  });

  const { data: tables, isLoading: tablesLoading } = useQuery<RestaurantTable[]>({
    queryKey: ["/api/tables"],
    enabled: isOwner,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      orderId,
      status,
    }: {
      orderId: number;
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

  const createTableMutation = useMutation({
    mutationFn: async (tableNumber: number) => {
      const response = await apiRequest("POST", "/api/tables", { tableNumber });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
      setNewTableNumber("");
      setIsAddTableOpen(false);
      toast({
        title: "Table Created",
        description: "New table has been added with a QR code.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create table.",
        variant: "destructive",
      });
    },
  });

  const deleteTableMutation = useMutation({
    mutationFn: async (tableId: number) => {
      const response = await apiRequest("DELETE", `/api/tables/${tableId}`, undefined);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
      toast({
        title: "Table Deleted",
        description: "Table has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete table.",
        variant: "destructive",
      });
    },
  });

  const generateQrCodeMutation = useMutation({
    mutationFn: async (tableId: number) => {
      const response = await apiRequest("GET", `/api/tables/${tableId}/qrcode`, undefined);
      return response.json();
    },
    onSuccess: (data) => {
      setSelectedQrCode(data);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate QR code.",
        variant: "destructive",
      });
    },
  });

  const handleUpdateStatus = (orderId: number, status: OrderStatus) => {
    updateStatusMutation.mutate({ orderId, status });
  };

  const handleCreateTable = () => {
    const num = parseInt(newTableNumber, 10);
    if (num > 0) {
      createTableMutation.mutate(num);
    }
  };

  const handleDownloadQr = () => {
    if (selectedQrCode) {
      const link = document.createElement("a");
      link.href = selectedQrCode.qrCode;
      link.download = `table-${selectedQrCode.tableNumber}-qr.png`;
      link.click();
    }
  };

  const handleLogout = () => {
    logout();
    setLocation("/owner-login");
  };

  if (!isAuthenticated || !isOwner) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
              <Lock className="h-10 w-10 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-bold mb-2">Access Restricted</h2>
            <p className="text-muted-foreground mb-6">
              This area is for restaurant owners only
            </p>
            <Button onClick={() => setLocation("/owner-login")} data-testid="button-go-login">
              Owner Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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
                  Welcome, {user?.name}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="outline"
                onClick={() => refetchOrders()}
                disabled={isRefetching}
                data-testid="button-refresh-orders"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`}
                />
              </Button>
              <ThemeToggle />
              <Button
                size="icon"
                variant="ghost"
                onClick={handleLogout}
                title="Logout"
                data-testid="button-owner-logout"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <Button
              variant={activeTab === "orders" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab("orders")}
              className="gap-2"
              data-testid="tab-orders"
            >
              <Utensils className="h-4 w-4" />
              Orders
              <Badge variant="secondary">{orderCounts.all}</Badge>
            </Button>
            <Button
              variant={activeTab === "tables" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab("tables")}
              className="gap-2"
              data-testid="tab-tables"
            >
              <QrCode className="h-4 w-4" />
              Tables
              <Badge variant="secondary">{tables?.length || 0}</Badge>
            </Button>
          </div>

          {activeTab === "orders" && (
            <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
              <Button
                variant={filter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("all")}
                className="gap-2"
                data-testid="filter-all"
              >
                All
                <Badge variant="secondary">{orderCounts.all}</Badge>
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
                <Badge variant="secondary">{orderCounts.pending}</Badge>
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
                <Badge variant="secondary">{orderCounts.preparing}</Badge>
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
                <Badge variant="secondary">{orderCounts.served}</Badge>
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {activeTab === "orders" ? (
          ordersLoading ? (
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
          )
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Restaurant Tables</h2>
              <Dialog open={isAddTableOpen} onOpenChange={setIsAddTableOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2" data-testid="button-add-table">
                    <Plus className="h-4 w-4" />
                    Add Table
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Table</DialogTitle>
                    <DialogDescription>
                      Create a new table with an auto-generated QR code for customers to scan.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="table-number">Table Number</Label>
                      <Input
                        id="table-number"
                        type="number"
                        min="1"
                        placeholder="Enter table number"
                        value={newTableNumber}
                        onChange={(e) => setNewTableNumber(e.target.value)}
                        data-testid="input-new-table-number"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={handleCreateTable}
                      disabled={!newTableNumber || createTableMutation.isPending}
                      data-testid="button-confirm-add-table"
                    >
                      {createTableMutation.isPending ? "Creating..." : "Create Table"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {tablesLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-40 rounded-lg" />
                ))}
              </div>
            ) : tables && tables.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {tables.map((table) => (
                  <Card key={table.id} data-testid={`card-table-${table.id}`}>
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <span className="text-primary font-bold">
                              {table.tableNumber}
                            </span>
                          </div>
                          Table {table.tableNumber}
                        </span>
                        <Badge variant={table.active ? "default" : "secondary"}>
                          {table.active ? "Active" : "Inactive"}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-xs text-muted-foreground font-mono">
                        ID: {table.qrCodeId}
                      </p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 gap-1"
                          onClick={() => generateQrCodeMutation.mutate(table.id)}
                          disabled={generateQrCodeMutation.isPending}
                          data-testid={`button-qr-${table.id}`}
                        >
                          <QrCode className="h-4 w-4" />
                          QR Code
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() => deleteTableMutation.mutate(table.id)}
                          disabled={deleteTableMutation.isPending}
                          data-testid={`button-delete-table-${table.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
                  <QrCode className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-lg mb-1">No tables yet</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Add tables to generate QR codes for customers
                </p>
                <Button onClick={() => setIsAddTableOpen(true)} data-testid="button-add-first-table">
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Table
                </Button>
              </div>
            )}
          </div>
        )}
      </main>

      <Dialog open={!!selectedQrCode} onOpenChange={() => setSelectedQrCode(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Table {selectedQrCode?.tableNumber} QR Code</DialogTitle>
            <DialogDescription>
              Print this QR code and place it on the table for customers to scan.
            </DialogDescription>
          </DialogHeader>
          {selectedQrCode && (
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="bg-white p-4 rounded-lg">
                <img
                  src={selectedQrCode.qrCode}
                  alt={`QR Code for Table ${selectedQrCode.tableNumber}`}
                  className="w-64 h-64"
                />
              </div>
              <p className="text-sm text-muted-foreground text-center break-all">
                {selectedQrCode.url}
              </p>
              <Button onClick={handleDownloadQr} className="gap-2" data-testid="button-download-qr">
                <Download className="h-4 w-4" />
                Download QR Code
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
