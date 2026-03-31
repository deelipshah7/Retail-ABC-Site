import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  useLoginUser, useRegisterUser, useUpdateProfile, 
  useSubmitFeedback, useSubmitReport, useGetFaq 
} from "@workspace/api-client-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { LogOut, User, Shield, HelpCircle, MessageSquare, AlertTriangle } from "lucide-react";
import { useLocation } from "wouter";

// Schemas
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1, "Password required") });
const registerSchema = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(6), phone: z.string().optional() });
const updateProfileSchema = z.object({ name: z.string().min(2), phone: z.string().optional() });
const updateCredentialsSchema = z.object({ currentPassword: z.string().min(1, "Current password required"), newPassword: z.string().min(6) });
const feedbackSchema = z.object({ message: z.string().min(10), rating: z.number().min(1).max(5) });
const reportSchema = z.object({ subject: z.string().min(3), message: z.string().min(10) });

export default function Profile() {
  const { user, login, logout } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const loginUser = useLoginUser();
  const registerUser = useRegisterUser();
  const updateProfile = useUpdateProfile();
  const submitFeedback = useSubmitFeedback();
  const submitReport = useSubmitReport();

  const { data: faqs } = useGetFaq({ query: { enabled: !!user } });

  // Forms
  const loginForm = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });
  const registerForm = useForm({ resolver: zodResolver(registerSchema), defaultValues: { name: "", email: "", password: "", phone: "" } });
  const profileForm = useForm({ resolver: zodResolver(updateProfileSchema), defaultValues: { name: user?.name || "", phone: user?.phone || "" } });
  const credsForm = useForm({ resolver: zodResolver(updateCredentialsSchema), defaultValues: { currentPassword: "", newPassword: "" } });
  const feedbackForm = useForm({ resolver: zodResolver(feedbackSchema), defaultValues: { message: "", rating: 5 } });
  const reportForm = useForm({ resolver: zodResolver(reportSchema), defaultValues: { subject: "", message: "" } });

  const onLogin = (data: any) => {
    loginUser.mutate({ data }, {
      onSuccess: (res) => {
        login(res.user, res.token);
        toast({ title: "Welcome back!", description: "You have successfully logged in." });
      },
      onError: (err: any) => toast({ title: "Login failed", description: err.message, variant: "destructive" })
    });
  };

  const onRegister = (data: any) => {
    registerUser.mutate({ data }, {
      onSuccess: (res) => {
        login(res.user, res.token);
        toast({ title: "Welcome to ABC!", description: "Your account has been created." });
      },
      onError: (err: any) => toast({ title: "Registration failed", description: err.message, variant: "destructive" })
    });
  };

  const onUpdateProfile = (data: any) => {
    updateProfile.mutate({ data }, {
      onSuccess: (updatedUser) => {
        login(updatedUser, localStorage.getItem("abc_auth_token")!);
        toast({ title: "Profile updated", description: "Your details have been saved." });
      },
      onError: (err: any) => toast({ title: "Update failed", description: err.message, variant: "destructive" })
    });
  };

  const onUpdateCreds = (data: any) => {
    updateProfile.mutate({ data }, {
      onSuccess: (updatedUser) => {
        login(updatedUser, localStorage.getItem("abc_auth_token")!);
        toast({ title: "Credentials updated", description: "Your password has been changed." });
        credsForm.reset();
      },
      onError: (err: any) => toast({ title: "Update failed", description: err.message, variant: "destructive" })
    });
  };

  const onSubmitFeedback = (data: any) => {
    submitFeedback.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Feedback submitted", description: "Thank you for your feedback!" });
        feedbackForm.reset();
      },
      onError: (err: any) => toast({ title: "Submission failed", description: err.message, variant: "destructive" })
    });
  };

  const onSubmitReport = (data: any) => {
    submitReport.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Report submitted", description: "We will look into this shortly." });
        reportForm.reset();
      },
      onError: (err: any) => toast({ title: "Submission failed", description: err.message, variant: "destructive" })
    });
  };

  if (!user) {
    return (
      <CustomerLayout>
        <div className="container mx-auto px-4 py-20 max-w-md">
          <h1 className="text-3xl font-black text-center mb-8">My Account</h1>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login">
              <div className="bg-white p-6 rounded-2xl border shadow-sm">
                <Form {...loginForm}>
                  <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                    <FormField control={loginForm.control} name="email" render={({ field }) => (
                      <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={loginForm.control} name="password" render={({ field }) => (
                      <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <Button type="submit" className="w-full h-12 mt-4" disabled={loginUser.isPending}>
                      {loginUser.isPending ? "Logging in..." : "Login"}
                    </Button>
                  </form>
                </Form>
              </div>
            </TabsContent>

            <TabsContent value="register">
              <div className="bg-white p-6 rounded-2xl border shadow-sm">
                <Form {...registerForm}>
                  <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                    <FormField control={registerForm.control} name="name" render={({ field }) => (
                      <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={registerForm.control} name="email" render={({ field }) => (
                      <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={registerForm.control} name="phone" render={({ field }) => (
                      <FormItem><FormLabel>Phone (Optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={registerForm.control} name="password" render={({ field }) => (
                      <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <Button type="submit" className="w-full h-12 mt-4" disabled={registerUser.isPending}>
                      {registerUser.isPending ? "Creating account..." : "Create Account"}
                    </Button>
                  </form>
                </Form>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="container mx-auto px-4 py-12 flex flex-col md:flex-row gap-8 items-start">
        {/* Sidebar */}
        <div className="w-full md:w-64 bg-white rounded-2xl border shadow-sm p-6 shrink-0">
          <div className="flex items-center gap-4 mb-6 pb-6 border-b">
            <div className="w-12 h-12 bg-primary/10 text-primary font-bold rounded-full flex items-center justify-center text-xl">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-bold text-slate-900">{user.name}</h2>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
          
          <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => {
            logout();
            setLocation("/");
          }}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>

          {user.role === "admin" && (
            <Button variant="outline" className="w-full justify-start mt-4" onClick={() => setLocation("/admin")}>
              <Shield className="w-4 h-4 mr-2" />
              Admin Panel
            </Button>
          )}
        </div>

        {/* Content Tabs */}
        <div className="flex-1 bg-white rounded-2xl border shadow-sm w-full p-6">
          <Tabs defaultValue="details">
            <TabsList className="mb-8 w-full flex overflow-x-auto justify-start border-b rounded-none bg-transparent p-0">
              <TabsTrigger value="details" className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 py-2">
                <User className="w-4 h-4 mr-2" /> My Details
              </TabsTrigger>
              <TabsTrigger value="creds" className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 py-2">
                <Shield className="w-4 h-4 mr-2" /> Credentials
              </TabsTrigger>
              <TabsTrigger value="faq" className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 py-2">
                <HelpCircle className="w-4 h-4 mr-2" /> FAQ
              </TabsTrigger>
              <TabsTrigger value="feedback" className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 py-2">
                <MessageSquare className="w-4 h-4 mr-2" /> Feedback
              </TabsTrigger>
              <TabsTrigger value="report" className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 py-2 text-orange-600">
                <AlertTriangle className="w-4 h-4 mr-2" /> Report Issue
              </TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="max-w-md">
              <Form {...profileForm}>
                <form onSubmit={profileForm.handleSubmit(onUpdateProfile)} className="space-y-4">
                  <FormField control={profileForm.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormItem><FormLabel>Email</FormLabel><FormControl><Input value={user.email} disabled className="bg-slate-50" /></FormControl></FormItem>
                  <FormField control={profileForm.control} name="phone" render={({ field }) => (
                    <FormItem><FormLabel>Phone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <Button type="submit" disabled={updateProfile.isPending}>Save Changes</Button>
                </form>
              </Form>
            </TabsContent>

            <TabsContent value="creds" className="max-w-md">
              <Form {...credsForm}>
                <form onSubmit={credsForm.handleSubmit(onUpdateCreds)} className="space-y-4">
                  <FormField control={credsForm.control} name="currentPassword" render={({ field }) => (
                    <FormItem><FormLabel>Current Password</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={credsForm.control} name="newPassword" render={({ field }) => (
                    <FormItem><FormLabel>New Password</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <Button type="submit" disabled={updateProfile.isPending}>Update Password</Button>
                </form>
              </Form>
            </TabsContent>

            <TabsContent value="faq">
              <h2 className="text-xl font-bold mb-6">Frequently Asked Questions</h2>
              {faqs ? (
                <Accordion type="single" collapsible className="w-full">
                  {faqs.map((faq) => (
                    <AccordionItem key={faq.id} value={`item-${faq.id}`}>
                      <AccordionTrigger className="font-semibold text-left">{faq.question}</AccordionTrigger>
                      <AccordionContent className="text-slate-600 leading-relaxed">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                <p>Loading FAQs...</p>
              )}
            </TabsContent>

            <TabsContent value="feedback" className="max-w-md">
              <h2 className="text-xl font-bold mb-2">We value your feedback</h2>
              <p className="text-slate-500 mb-6 text-sm">Tell us about your experience with ABC Retailer.</p>
              <Form {...feedbackForm}>
                <form onSubmit={feedbackForm.handleSubmit(onSubmitFeedback)} className="space-y-4">
                  <FormField control={feedbackForm.control} name="rating" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rating (1-5)</FormLabel>
                      <FormControl>
                        <Input type="number" min={1} max={5} {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={feedbackForm.control} name="message" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Feedback</FormLabel>
                      <FormControl>
                        <Textarea placeholder="What did you like? What can we improve?" className="min-h-[120px]" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <Button type="submit" disabled={submitFeedback.isPending}>Submit Feedback</Button>
                </form>
              </Form>
            </TabsContent>

            <TabsContent value="report" className="max-w-md">
              <h2 className="text-xl font-bold mb-2 text-orange-600">Report an Issue</h2>
              <p className="text-slate-500 mb-6 text-sm">Found a bug or had a problem with an order? Let us know.</p>
              <Form {...reportForm}>
                <form onSubmit={reportForm.handleSubmit(onSubmitReport)} className="space-y-4">
                  <FormField control={reportForm.control} name="subject" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <FormControl><Input placeholder="E.g., Order #123 missing item" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={reportForm.control} name="message" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Details</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Please provide as much detail as possible..." className="min-h-[120px]" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <Button type="submit" variant="secondary" className="bg-orange-100 text-orange-800 hover:bg-orange-200" disabled={submitReport.isPending}>
                    Submit Report
                  </Button>
                </form>
              </Form>
            </TabsContent>

          </Tabs>
        </div>
      </div>
    </CustomerLayout>
  );
}
