import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { QrCode, UtensilsCrossed, ChefHat, ArrowRight, Smartphone, Clock, CheckCircle } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <QrCode className="h-5 w-5 text-primary-foreground" />
              </div>
              <h1 className="font-bold text-lg">Skip the Queue</h1>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-16 md:py-24">
          <div className="container mx-auto px-4 text-center">
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
                <Smartphone className="h-4 w-4" />
                QR-Powered Ordering
              </div>
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
                Order Food Instantly from Your Phone
              </h2>
              <p className="text-lg text-muted-foreground">
                Scan, browse, order. Skip the wait and enjoy a seamless dining
                experience without waiting in line.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                <Link href="/menu">
                  <Button size="lg" className="w-full sm:w-auto gap-2" data-testid="link-view-menu">
                    <UtensilsCrossed className="h-4 w-4" />
                    View Menu
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto gap-2"
                    data-testid="link-dashboard"
                  >
                    <ChefHat className="h-4 w-4" />
                    Kitchen Dashboard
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
              <Card className="text-center">
                <CardContent className="pt-6">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <QrCode className="h-8 w-8 text-primary" />
                  </div>
                  <h4 className="font-semibold mb-2">1. Scan QR Code</h4>
                  <p className="text-sm text-muted-foreground">
                    Scan the QR code on your table to open the digital menu
                  </p>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardContent className="pt-6">
                  <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
                    <UtensilsCrossed className="h-8 w-8 text-accent-foreground" />
                  </div>
                  <h4 className="font-semibold mb-2">2. Browse & Order</h4>
                  <p className="text-sm text-muted-foreground">
                    Browse the menu, add items to cart, and place your order
                  </p>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardContent className="pt-6">
                  <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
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

        <section className="py-16 bg-muted/50">
          <div className="container mx-auto px-4 text-center">
            <h3 className="text-2xl font-bold mb-8">For Restaurant Owners</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
              <div className="flex flex-col items-center gap-2">
                <Clock className="h-8 w-8 text-primary" />
                <span className="font-medium">Real-time Orders</span>
                <span className="text-sm text-muted-foreground">
                  See orders as they come in
                </span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <ChefHat className="h-8 w-8 text-primary" />
                <span className="font-medium">Status Management</span>
                <span className="text-sm text-muted-foreground">
                  Track order progress easily
                </span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <UtensilsCrossed className="h-8 w-8 text-primary" />
                <span className="font-medium">Table Tracking</span>
                <span className="text-sm text-muted-foreground">
                  Know which table ordered what
                </span>
              </div>
            </div>
            <Link href="/dashboard">
              <Button size="lg" variant="secondary" className="mt-8 gap-2" data-testid="link-dashboard-cta">
                <ChefHat className="h-4 w-4" />
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="py-8 border-t">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Skip the Queue - QR-Based Restaurant Ordering System</p>
        </div>
      </footer>
    </div>
  );
}
