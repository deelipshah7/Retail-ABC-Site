import { AdminLayout } from "@/components/layout/AdminLayout";
import { useGetCategories, useCreateCategory, useDeleteCategory, getGetCategoriesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus } from "lucide-react";

export default function AdminCategories() {
  const { data: categories } = useGetCategories();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [newCatName, setNewCatName] = useState("");

  const createCategory = useCreateCategory();
  const deleteCategory = useDeleteCategory();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    createCategory.mutate({ data: { name: newCatName.trim() } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCategoriesQueryKey() });
        setNewCatName("");
        toast({ title: "Category added" });
      }
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure? This will remove the category (products will lose this category).")) {
      deleteCategory.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCategoriesQueryKey() });
          toast({ title: "Category deleted" });
        }
      });
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Categories Management</h1>

        <div className="bg-white p-6 rounded-xl border shadow-sm mb-8">
          <form onSubmit={handleAdd} className="flex gap-4">
            <Input 
              placeholder="New Category Name..." 
              value={newCatName} 
              onChange={e => setNewCatName(e.target.value)} 
              className="max-w-xs"
            />
            <Button type="submit" disabled={createCategory.isPending || !newCatName.trim()}>
              <Plus className="w-4 h-4 mr-2" /> Add Category
            </Button>
          </form>
        </div>

        <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories?.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-mono text-slate-500">{c.id}</TableCell>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(c.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {categories?.length === 0 && (
                <TableRow><TableCell colSpan={3} className="text-center py-8 text-slate-500">No categories found.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </AdminLayout>
  );
}
