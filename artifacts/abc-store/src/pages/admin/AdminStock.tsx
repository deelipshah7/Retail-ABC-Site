import { AdminLayout } from "@/components/layout/AdminLayout";
import { useGetAdminStock, getGetAdminStockQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function AdminStock() {
  const { data: stock } = useGetAdminStock({ query: { queryKey: getGetAdminStockQueryKey() } });
  const [search, setSearch] = useState("");

  const filteredStock = stock?.filter(s => s.productName.toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold">Stock Levels</h1>
        <Input 
          placeholder="Filter products..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs bg-white"
        />
      </div>

      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Current Stock</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredStock?.map((s) => {
              let statusText = "In Stock";
              let statusColor = "text-emerald-600 bg-emerald-50 border-emerald-200";
              if (s.quantity === 0) {
                statusText = "Out of Stock";
                statusColor = "text-destructive bg-destructive/10 border-destructive/20";
              } else if (s.quantity < 10) {
                statusText = "Low Stock";
                statusColor = "text-orange-600 bg-orange-50 border-orange-200";
              }

              return (
                <TableRow key={s.productId}>
                  <TableCell className="font-medium">{s.productName}</TableCell>
                  <TableCell>{s.categoryName || "-"}</TableCell>
                  <TableCell className="text-right">${s.price.toFixed(2)}</TableCell>
                  <TableCell className="text-right font-mono font-bold">{s.quantity}</TableCell>
                  <TableCell className="text-right">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold border ${statusColor}`}>
                      {statusText}
                    </span>
                  </TableCell>
                </TableRow>
              );
            })}
            {filteredStock?.length === 0 && (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">No matching products.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  );
}
