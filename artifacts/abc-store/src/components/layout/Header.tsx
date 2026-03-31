import { Link, useLocation } from "wouter";
import { Search, ShoppingCart, User as UserIcon } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

export function Header() {
  const [query, setQuery] = useState("");
  const [, setLocation] = useLocation();
  const { totalItems, openPanel } = useCart();
  const { user } = useAuth();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setLocation(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-border shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-primary">
          <span className="text-2xl font-black tracking-tight">ABC</span>
        </Link>

        {/* Search Bar */}
        <div className="flex-1 max-w-xl hidden sm:block">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              placeholder="Search products..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-10 pl-4 pr-10 rounded-full border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-primary transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>
          </form>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Mobile search toggle could go here, but omitted for simplicity */}
          <Link href="/profile" className="p-2 text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 rounded-full hover:bg-muted">
            <UserIcon className="w-5 h-5" />
            <span className="hidden md:inline text-sm font-medium">
              {user ? user.name.split(' ')[0] : "Profile"}
            </span>
          </Link>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={openPanel}
            className="relative rounded-full text-muted-foreground hover:text-primary hover:bg-muted"
          >
            <ShoppingCart className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                {totalItems}
              </span>
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
