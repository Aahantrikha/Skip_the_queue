import { Switch, Route, useRoute } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-context";
import { CartProvider } from "@/lib/cart-context";
import { AuthProvider } from "@/lib/auth-context";
import { BottomNav } from "@/components/bottom-nav";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home";
import MenuPage from "@/pages/menu";
import DashboardPage from "@/pages/dashboard";
import CheckoutPage from "@/pages/checkout";
import OrderSuccessPage from "@/pages/order-success";
import LoginPage from "@/pages/login";
import SignupPage from "@/pages/signup";
import OwnerLoginPage from "@/pages/owner-login";
import type { RestaurantTable } from "@shared/schema";

function MenuWithTable() {
  const [, params] = useRoute("/menu/:tableNumber");
  const tableNumber = params?.tableNumber ? parseInt(params.tableNumber, 10) : undefined;
  return <MenuPage tableNumber={tableNumber} />;
}

function MenuWithQrCode() {
  const [, params] = useRoute("/table/:qrCodeId");
  const qrCodeId = params?.qrCodeId;
  
  const { data: table, isLoading } = useQuery<RestaurantTable>({
    queryKey: ["/api/tables/qr", qrCodeId],
    queryFn: async () => {
      const response = await fetch(`/api/tables/qr/${qrCodeId}`);
      if (!response.ok) throw new Error("Table not found");
      return response.json();
    },
    enabled: !!qrCodeId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!table) {
    return <NotFound />;
  }

  return <MenuPage tableNumber={table.tableNumber} />;
}

function CheckoutWithTable() {
  const [, params] = useRoute("/checkout/:tableNumber");
  const tableNumber = params?.tableNumber ? parseInt(params.tableNumber, 10) : 0;
  return <CheckoutPage tableNumber={tableNumber} />;
}

function OrderSuccessWithId() {
  const [, params] = useRoute("/order-success/:orderId");
  const orderId = params?.orderId ? parseInt(params.orderId, 10) : 0;
  return <OrderSuccessPage orderId={orderId} />;
}

function LoginWithRedirect() {
  const searchParams = new URLSearchParams(window.location.search);
  const redirect = searchParams.get("redirect") || undefined;
  return <LoginPage redirectTo={redirect} />;
}

function SignupWithRedirect() {
  const searchParams = new URLSearchParams(window.location.search);
  const redirect = searchParams.get("redirect") || undefined;
  return <SignupPage redirectTo={redirect} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/menu">
        <MenuPage />
      </Route>
      <Route path="/menu/:tableNumber" component={MenuWithTable} />
      <Route path="/table/:qrCodeId" component={MenuWithQrCode} />
      <Route path="/checkout/:tableNumber" component={CheckoutWithTable} />
      <Route path="/order-success/:orderId" component={OrderSuccessWithId} />
      <Route path="/login" component={LoginWithRedirect} />
      <Route path="/signup" component={SignupWithRedirect} />
      <Route path="/owner-login" component={OwnerLoginPage} />
      <Route path="/dashboard" component={DashboardPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  return (
    <div className="min-h-screen">
      <Router />
      <BottomNav />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <TooltipProvider>
              <Toaster />
              <AppContent />
            </TooltipProvider>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
