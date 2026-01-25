import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UtensilsCrossed, ArrowRight, Sparkles } from "lucide-react";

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
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-secondary/20 blur-3xl" />
      </div>
      
      <Card className="w-full max-w-md relative z-10 border-0 shadow-2xl">
        <CardContent className="pt-8 pb-6">
          <div className="text-center space-y-4 mb-8">
            <div className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
              <UtensilsCrossed className="h-10 w-10 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Skip the Queue
              </h1>
              <p className="mt-2 text-muted-foreground text-sm">
                Enter your table number to start ordering
              </p>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="table-number" className="text-muted-foreground text-sm">
                Table Number
              </Label>
              <Input
                id="table-number"
                type="number"
                min="1"
                placeholder="e.g., 5"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="text-2xl text-center h-14 font-bold rounded-xl border-2 focus:border-primary"
                data-testid="input-table-number"
              />
            </div>
            <Button
              type="submit"
              className="w-full rounded-xl shadow-lg"
              size="lg"
              disabled={!tableNumber || parseInt(tableNumber) < 1}
              data-testid="button-view-menu"
            >
              View Menu
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </form>
          
          <div className="mt-6 pt-6 border-t text-center">
            <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles className="h-4 w-4 text-primary" />
              Scan QR code on your table or enter manually
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
