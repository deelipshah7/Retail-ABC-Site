import { AdminLayout } from "@/components/layout/AdminLayout";
import { 
  useGetPromotions, useCreatePromotion, useDeletePromotion,
  getGetPromotionsQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus } from "lucide-react";

const promoSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  linkProductId: z.coerce.number().optional().or(z.literal('')),
  active: z.boolean().default(true)
});

export default function AdminPromotions() {
  const { data: promotions } = useGetPromotions();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createPromotion = useCreatePromotion();
  const deletePromotion = useDeletePromotion();

  const [isOpen, setIsOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(promoSchema),
    defaultValues: { title: "", description: "", imageUrl: "", linkProductId: undefined as any, active: true }
  });

  const onSubmit = (data: any) => {
    const payload = { ...data };
    if (!payload.imageUrl) delete payload.imageUrl;
    if (!payload.linkProductId) delete payload.linkProductId;

    createPromotion.mutate({ data: payload }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetPromotionsQueryKey() });
        toast({ title: "Promotion created" });
        setIsOpen(false);
        form.reset();
      }
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this promotion?")) {
      deletePromotion.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetPromotionsQueryKey() });
          toast({ title: "Promotion deleted" });
        }
      });
    }
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Promotional Banners</h1>
        <Button onClick={() => setIsOpen(true)}><Plus className="w-4 h-4 mr-2" /> Add Banner</Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {promotions?.map(promo => (
          <Card key={promo.id} className="overflow-hidden">
            <div className="h-40 bg-slate-100 relative">
              {promo.imageUrl ? (
                <img src={promo.imageUrl} className="w-full h-full object-cover" alt="" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">No Image</div>
              )}
              {!promo.active && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center font-bold">
                  INACTIVE
                </div>
              )}
            </div>
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg">{promo.title}</h3>
                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive h-8 w-8" onClick={() => handleDelete(promo.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-sm text-slate-600 mb-4">{promo.description || "No description."}</p>
              <div className="text-xs text-slate-500 font-mono">
                {promo.linkProductId ? `Links to Product ID: ${promo.linkProductId}` : "No link"}
              </div>
            </CardContent>
          </Card>
        ))}

        {promotions?.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed text-slate-500">
            No promotional banners active. Add one to show on the homepage.
          </div>
        )}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Promotional Banner</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem><FormLabel>Headline</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Sub-text (Optional)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="imageUrl" render={({ field }) => (
                <FormItem><FormLabel>Image URL</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="linkProductId" render={({ field }) => (
                <FormItem><FormLabel>Link to Product ID (Optional)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="active" render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Active Status</FormLabel>
                    <div className="text-sm text-muted-foreground">Show this banner on the homepage.</div>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )} />
              <div className="flex justify-end pt-4">
                <Button type="submit" disabled={createPromotion.isPending}>Create Banner</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
