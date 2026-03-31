import { AdminLayout } from "@/components/layout/AdminLayout";
import { useGetAdminFeedback, getGetAdminFeedbackQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { format } from "date-fns";
import { Star } from "lucide-react";

export default function AdminFeedback() {
  const { data: feedback } = useGetAdminFeedback({ query: { queryKey: getGetAdminFeedbackQueryKey() } });

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold mb-6">Customer Feedback</h1>
      
      <div className="grid gap-6 md:grid-cols-2">
        {feedback?.map(item => (
          <Card key={item.id}>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div className="font-medium text-slate-900">{item.userName || "Anonymous"}</div>
                <div className="flex gap-1 text-orange-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < (item.rating || 0) ? "fill-current" : "text-slate-200"}`} />
                  ))}
                </div>
              </div>
              <div className="text-xs text-slate-500">
                {format(new Date(item.createdAt), 'MMM d, yyyy')}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-slate-700 bg-slate-50 p-4 rounded-lg border">{item.message}</p>
            </CardContent>
          </Card>
        ))}

        {feedback?.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed text-slate-500">
            No feedback received yet.
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
