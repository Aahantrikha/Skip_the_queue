import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/utils";
import { FoodTypeBadge } from "@/components/food-type-filter";
import type { Order } from "@shared/schema";
import { CheckCircle, Clock, ChefHat, Home, UtensilsCrossed, CreditCard, Banknote, Download, Printer } from "lucide-react";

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

  const handlePrintInvoice = () => {
    const invoiceContent = generateInvoiceHTML(order);
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(invoiceContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const handleDownloadInvoice = () => {
    const invoiceContent = generateInvoiceHTML(order);
    const blob = new Blob([invoiceContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `invoice-order-${order.id}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  function escapeHTML(str: string | null | undefined): string {
    if (!str) return "";
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function generateInvoiceHTML(order: Order): string {
    const orderDate = new Date(order.createdAt).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
    
    const itemsHTML = order.items.map((item) => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #eee;">${escapeHTML(item.name)}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">₹${item.price.toFixed(2)}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">₹${(item.price * item.quantity).toFixed(2)}</td>
      </tr>
    `).join("");

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - Order #${order.id}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; max-width: 600px; margin: 0 auto; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #FF6B35; padding-bottom: 20px; }
          .logo { font-size: 24px; font-weight: bold; color: #FF6B35; }
          .invoice-title { font-size: 18px; color: #666; margin-top: 10px; }
          .details { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .details-box { background: #f9f9f9; padding: 15px; border-radius: 8px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th { background: #f0f0f0; padding: 10px; text-align: left; }
          .total-row { font-weight: bold; font-size: 18px; background: #FF6B35; color: white; }
          .total-row td { padding: 15px 8px; }
          .footer { text-align: center; margin-top: 40px; color: #888; font-size: 12px; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">Skip the Queue</div>
          <div class="invoice-title">Tax Invoice</div>
        </div>
        
        <div class="details">
          <div class="details-box">
            <strong>Order Details</strong><br>
            Order #: ${order.id}<br>
            Date: ${orderDate}<br>
            Table: ${order.tableNumber}
          </div>
          <div class="details-box">
            <strong>Payment Info</strong><br>
            Mode: ${order.paymentMode === "online" ? "Online Payment" : "Pay at Counter"}<br>
            Status: ${order.paymentStatus === "paid" ? "Paid" : "Pending"}
          </div>
        </div>

        ${order.customerName ? `<p><strong>Customer:</strong> ${escapeHTML(order.customerName)}</p>` : ""}
        ${order.customerEmail ? `<p><strong>Email:</strong> ${escapeHTML(order.customerEmail)}</p>` : ""}

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Price</th>
              <th style="text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
          <tfoot>
            <tr class="total-row">
              <td colspan="3" style="text-align: right;">Total:</td>
              <td style="text-align: right;">₹${order.total.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>

        <div class="footer">
          <p>Thank you for dining with us!</p>
          <p>Skip the Queue - QR Restaurant Ordering</p>
        </div>
      </body>
      </html>
    `;
  }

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

          <div className="flex gap-2 pt-2">
            <Button
              className="flex-1"
              variant="secondary"
              onClick={handlePrintInvoice}
              data-testid="button-print-invoice"
            >
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button
              className="flex-1"
              variant="secondary"
              onClick={handleDownloadInvoice}
              data-testid="button-download-invoice"
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>

          <div className="flex flex-col gap-3">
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
