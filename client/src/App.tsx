import { Switch, Route, useRoute } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-context";
import { CartProvider } from "@/lib/cart-context";
import { BottomNav } from "@/components/bottom-nav";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home";
import MenuPage from "@/pages/menu";
import DashboardPage from "@/pages/dashboard";

function MenuWithTable() {
  const [, params] = useRoute("/menu/:tableNumber");
  const tableNumber = params?.tableNumber ? parseInt(params.tableNumber, 10) : undefined;
  return <MenuPage tableNumber={tableNumber} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/menu">
        <MenuPage />
      </Route>
      <Route path="/menu/:tableNumber" component={MenuWithTable} />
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
        <CartProvider>
          <TooltipProvider>
            <Toaster />
            <AppContent />
          </TooltipProvider>
        </CartProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
