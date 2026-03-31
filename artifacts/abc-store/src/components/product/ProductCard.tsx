import { Product } from "@workspace/api-client-react";
import { Link } from "wouter";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();

  const isOutOfStock = product.quantity <= 0;

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full">
      <Link href={`/product/${product.id}`} className="block relative aspect-square bg-slate-50 p-6 overflow-hidden">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500" 
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300">No Image</div>
        )}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-slate-900 text-white px-3 py-1 rounded-full text-sm font-bold tracking-wider">Out of Stock</span>
          </div>
        )}
      </Link>
      
      <div className="p-5 flex flex-col flex-1">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-semibold text-slate-900 line-clamp-2 leading-tight group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        {product.categoryName && (
          <p className="text-xs text-slate-500 mt-1">{product.categoryName}</p>
        )}
        
        <div className="mt-auto pt-4 flex items-end justify-between">
          <div className="flex flex-col">
            <span className="text-xl font-bold text-slate-900">${product.price.toFixed(2)}</span>
          </div>
          <Button 
            size="icon" 
            className="rounded-full h-10 w-10 shrink-0" 
            onClick={() => addToCart(product)}
            disabled={isOutOfStock}
          >
            <Plus className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
