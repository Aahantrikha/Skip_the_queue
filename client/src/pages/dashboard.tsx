import { useState, useEffect, useMemo } from "react";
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
import { formatINR } from "@/lib/utils";
import type { Order, OrderStatus, RestaurantTable, MenuItem } from "@shared/schema";
import { ChefHat, RefreshCw, Clock, CheckCircle, Utensils, QrCode, Plus, Trash2, Download, LogOut, Lock, BarChart3, TrendingUp, IndianRupee, UtensilsCrossed, Pencil, ToggleLeft, ToggleRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

type FilterStatus = "all" | OrderStatus;
type TabView = "orders" | "tables" | "analytics" | "menu";

export default function DashboardPage() {
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [activeTab, setActiveTab] = useState<TabView>("orders");
  const [newTableNumber, setNewTableNumber] = useState("");
  const [isAddTableOpen, setIsAddTableOpen] = useState(false);
  const [selectedQrCode, setSelectedQrCode] = useState<{ qrCode: string; url: string; tableNumber: number } | null>(null);
  
  // Menu management state
  const [isAddMenuItemOpen, setIsAddMenuItemOpen] = useState(false);
  const [editingMenuItem, setEditingMenuItem] = useState<MenuItem | null>(null);
  const [menuItemForm, setMenuItemForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "Main Course",
    type: "veg",
    image: "",
    available: true,
  });
  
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

  const { data: menuItems, isLoading: menuItemsLoading } = useQuery<MenuItem[]>({
    queryKey: ["/api/menu"],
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

  // Menu item mutations
  const createMenuItemMutation = useMutation({
    mutationFn: async (data: typeof menuItemForm) => {
      const price = parseFloat(data.price);
      if (isNaN(price) || price <= 0) {
        throw new Error("Price must be a positive number");
      }
      const response = await apiRequest("POST", "/api/menu", {
        ...data,
        price,
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || "Failed to add menu item");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/menu"] });
      setIsAddMenuItemOpen(false);
      resetMenuItemForm();
      toast({
        title: "Menu Item Added",
        description: "New dish has been added to the menu.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add menu item.",
        variant: "destructive",
      });
    },
  });

  const updateMenuItemMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof menuItemForm }) => {
      const price = parseFloat(data.price);
      if (isNaN(price) || price <= 0) {
        throw new Error("Price must be a positive number");
      }
      const response = await apiRequest("PATCH", `/api/menu/${id}`, {
        ...data,
        price,
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || "Failed to update menu item");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/menu"] });
      setEditingMenuItem(null);
      resetMenuItemForm();
      toast({
        title: "Menu Item Updated",
        description: "The dish has been updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update menu item.",
        variant: "destructive",
      });
    },
  });

  const deleteMenuItemMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/menu/${id}`, undefined);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/menu"] });
      toast({
        title: "Menu Item Deleted",
        description: "The dish has been removed from the menu.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete menu item.",
        variant: "destructive",
      });
    },
  });

  const toggleAvailabilityMutation = useMutation({
    mutationFn: async ({ id, available }: { id: number; available: boolean }) => {
      const response = await apiRequest("PATCH", `/api/menu/${id}`, { available });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || "Failed to update availability");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/menu"] });
    },
    onError: (error: Error) => {
      queryClient.invalidateQueries({ queryKey: ["/api/menu"] });
      toast({
        title: "Error",
        description: error.message || "Failed to update availability.",
        variant: "destructive",
      });
    },
  });

  const resetMenuItemForm = () => {
    setMenuItemForm({
      name: "",
      description: "",
      price: "",
      category: "Main Course",
      type: "veg",
      image: "",
      available: true,
    });
  };

  const handleEditMenuItem = (item: MenuItem) => {
    setEditingMenuItem(item);
    setMenuItemForm({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      category: item.category,
      type: item.type,
      image: item.image || "",
      available: item.available,
    });
  };

  const handleSaveMenuItem = () => {
    if (editingMenuItem) {
      updateMenuItemMutation.mutate({ id: editingMenuItem.id, data: menuItemForm });
    } else {
      createMenuItemMutation.mutate(menuItemForm);
    }
  };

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

  const analyticsData = useMemo(() => {
    if (!orders || orders.length === 0) {
      return { dailySales: [], monthlySales: [], totalRevenue: 0, totalOrders: 0, avgOrderValue: 0 };
    }

    const dailyMap = new Map<string, { sales: number; orders: number; timestamp: number }>();
    const monthlyMap = new Map<string, { sales: number; orders: number; timestamp: number }>();
    let totalRevenue = 0;

    // Sort orders by date ascending for proper aggregation
    const sortedOrders = [...orders].sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    sortedOrders.forEach((order) => {
      const date = new Date(order.createdAt);
      const dayKey = date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
      const monthKey = date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });

      totalRevenue += order.total;

      if (!dailyMap.has(dayKey)) {
        dailyMap.set(dayKey, { sales: 0, orders: 0, timestamp: date.getTime() });
      }
      const dayData = dailyMap.get(dayKey)!;
      dayData.sales += order.total;
      dayData.orders += 1;

      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, { sales: 0, orders: 0, timestamp: date.getTime() });
      }
      const monthData = monthlyMap.get(monthKey)!;
      monthData.sales += order.total;
      monthData.orders += 1;
    });

    // Sort by timestamp and take the last 7 days
    const dailySales = Array.from(dailyMap.entries())
      .sort((a, b) => a[1].timestamp - b[1].timestamp)
      .slice(-7)
      .map(([date, data]) => ({ date, sales: Math.round(data.sales * 100) / 100, orders: data.orders }));

    // Sort by timestamp and take the last 6 months
    const monthlySales = Array.from(monthlyMap.entries())
      .sort((a, b) => a[1].timestamp - b[1].timestamp)
      .slice(-6)
      .map(([month, data]) => ({ month, sales: Math.round(data.sales * 100) / 100, orders: data.orders }));

    return {
      dailySales,
      monthlySales,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalOrders: orders.length,
      avgOrderValue: Math.round((totalRevenue / orders.length) * 100) / 100,
    };
  }, [orders]);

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
            <Button
              variant={activeTab === "analytics" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab("analytics")}
              className="gap-2"
              data-testid="tab-analytics"
            >
              <BarChart3 className="h-4 w-4" />
              Analytics
            </Button>
            <Button
              variant={activeTab === "menu" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab("menu")}
              className="gap-2"
              data-testid="tab-menu"
            >
              <UtensilsCrossed className="h-4 w-4" />
              Menu
              <Badge variant="secondary">{menuItems?.length || 0}</Badge>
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
        ) : activeTab === "tables" ? (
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
                          onClick={() => deleteTableMutation.mutate(table.id)}
                          disabled={deleteTableMutation.isPending}
                          data-testid={`button-delete-table-${table.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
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
        ) : activeTab === "analytics" ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card data-testid="card-total-revenue">
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Revenue
                  </CardTitle>
                  <IndianRupee className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatINR(analyticsData.totalRevenue)}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    From {analyticsData.totalOrders} orders
                  </p>
                </CardContent>
              </Card>
              <Card data-testid="card-total-orders">
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Orders
                  </CardTitle>
                  <Utensils className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analyticsData.totalOrders}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    All time orders placed
                  </p>
                </CardContent>
              </Card>
              <Card data-testid="card-avg-order">
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Avg. Order Value
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatINR(analyticsData.avgOrderValue)}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Per order average
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card data-testid="card-daily-sales-chart">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Daily Sales (Last 7 Days)
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analyticsData.dailySales.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analyticsData.dailySales}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="date" className="text-xs" />
                      <YAxis className="text-xs" tickFormatter={(value) => `₹${value}`} />
                      <Tooltip
                        formatter={(value: number) => [`₹${value.toFixed(2)}`, "Sales"]}
                        labelFormatter={(label) => `Date: ${label}`}
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                      />
                      <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                    No sales data available yet
                  </div>
                )}
              </CardContent>
            </Card>

            <Card data-testid="card-monthly-sales-chart">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Monthly Sales Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analyticsData.monthlySales.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={analyticsData.monthlySales}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-xs" />
                      <YAxis className="text-xs" tickFormatter={(value) => `₹${value}`} />
                      <Tooltip
                        formatter={(value: number, name: string) => [
                          name === "sales" ? `₹${value.toFixed(2)}` : value,
                          name === "sales" ? "Revenue" : "Orders"
                        ]}
                        labelFormatter={(label) => `Month: ${label}`}
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="sales" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))" }} name="Revenue (₹)" />
                      <Line type="monotone" dataKey="orders" stroke="hsl(var(--secondary))" strokeWidth={2} dot={{ fill: "hsl(var(--secondary))" }} name="Orders" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                    No monthly data available yet
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        ) : activeTab === "menu" ? (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Menu Management</h2>
              <Dialog open={isAddMenuItemOpen} onOpenChange={(open) => {
                setIsAddMenuItemOpen(open);
                if (!open) resetMenuItemForm();
              }}>
                <DialogTrigger asChild>
                  <Button className="gap-2" data-testid="button-add-menu-item">
                    <Plus className="h-4 w-4" />
                    Add Dish
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add New Dish</DialogTitle>
                    <DialogDescription>
                      Add a new dish to your menu. Fill in all the details below.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        value={menuItemForm.name}
                        onChange={(e) => setMenuItemForm({ ...menuItemForm, name: e.target.value })}
                        placeholder="Butter Chicken"
                        data-testid="input-menu-item-name"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={menuItemForm.description}
                        onChange={(e) => setMenuItemForm({ ...menuItemForm, description: e.target.value })}
                        placeholder="Delicious creamy butter chicken..."
                        data-testid="input-menu-item-description"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="price">Price (INR)</Label>
                        <Input
                          id="price"
                          type="number"
                          step="0.01"
                          value={menuItemForm.price}
                          onChange={(e) => setMenuItemForm({ ...menuItemForm, price: e.target.value })}
                          placeholder="299"
                          data-testid="input-menu-item-price"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="category">Category</Label>
                        <Select
                          value={menuItemForm.category}
                          onValueChange={(value) => setMenuItemForm({ ...menuItemForm, category: value })}
                        >
                          <SelectTrigger data-testid="select-menu-item-category">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Appetizers">Appetizers</SelectItem>
                            <SelectItem value="Main Course">Main Course</SelectItem>
                            <SelectItem value="Desserts">Desserts</SelectItem>
                            <SelectItem value="Beverages">Beverages</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label>Food Type</Label>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="type"
                            value="veg"
                            checked={menuItemForm.type === "veg"}
                            onChange={(e) => setMenuItemForm({ ...menuItemForm, type: e.target.value })}
                            className="accent-green-600"
                          />
                          <span className="text-sm flex items-center gap-1">
                            <span className="w-3 h-3 border-2 border-green-600 rounded-sm flex items-center justify-center">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-600" />
                            </span>
                            Veg
                          </span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="type"
                            value="nonveg"
                            checked={menuItemForm.type === "nonveg"}
                            onChange={(e) => setMenuItemForm({ ...menuItemForm, type: e.target.value })}
                            className="accent-red-600"
                          />
                          <span className="text-sm flex items-center gap-1">
                            <span className="w-3 h-3 border-2 border-red-600 rounded-sm flex items-center justify-center">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                            </span>
                            Non-Veg
                          </span>
                        </label>
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="image">Image URL (optional)</Label>
                      <Input
                        id="image"
                        value={menuItemForm.image}
                        onChange={(e) => setMenuItemForm({ ...menuItemForm, image: e.target.value })}
                        placeholder="https://example.com/image.jpg"
                        data-testid="input-menu-item-image"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={handleSaveMenuItem}
                      disabled={!menuItemForm.name || !menuItemForm.description || !menuItemForm.price || createMenuItemMutation.isPending}
                      data-testid="button-save-menu-item"
                    >
                      {createMenuItemMutation.isPending ? "Adding..." : "Add Dish"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {menuItemsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
                    <CardContent className="p-4">
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : menuItems && menuItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {menuItems.map((item, index) => (
                  <Card 
                    key={item.id} 
                    className={`animate-fade-in-up ${!item.available ? 'opacity-60' : ''}`}
                    style={{ animationDelay: `${Math.min(index * 0.05, 0.3)}s`, animationFillMode: 'forwards' }}
                    data-testid={`card-menu-manage-${item.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`w-3 h-3 rounded-sm flex items-center justify-center border-2 ${item.type === 'veg' ? 'border-green-600' : 'border-red-600'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${item.type === 'veg' ? 'bg-green-600' : 'bg-red-600'}`} />
                          </span>
                          <h3 className="font-semibold line-clamp-1">{item.name}</h3>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEditMenuItem(item)}
                            data-testid={`button-edit-menu-${item.id}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteMenuItemMutation.mutate(item.id)}
                            disabled={deleteMenuItemMutation.isPending}
                            data-testid={`button-delete-menu-${item.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{item.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-primary">{formatINR(item.price)}</span>
                          <Badge variant="secondary" className="text-xs">{item.category}</Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">{item.available ? 'Available' : 'Unavailable'}</span>
                          <Switch
                            checked={item.available}
                            onCheckedChange={(checked) => toggleAvailabilityMutation.mutate({ id: item.id, available: checked })}
                            data-testid={`switch-available-${item.id}`}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
                  <UtensilsCrossed className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-lg mb-1">No menu items yet</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Add your first dish to get started
                </p>
                <Button onClick={() => setIsAddMenuItemOpen(true)} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add First Dish
                </Button>
              </div>
            )}

            {/* Edit Menu Item Dialog */}
            <Dialog open={!!editingMenuItem} onOpenChange={(open) => {
              if (!open) {
                setEditingMenuItem(null);
                resetMenuItemForm();
              }
            }}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Edit Dish</DialogTitle>
                  <DialogDescription>
                    Update the details of this dish.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="edit-name">Name</Label>
                    <Input
                      id="edit-name"
                      value={menuItemForm.name}
                      onChange={(e) => setMenuItemForm({ ...menuItemForm, name: e.target.value })}
                      data-testid="input-edit-menu-item-name"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-description">Description</Label>
                    <Textarea
                      id="edit-description"
                      value={menuItemForm.description}
                      onChange={(e) => setMenuItemForm({ ...menuItemForm, description: e.target.value })}
                      data-testid="input-edit-menu-item-description"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="edit-price">Price (INR)</Label>
                      <Input
                        id="edit-price"
                        type="number"
                        step="0.01"
                        value={menuItemForm.price}
                        onChange={(e) => setMenuItemForm({ ...menuItemForm, price: e.target.value })}
                        data-testid="input-edit-menu-item-price"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="edit-category">Category</Label>
                      <Select
                        value={menuItemForm.category}
                        onValueChange={(value) => setMenuItemForm({ ...menuItemForm, category: value })}
                      >
                        <SelectTrigger data-testid="select-edit-menu-item-category">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Appetizers">Appetizers</SelectItem>
                          <SelectItem value="Main Course">Main Course</SelectItem>
                          <SelectItem value="Desserts">Desserts</SelectItem>
                          <SelectItem value="Beverages">Beverages</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label>Food Type</Label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="edit-type"
                          value="veg"
                          checked={menuItemForm.type === "veg"}
                          onChange={(e) => setMenuItemForm({ ...menuItemForm, type: e.target.value })}
                          className="accent-green-600"
                        />
                        <span className="text-sm flex items-center gap-1">
                          <span className="w-3 h-3 border-2 border-green-600 rounded-sm flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-600" />
                          </span>
                          Veg
                        </span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="edit-type"
                          value="nonveg"
                          checked={menuItemForm.type === "nonveg"}
                          onChange={(e) => setMenuItemForm({ ...menuItemForm, type: e.target.value })}
                          className="accent-red-600"
                        />
                        <span className="text-sm flex items-center gap-1">
                          <span className="w-3 h-3 border-2 border-red-600 rounded-sm flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                          </span>
                          Non-Veg
                        </span>
                      </label>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-image">Image URL (optional)</Label>
                    <Input
                      id="edit-image"
                      value={menuItemForm.image}
                      onChange={(e) => setMenuItemForm({ ...menuItemForm, image: e.target.value })}
                      data-testid="input-edit-menu-item-image"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    onClick={handleSaveMenuItem}
                    disabled={!menuItemForm.name || !menuItemForm.description || !menuItemForm.price || updateMenuItemMutation.isPending}
                    data-testid="button-update-menu-item"
                  >
                    {updateMenuItemMutation.isPending ? "Updating..." : "Update Dish"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        ) : null}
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
