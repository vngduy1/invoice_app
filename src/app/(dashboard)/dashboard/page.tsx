import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { signOut } from "@/lib/auth";

export default function DashboardLayout() {
  return (
    <div className="p-4 grid gap-6 grid-cols-4 ">
      {/* Total revenues */}
      <Card className="grid gap-3">
        <CardHeader>
          <CardTitle className="text-xl">Total Revenue</CardTitle>
        </CardHeader>
        <CardContent className="py-0">
          <div>
            <p className="text-lg">$400</p>
            <span className="text-muted-foreground text-xs">last 30 days</span>
          </div>
        </CardContent>
      </Card>

      {/* Total Invoice */}
      <Card className="grid gap-3">
        <CardHeader>
          <CardTitle className="text-xl">Total Invoice</CardTitle>
        </CardHeader>
        <CardContent className="py-0">
          <div>
            <p className="text-lg">$400</p>
            <span className="text-muted-foreground text-xs">last 30 days</span>
          </div>
        </CardContent>
      </Card>

      {/* Paid Invoice */}
      <Card className="grid gap-3">
        <CardHeader>
          <CardTitle className="text-xl">Paid Invoice</CardTitle>
        </CardHeader>
        <CardContent className="py-0">
          <div>
            <p className="text-lg">$400</p>
            <span className="text-muted-foreground text-xs">last 30 days</span>
          </div>
        </CardContent>
      </Card>

      {/* Unpaid Invoice */}
      <Card className="grid gap-3">
        <CardHeader>
          <CardTitle className="text-xl">Unpaid Invoice</CardTitle>
        </CardHeader>
        <CardContent className="py-0">
          <div>
            <p className="text-lg">$400</p>
            <span className="text-muted-foreground text-xs">last 30 days</span>
          </div>
        </CardContent>
      </Card>

      <Card className="col-span-2"></Card>
    </div>
  );
}
