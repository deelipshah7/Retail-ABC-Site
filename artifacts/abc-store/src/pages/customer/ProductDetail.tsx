import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { useParams } from "wouter";
import { useGetProduct, useGetProductRecommendations, getGetProductQueryKey, getGetProductRecommendationsQueryKey } from "@workspace/api-client-react";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Minus, Plus, ShoppingCart, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/product/ProductCard";
import { Link } from "wouter";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = Number(id);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  const { data: product, isLoading, isError } = useGetProduct(productId, {
    query: { enabled: !!productId, queryKey: getGetProductQueryKey(productId) }
  });

  const { data: recommendations } = useGetProductRecommendations(productId, {
    query: { enabled: !!productId, queryKey: getGetProductRecommendationsQueryKey(productId) }
  });

  if (isLoading) {
    return (
      <CustomerLayout>
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row gap-12">
            <Skeleton className="w-full md:w-1/2 aspect-square rounded-3xl" />
            <div className="w-full md:w-1/2 space-y-6 pt-8">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-12 w-48" />
            </div>
          </div>
        </div>
      </CustomerLayout>
    );
  }

  if (isError || !product) {
    return (
      <CustomerLayout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold mb-4">Product Not Found</h1>
          <p className="text-slate-500 mb-8">The product you're looking for doesn't exist or has been removed.</p>
          <Link href="/">
            <Button>Return Home</Button>
          </Link>
        </div>
      </CustomerLayout>
    );
  }

  const isOutOfStock = product.quantity <= 0;

  const handleAdd = () => {
    // Adding multiple requires calling addToCart multiple times or updating it.
    // Our CartContext addToCart currently adds 1, so we just loop it for simplicity.
    // Or we modify context to accept amount. Let's loop.
    for(let i=0; i<quantity; i++) {
      addToCart(product);
    }
    setQuantity(1);
  };

  return (
    <CustomerLayout>
      {/* Product Section */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-12 md:py-16 flex flex-col md:flex-row gap-12 lg:gap-24">
          {/* Image */}
          <div className="w-full md:w-1/2 flex justify-center">
            <div className="w-full max-w-lg aspect-square bg-slate-50 rounded-3xl p-8 border flex items-center justify-center relative">
              {product.imageUrl ? (
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="w-full h-full object-contain mix-blend-multiply"
                />
              ) : (
                <span className="text-slate-300 text-xl">No Image Available</span>
              )}
              {isOutOfStock && (
                <div className="absolute top-6 right-6 bg-slate-900 text-white px-4 py-1.5 rounded-full text-sm font-bold tracking-widest uppercase">
                  Out of Stock
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="w-full md:w-1/2 flex flex-col justify-center">
            {product.categoryName && (
              <span className="text-primary font-bold tracking-wide uppercase text-sm mb-2 block">
                {product.categoryName}
              </span>
            )}
            <h1 className="text-4xl lg:text-5xl font-black text-slate-900 leading-tight mb-4">
              {product.name}
            </h1>
            <p className="text-3xl font-bold text-slate-900 mb-6">
              ${product.price.toFixed(2)}
            </p>
            <p className="text-slate-600 text-lg mb-8 max-w-xl leading-relaxed">
              {product.description || "No description available for this product."}
            </p>

            <div className="border-t pt-8 mt-auto">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center bg-slate-50 border rounded-full p-1">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="rounded-full w-12 h-12"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={isOutOfStock}
                  >
                    <Minus className="w-5 h-5" />
                  </Button>
                  <span className="w-12 text-center text-lg font-medium">{quantity}</span>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="rounded-full w-12 h-12"
                    onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                    disabled={isOutOfStock || quantity >= product.quantity}
                  >
                    <Plus className="w-5 h-5" />
                  </Button>
                </div>
                <div className="text-sm text-slate-500">
                  {isOutOfStock ? "0 in stock" : `${product.quantity} available`}
                </div>
              </div>

              <div className="flex gap-4">
                <Button 
                  size="lg" 
                  className="flex-1 h-14 text-lg rounded-2xl font-bold"
                  onClick={handleAdd}
                  disabled={isOutOfStock}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Cart
                </Button>
                {!isOutOfStock && (
                  <Link href="/checkout">
                    <Button size="lg" variant="secondary" className="h-14 px-8 rounded-2xl font-bold" onClick={handleAdd}>
                      Checkout <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      {recommendations && recommendations.length > 0 && (
        <div className="container mx-auto px-4 py-16">
          <h2 className="text-2xl font-black mb-8">You Might Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {recommendations.slice(0, 5).map(rec => (
              <ProductCard key={rec.id} product={rec} />
            ))}
          </div>
        </div>
      )}
    </CustomerLayout>
  );
}
