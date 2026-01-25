import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { QrCode, ArrowRight } from "lucide-react";

interface TableSelectorProps {
  onSelectTable: (tableNumber: number) => void;
}

export function TableSelector({ onSelectTable }: TableSelectorProps) {
  const [tableNumber, setTableNumber] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(tableNumber, 10);
    if (num > 0) {
      onSelectTable(num);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
            <QrCode className="h-10 w-10 text-primary" />
          </div>
          <div>
            <CardTitle className="text-2xl">Skip the Queue</CardTitle>
            <CardDescription className="mt-2">
              Enter your table number to view the menu and place your order
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="table-number">Table Number</Label>
              <Input
                id="table-number"
                type="number"
                min="1"
                placeholder="Enter table number"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="text-lg text-center"
                data-testid="input-table-number"
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={!tableNumber || parseInt(tableNumber) < 1}
              data-testid="button-view-menu"
            >
              View Menu
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </form>
          <div className="mt-6 pt-6 border-t text-center">
            <p className="text-sm text-muted-foreground">
              Scan the QR code on your table or enter the number manually
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
