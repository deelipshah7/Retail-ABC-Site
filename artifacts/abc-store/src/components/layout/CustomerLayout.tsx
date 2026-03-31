import { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CartPanel } from "../cart/CartPanel";

export function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
      <CartPanel />
    </div>
  );
}
