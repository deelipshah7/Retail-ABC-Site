import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetAdminStock, useGetAdminReports, useGetAdminFeedback } from "@workspace/api-client-react";
import { getGetAdminStockQueryKey, getGetAdminReportsQueryKey, getGetAdminFeedbackQueryKey } from "@workspace/api-client-react";
import { Package, AlertTriangle, MessageSquare, Tag } from "lucide-react";

export default function AdminDashboard() {
  const { data: stock } = useGetAdminStock({ query: { queryKey: getGetAdminStockQueryKey() } });
  const { data: reports } = useGetAdminReports({ query: { queryKey: getGetAdminReportsQueryKey() } });
  const { data: feedback } = useGetAdminFeedback({ query: { queryKey: getGetAdminFeedbackQueryKey() } });

  const lowStockItems = stock?.filter(s => s.quantity < 10)?.length || 0;
  
  return (
    <AdminLayout>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stock?.length || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle>
            <AlertTriangle className={`h-4 w-4 ${lowStockItems > 0 ? 'text-destructive' : 'text-muted-foreground'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${lowStockItems > 0 ? 'text-destructive' : ''}`}>{lowStockItems}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Reports</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reports?.length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">User Feedback</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{feedback?.length || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Recent Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {feedback?.slice(0, 5).map(f => (
                <div key={f.id} className="flex items-center gap-4 border-b pb-4 last:border-0">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{f.userName || "Anonymous"} - {f.rating}/5</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">{f.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Low Stock Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stock?.filter(s => s.quantity < 10).slice(0, 5).map(s => (
                <div key={s.productId} className="flex items-center justify-between border-b pb-4 last:border-0">
                  <span className="text-sm font-medium">{s.productName}</span>
                  <span className={`text-sm font-bold ${s.quantity === 0 ? 'text-destructive' : 'text-orange-500'}`}>
                    {s.quantity} left
                  </span>
                </div>
              ))}
              {lowStockItems === 0 && <p className="text-sm text-muted-foreground">All stock levels are healthy.</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
