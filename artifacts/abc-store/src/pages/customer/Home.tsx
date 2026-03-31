import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { useGetProducts, useGetPromotions, Product, Promotion } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";

export default function Home() {
  const { data: promotionsData, isLoading: isLoadingPromotions } = useGetPromotions();
  const { data: productsData, isLoading: isLoadingProducts } = useGetProducts({ limit: 10 });

  const activePromotions = (promotionsData || []).filter(p => p.active);

  return (
    <CustomerLayout>
      {/* Hero Banners */}
      <section className="container mx-auto px-4 py-8">
        {isLoadingPromotions ? (
          <div className="grid md:grid-cols-2 gap-6">
            <Skeleton className="h-[300px] rounded-3xl" />
            <Skeleton className="h-[300px] rounded-3xl" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {activePromotions.slice(0, 2).map((promo, idx) => (
              <div 
                key={promo.id} 
                className={`relative rounded-3xl overflow-hidden h-[300px] flex items-center p-10 ${idx === 0 ? 'bg-emerald-100 text-emerald-900' : 'bg-orange-100 text-orange-900'}`}
              >
                {promo.imageUrl && (
                  <img 
                    src={promo.imageUrl} 
                    alt={promo.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-20"
                  />
                )}
                <div className="relative z-10 max-w-sm">
                  <h2 className="text-3xl font-black mb-4 leading-tight">{promo.title}</h2>
                  {promo.description && <p className="mb-6 opacity-80 font-medium">{promo.description}</p>}
                  {promo.linkProductId && (
                    <Link href={`/product/${promo.linkProductId}`}>
                      <Button variant={idx === 0 ? 'default' : 'secondary'} className="rounded-full font-bold px-8">
                        Shop Now <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Everyday Essentials</h2>
            <p className="text-slate-500 mt-1">Fresh picks for your daily needs.</p>
          </div>
          <Link href="/search">
            <Button variant="link" className="font-bold text-primary">View All</Button>
          </Link>
        </div>

        {isLoadingProducts ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {[1, 2, 3, 4, 5].map(i => (
              <Skeleton key={i} className="h-[340px] rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {productsData?.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Trust Badges */}
      <section className="bg-slate-50 py-16 border-t border-slate-100">
        <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="w-16 h-16 bg-white shadow-sm rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">🥬</div>
            <h3 className="font-bold text-slate-900">100% Fresh</h3>
            <p className="text-sm text-slate-500 mt-2">Quality guaranteed</p>
          </div>
          <div>
            <div className="w-16 h-16 bg-white shadow-sm rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">🚚</div>
            <h3 className="font-bold text-slate-900">Fast Delivery</h3>
            <p className="text-sm text-slate-500 mt-2">Same day available</p>
          </div>
          <div>
            <div className="w-16 h-16 bg-white shadow-sm rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">🛡️</div>
            <h3 className="font-bold text-slate-900">Secure Payment</h3>
            <p className="text-sm text-slate-500 mt-2">100% protected</p>
          </div>
          <div>
            <div className="w-16 h-16 bg-white shadow-sm rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">💬</div>
            <h3 className="font-bold text-slate-900">24/7 Support</h3>
            <p className="text-sm text-slate-500 mt-2">Always here for you</p>
          </div>
        </div>
      </section>
    </CustomerLayout>
  );
}
