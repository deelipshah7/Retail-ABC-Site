import { AdminLayout } from "@/components/layout/AdminLayout";
import { useGetAdminReports, getGetAdminReportsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format } from "date-fns";

export default function AdminReports() {
  const { data: reports } = useGetAdminReports({ query: { queryKey: getGetAdminReportsQueryKey() } });

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold mb-6">User Reports</h1>
      
      <div className="grid gap-6">
        {reports?.map(report => (
          <Card key={report.id}>
            <CardHeader className="pb-3 border-b bg-slate-50/50">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{report.subject}</CardTitle>
                  <CardDescription className="mt-1">
                    From: <span className="font-medium text-slate-900">{report.userName || "Anonymous"}</span> 
                    {report.userId && <span className="text-slate-500 text-xs ml-2">(ID: {report.userId})</span>}
                  </CardDescription>
                </div>
                <div className="text-sm text-slate-500">
                  {format(new Date(report.createdAt), 'MMM d, yyyy h:mm a')}
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="whitespace-pre-wrap text-slate-700">{report.message}</p>
            </CardContent>
          </Card>
        ))}

        {reports?.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed text-slate-500">
            No reports filed yet.
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
