import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingCart, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  User, 
  Phone, 
  CreditCard,
  CheckCircle2,
  X
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  sellingPrice: number;
  buyingPrice: number;
  stock: number;
  sku: string;
}

interface CartItem extends Product {
  quantity: number;
}

export default function Sales() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const totalAmount = cart.reduce((acc, item) => acc + (item.sellingPrice * item.quantity), 0);
  const totalProfit = cart.reduce((acc, item) => acc + ((item.sellingPrice - item.buyingPrice) * item.quantity), 0);

  const handleCheckout = async () => {
    if (cart.length === 0 || !customerPhone) {
      alert('Please add items and customer phone');
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        items: cart.map(item => ({
          productId: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.sellingPrice
        })),
        customerName: customerName || 'Walk-in Customer',
        customerPhone,
        totalAmount,
        totalProfit
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });

      if (res.ok) {
        setIsSuccessModalOpen(true);
        setCart([]);
        setCustomerName('');
        setCustomerPhone('');
        fetchProducts(); // Refresh stock
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  ).slice(0, 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12">
      <div className="lg:col-span-2 space-y-8">
        <header>
          <h2 className="text-3xl font-serif italic text-white tracking-tight">Point of Sale</h2>
          <p className="text-white/40 text-xs text-sm uppercase tracking-widest font-bold">Checkout Terminal</p>
        </header>

        {/* Product Search */}
        <div className="space-y-4">
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={18} />
            <input
              type="text"
              placeholder="Query product name or SKU reference..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#111111] border border-white/10 text-white rounded-full py-4 pl-14 pr-6 focus:outline-none focus:border-white/30 transition-all text-sm tracking-wide"
            />
          </div>

          {search && (
            <div className="bg-[#111111] border border-white/10 rounded-2xl p-2 space-y-1 shadow-2xl relative z-10">
              {filteredProducts.map(p => (
                <button
                  key={p.id}
                  onClick={() => {
                    addToCart(p);
                    setSearch('');
                  }}
                  disabled={p.stock <= 0}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/[0.03] rounded-xl transition-all group disabled:opacity-20 disabled:cursor-not-allowed"
                >
                  <div className="flex flex-col items-start">
                    <span className="text-white text-sm font-medium group-hover:translate-x-1 transition-transform">{p.name}</span>
                    <span className="text-[10px] text-white/30 font-mono tracking-widest uppercase">{p.sku}</span>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="text-white/30 text-[10px] uppercase font-bold tracking-widest">{p.stock} AVLB</span>
                    <span className="text-white font-bold text-sm">
                      ${p.sellingPrice}
                    </span>
                    <Plus size={16} className="text-white/20 group-hover:text-white transition-colors" />
                  </div>
                </button>
              ))}
              {filteredProducts.length === 0 && (
                <div className="p-12 text-center text-white/20 italic text-xs uppercase tracking-widest">No matching inventory</div>
              )}
            </div>
          )}
        </div>

        {/* Cart */}
        <div className="bg-[#111111] border border-white/10 rounded-2xl overflow-hidden min-h-[400px] shadow-2xl">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-xs font-bold text-white uppercase tracking-[0.2em]">Active Manifest</h3>
            <span className="text-[9px] px-2 py-0.5 bg-white/5 border border-white/10 text-white/40 rounded-full font-bold uppercase tracking-widest">
              {cart.length} LINE ITEMS
            </span>
          </div>
          
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-40 opacity-20">
              <ShoppingCart size={40} strokeWidth={1} className="mb-4" />
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold">Awaiting Selection</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {cart.map(item => (
                <div key={item.id} className="p-6 flex items-center justify-between group">
                  <div className="flex-1">
                    <h4 className="text-white text-sm font-medium">{item.name}</h4>
                    <p className="text-[10px] text-white/30 uppercase tracking-[0.1em] font-mono">{item.sku}</p>
                    <p className="text-[10px] text-white/40 mt-1 font-mono">${item.sellingPrice} per unit</p>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="flex items-center bg-white/5 border border-white/10 rounded-full px-1">
                      <button onClick={() => updateQuantity(item.id, -1)} className="p-2 text-white/20 hover:text-white transition-colors">
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center text-white text-xs font-bold">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, 1)} className="p-2 text-white/20 hover:text-white transition-colors">
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="text-right w-24">
                      <p className="text-white text-sm font-bold font-serif italic">${(item.sellingPrice * item.quantity).toLocaleString()}</p>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="p-2 text-white/10 hover:text-red-400 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Checkout Sidebar */}
      <div className="space-y-6">
        <div className="bg-[#111111] border border-white/10 rounded-2xl p-8 h-fit sticky top-8 shadow-2xl">
          <h3 className="text-xs font-bold text-white uppercase tracking-[0.3em] mb-10">Verification</h3>
          
          <div className="space-y-8 mb-10">
            <div className="space-y-6">
              <div className="relative group">
                <User className="absolute left-0 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={16} />
                <input
                  type="text"
                  placeholder="NOM DE CLIENTEL"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-transparent border-b border-white/10 text-white py-3 pl-8 pr-2 focus:outline-none focus:border-white transition-all text-[10px] uppercase tracking-widest font-bold"
                />
              </div>
              <div className="relative group">
                <Phone className="absolute left-0 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={16} />
                <input
                  type="text"
                  placeholder="CONTACT RECORD [REQ]"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full bg-transparent border-b border-white/10 text-white py-3 pl-8 pr-2 focus:outline-none focus:border-white transition-all text-[10px] uppercase tracking-widest font-bold"
                  required
                />
              </div>
            </div>

            <div className="space-y-4 pt-8 border-t border-white/5">
              <div className="flex justify-between text-white/30 text-[10px] uppercase font-bold tracking-widest">
                <span>Gross Value</span>
                <span>${totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center pt-4 mt-4 border-t border-white/10">
                <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-white/40">Settlement</span>
                <span className="text-3xl font-serif italic text-white">${totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                 <div className="px-2 py-0.5 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                    <span className="text-[9px] text-emerald-500 uppercase font-bold tracking-widest">Est. Capture: +${totalProfit.toLocaleString()}</span>
                 </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={loading || cart.length === 0 || !customerPhone}
            className="w-full bg-white text-black font-bold py-4 rounded-lg flex items-center justify-center gap-3 hover:bg-white/90 transition-all active:scale-95 disabled:bg-white/5 disabled:text-white/10 disabled:active:scale-100 uppercase text-[10px] tracking-[0.2em] shadow-xl shadow-white/5"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <CreditCard size={14} />
                <span>Authorize Transaction</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {isSuccessModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSuccessModalOpen(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-[#0A0A0A] border border-white/10 p-16 rounded-[2.5rem] flex flex-col items-center text-center shadow-2xl"
            >
              <div className="w-20 h-20 bg-white/5 border border-white/10 text-white rounded-full flex items-center justify-center mb-10">
                <CheckCircle2 size={32} strokeWidth={1.5} />
              </div>
              <h3 className="text-3xl font-serif italic text-white mb-4">Transaction Success</h3>
              <p className="text-white/30 mb-10 max-w-xs text-xs uppercase tracking-[0.2em] font-bold">Ledger updated and inventory modified.</p>
              <button 
                onClick={() => setIsSuccessModalOpen(false)}
                className="w-full bg-white text-black font-bold py-4 px-16 rounded-lg hover:bg-white/90 transition-all uppercase tracking-[0.2em] text-[10px]"
              >
                Return to Terminal
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
