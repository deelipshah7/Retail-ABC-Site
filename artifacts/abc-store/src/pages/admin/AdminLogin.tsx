import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useAdminLogin } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Shield } from "lucide-react";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password required")
});

export default function AdminLogin() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const adminLogin = useAdminLogin();

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" }
  });

  const onSubmit = (data: any) => {
    adminLogin.mutate({ data }, {
      onSuccess: (res) => {
        login(res.user, res.token);
        toast({ title: "Admin Authenticated", description: "Welcome to the control panel." });
        setLocation("/admin");
      },
      onError: (err: any) => {
        toast({ title: "Access Denied", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-6 mx-auto">
          <Shield className="w-8 h-8 text-slate-800" />
        </div>
        <h1 className="text-2xl font-black text-center mb-2 text-slate-900">Admin Portal</h1>
        <p className="text-center text-slate-500 mb-8 text-sm">Sign in to manage the ABC platform.</p>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField control={form.control} name="email" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-700">Admin Email</FormLabel>
                <FormControl><Input type="email" placeholder="admin@abc.com" {...field} className="bg-slate-50 border-slate-200" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="password" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-700">Password</FormLabel>
                <FormControl><Input type="password" {...field} className="bg-slate-50 border-slate-200" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <Button type="submit" className="w-full h-12 mt-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl" disabled={adminLogin.isPending}>
              {adminLogin.isPending ? "Authenticating..." : "Sign In to Console"}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
