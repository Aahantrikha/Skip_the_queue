import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { QrCode, UtensilsCrossed, ChefHat, ArrowRight, Smartphone, Clock, CheckCircle, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-gradient-to-r from-primary via-orange-500 to-secondary shadow-lg">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <UtensilsCrossed className="h-5 w-5 text-white" />
              </div>
              <h1 className="font-bold text-lg text-white">Skip the Queue</h1>
            </div>
            <Link href="/owner-login">
              <Button
                size="icon"
                variant="ghost"
                className="text-white rounded-xl"
              >
                <ChefHat className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-16 md:py-24">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-primary/10 blur-3xl animate-pulse-subtle" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-secondary/10 blur-3xl animate-pulse-subtle" style={{ animationDelay: '1s' }} />
          </div>
          
          <div className="container mx-auto px-4 text-center relative z-10">
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 text-primary text-sm font-medium animate-fade-in-up opacity-0" style={{ animationDelay: '0.1s', animationFillMode: 'forwards' }}>
                <Sparkles className="h-4 w-4 animate-bounce-subtle" />
                QR-Powered Ordering
              </div>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-primary via-orange-500 to-secondary bg-clip-text text-transparent animate-fade-in-up opacity-0" style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>
                Order Food Instantly from Your Phone
              </h2>
              <p className="text-lg text-muted-foreground max-w-lg mx-auto animate-fade-in-up opacity-0" style={{ animationDelay: '0.3s', animationFillMode: 'forwards' }}>
                Scan, browse, order. Skip the wait and enjoy a seamless dining
                experience without waiting in line.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4 animate-fade-in-up opacity-0" style={{ animationDelay: '0.4s', animationFillMode: 'forwards' }}>
                <Link href="/menu">
                  <Button size="lg" className="w-full sm:w-auto gap-2 rounded-xl shadow-lg transition-transform duration-200 hover:scale-105" data-testid="link-view-menu">
                    <UtensilsCrossed className="h-4 w-4" />
                    View Menu
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/owner-login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto gap-2 rounded-xl transition-transform duration-200 hover:scale-105"
                    data-testid="link-dashboard"
                  >
                    <ChefHat className="h-4 w-4" />
                    Restaurant Owner
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h3 className="text-2xl font-bold mb-2">How It Works</h3>
              <p className="text-muted-foreground">
                Three simple steps to a better dining experience
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <Card className="text-center border-0 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in-up opacity-0" style={{ animationDelay: '0.1s', animationFillMode: 'forwards' }}>
                <CardContent className="pt-8 pb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center mx-auto mb-4">
                    <QrCode className="h-8 w-8 text-primary" />
                  </div>
                  <h4 className="font-semibold mb-2">1. Scan QR Code</h4>
                  <p className="text-sm text-muted-foreground">
                    Scan the QR code on your table to open the digital menu
                  </p>
                </CardContent>
              </Card>
              <Card className="text-center border-0 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in-up opacity-0" style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>
                <CardContent className="pt-8 pb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/30 to-accent/10 flex items-center justify-center mx-auto mb-4">
                    <UtensilsCrossed className="h-8 w-8 text-orange-600" />
                  </div>
                  <h4 className="font-semibold mb-2">2. Browse & Order</h4>
                  <p className="text-sm text-muted-foreground">
                    Browse the menu, add items to cart, and place your order
                  </p>
                </CardContent>
              </Card>
              <Card className="text-center border-0 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in-up opacity-0" style={{ animationDelay: '0.3s', animationFillMode: 'forwards' }}>
                <CardContent className="pt-8 pb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-100 to-green-50 dark:from-green-900/30 dark:to-green-900/10 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                  </div>
                  <h4 className="font-semibold mb-2">3. Enjoy Your Meal</h4>
                  <p className="text-sm text-muted-foreground">
                    Sit back and relax while your order is prepared and served
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-16 bg-gradient-to-br from-muted/50 to-muted/30">
          <div className="container mx-auto px-4 text-center">
            <h3 className="text-2xl font-bold mb-8">For Restaurant Owners</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-3xl mx-auto">
              <div className="flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                  <Clock className="h-7 w-7 text-primary" />
                </div>
                <span className="font-semibold">Real-time Orders</span>
                <span className="text-sm text-muted-foreground">
                  See orders as they come in
                </span>
              </div>
              <div className="flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-secondary/20 to-secondary/10 flex items-center justify-center">
                  <ChefHat className="h-7 w-7 text-secondary" />
                </div>
                <span className="font-semibold">Status Management</span>
                <span className="text-sm text-muted-foreground">
                  Track order progress easily
                </span>
              </div>
              <div className="flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent/30 to-accent/10 flex items-center justify-center">
                  <UtensilsCrossed className="h-7 w-7 text-orange-600" />
                </div>
                <span className="font-semibold">Table Tracking</span>
                <span className="text-sm text-muted-foreground">
                  Know which table ordered what
                </span>
              </div>
            </div>
            <Link href="/owner-login">
              <Button size="lg" className="mt-10 gap-2 rounded-xl shadow-lg" data-testid="link-dashboard-cta">
                <ChefHat className="h-4 w-4" />
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="py-8 border-t bg-card/50">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Skip the Queue - QR-Based Restaurant Ordering System</p>
        </div>
      </footer>
    </div>
  );
}
