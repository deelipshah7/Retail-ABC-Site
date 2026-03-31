export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 py-12 mt-auto">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-xl font-black text-white mb-4">ABC</h3>
          <p className="text-sm text-slate-400">
            Fresh food, everyday low prices. Your friendly neighborhood supermarket.
          </p>
        </div>
        <div>
          <h4 className="text-white font-medium mb-4">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-white transition-colors">Specials</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Fruit & Veg</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Meat & Seafood</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Bakery</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-medium mb-4">Help</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="/profile" className="hover:text-white transition-colors">FAQ</a></li>
            <li><a href="/profile" className="hover:text-white transition-colors">Contact Us</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Store Locator</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-medium mb-4">Legal</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Terms of Use</a></li>
          </ul>
        </div>
      </div>
      <div className="container mx-auto px-4 mt-12 pt-8 border-t border-slate-800 text-sm text-slate-500 text-center">
        © {new Date().getFullYear()} ABC Retailer. All rights reserved.
      </div>
    </footer>
  );
}
