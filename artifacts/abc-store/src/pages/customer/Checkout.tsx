import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useGetLastAddress, useCreateOrder, getGetLastAddressQueryKey } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, MapPin, ShoppingBag } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const checkoutSchema = z.object({
  deliveryAddress: z.string().min(5, "Address is required"),
  deliveryCity: z.string().min(2, "City is required"),
  deliveryState: z.string().min(2, "State is required"),
  deliveryPostcode: z.string().min(4, "Postcode is required"),
  cardName: z.string().min(2, "Name on card is required"),
  cardNumber: z.string().regex(/^\d{16}$/, "Card number must be exactly 16 digits"),
  cardCvc: z.string().regex(/^\d{3}$/, "CVC must be exactly 3 digits"),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

export default function Checkout() {
  const { items, totalPrice, clearCart } = useCart();
  const { user, token } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [orderComplete, setOrderComplete] = useState(false);

  // Address pre-fill only if logged in
  const { data: lastAddress } = useGetLastAddress({
    query: { enabled: !!token, queryKey: getGetLastAddressQueryKey() }
  });

  const createOrder = useCreateOrder();

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      deliveryAddress: "",
      deliveryCity: "",
      deliveryState: "",
      deliveryPostcode: "",
      cardName: "",
      cardNumber: "",
      cardCvc: "",
    }
  });

  useEffect(() => {
    if (lastAddress) {
      if (lastAddress.address) form.setValue("deliveryAddress", lastAddress.address);
      if (lastAddress.city) form.setValue("deliveryCity", lastAddress.city);
      if (lastAddress.state) form.setValue("deliveryState", lastAddress.state);
      if (lastAddress.postcode) form.setValue("deliveryPostcode", lastAddress.postcode);
    }
  }, [lastAddress, form]);

  if (items.length === 0 && !orderComplete) {
    return (
      <CustomerLayout>
        <div className="container mx-auto px-4 py-20 text-center max-w-md">
          <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-400">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-black mb-4">Your cart is empty</h1>
          <p className="text-slate-500 mb-8">Add some fresh items to your cart before checking out.</p>
          <Link href="/">
            <Button size="lg" className="w-full rounded-xl">Start Shopping</Button>
          </Link>
        </div>
      </CustomerLayout>
    );
  }

  if (orderComplete) {
    return (
      <CustomerLayout>
        <div className="container mx-auto px-4 py-20 text-center max-w-lg">
          <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-600">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">Order Confirmed!</h1>
          <p className="text-lg text-slate-500 mb-8">
            Thank you for shopping with ABC. Your fresh groceries are being prepared.
          </p>
          <Link href="/">
            <Button size="lg" className="w-full rounded-xl h-14 text-lg">Return to Homepage</Button>
          </Link>
        </div>
      </CustomerLayout>
    );
  }

  const onSubmit = (data: CheckoutValues) => {
    createOrder.mutate({
      data: {
        ...data,
        items: items.map(item => ({
          productId: item.product.id,
          quantity: item.quantity
        }))
      }
    }, {
      onSuccess: () => {
        clearCart();
        setOrderComplete(true);
      },
      onError: (err: any) => {
        toast({
          title: "Order Failed",
          description: err.message || "An error occurred while processing your order.",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <CustomerLayout>
      <div className="bg-slate-50 min-h-screen py-12">
        <div className="container mx-auto px-4 max-w-5xl">
          <h1 className="text-3xl font-black text-slate-900 mb-8 tracking-tight">Checkout</h1>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Form Section */}
            <div className="md:col-span-2 space-y-6">
              {!user && (
                <div className="bg-primary/10 border-primary/20 text-primary-foreground border p-4 rounded-2xl flex items-center justify-between">
                  <p className="text-sm font-medium text-primary">Log in to save your details for next time!</p>
                  <Link href="/profile">
                    <Button variant="outline" size="sm" className="bg-white">Log in</Button>
                  </Link>
                </div>
              )}

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  {/* Delivery Details */}
                  <div className="bg-white p-6 md:p-8 rounded-3xl border shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-primary/10 rounded-full text-primary">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <h2 className="text-xl font-bold">Delivery Address</h2>
                    </div>
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="deliveryAddress"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Street Address</FormLabel>
                            <FormControl>
                              <Input placeholder="123 Main St" {...field} className="bg-slate-50" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="deliveryCity"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Suburb / City</FormLabel>
                              <FormControl>
                                <Input placeholder="Sydney" {...field} className="bg-slate-50" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="deliveryState"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>State</FormLabel>
                                <FormControl>
                                  <Input placeholder="NSW" {...field} className="bg-slate-50" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="deliveryPostcode"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Postcode</FormLabel>
                                <FormControl>
                                  <Input placeholder="2000" {...field} className="bg-slate-50" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Details */}
                  <div className="bg-white p-6 md:p-8 rounded-3xl border shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-primary/10 rounded-full text-primary">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <h2 className="text-xl font-bold">Payment Method</h2>
                    </div>
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="cardName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Name on Card</FormLabel>
                            <FormControl>
                              <Input placeholder="John Doe" {...field} className="bg-slate-50" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="cardNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Card Number</FormLabel>
                            <FormControl>
                              <Input placeholder="1234567890123456" maxLength={16} {...field} className="bg-slate-50 font-mono tracking-widest" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="w-1/3">
                        <FormField
                          control={form.control}
                          name="cardCvc"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>CVC</FormLabel>
                              <FormControl>
                                <Input type="password" placeholder="123" maxLength={3} {...field} className="bg-slate-50 font-mono tracking-widest text-center" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    size="lg" 
                    className="w-full h-14 text-lg rounded-2xl font-bold shadow-lg"
                    disabled={createOrder.isPending}
                  >
                    {createOrder.isPending ? "Processing..." : `Place Order - $${totalPrice.toFixed(2)}`}
                  </Button>
                </form>
              </Form>
            </div>

            {/* Order Summary */}
            <div className="md:col-span-1">
              <div className="bg-white p-6 rounded-3xl border shadow-sm sticky top-24">
                <h2 className="text-xl font-bold mb-6">Order Summary</h2>
                <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
                  {items.map(item => (
                    <div key={item.product.id} className="flex gap-4 items-start">
                      <div className="w-16 h-16 bg-slate-50 rounded-lg border flex-shrink-0 p-1">
                        {item.product.imageUrl && <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-contain mix-blend-multiply" />}
                      </div>
                      <div className="flex-1 text-sm">
                        <h4 className="font-medium line-clamp-2">{item.product.name}</h4>
                        <div className="text-slate-500 mt-1">Qty: {item.quantity}</div>
                      </div>
                      <div className="font-bold text-sm">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-4 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="font-medium">${totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Delivery</span>
                    <span className="font-medium text-emerald-600">Free</span>
                  </div>
                  <div className="flex justify-between border-t pt-3 text-lg font-bold">
                    <span>Total</span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}
