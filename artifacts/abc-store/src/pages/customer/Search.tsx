import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { useGetProducts, useGetCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product/ProductCard";
import { useSearch } from "wouter";
import { useMemo, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function SearchPage() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const q = params.get("q") || "";
  const initialCategory = params.get("category");
  
  const [selectedCategory, setSelectedCategory] = useState<number | null>(initialCategory ? Number(initialCategory) : null);

  const { data: categoriesData } = useGetCategories();
  const { data: productsData, isLoading } = useGetProducts({ 
    search: q,
    categoryId: selectedCategory || undefined,
    limit: 50 // fetch a good chunk
  });

  return (
    <CustomerLayout>
      <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 shrink-0">
          <div className="bg-white p-6 rounded-2xl border sticky top-24">
            <h2 className="font-bold text-lg mb-4">Categories</h2>
            <div className="space-y-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedCategory === null ? 'bg-primary/10 text-primary font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                All Categories
              </button>
              {categoriesData?.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedCategory === cat.id ? 'bg-primary/10 text-primary font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          <div className="mb-6">
            <h1 className="text-3xl font-black tracking-tight text-slate-900">
              {q ? `Search results for "${q}"` : 'All Products'}
            </h1>
            <p className="text-slate-500 mt-2">
              {productsData ? `Showing ${productsData.products.length} products` : 'Loading...'}
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
                <Skeleton key={i} className="h-[340px] rounded-2xl" />
              ))}
            </div>
          ) : productsData?.products.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
              <h3 className="text-xl font-bold text-slate-900 mb-2">No products found</h3>
              <p className="text-slate-500">Try adjusting your search or filters.</p>
              <Button 
                variant="outline" 
                className="mt-6"
                onClick={() => {
                  setSelectedCategory(null);
                  window.history.pushState({}, '', '/search');
                }}
              >
                Clear all filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {productsData?.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </CustomerLayout>
  );
}
