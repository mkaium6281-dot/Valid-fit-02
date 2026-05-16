import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Search, 
  Phone, 
  Calendar, 
  Hash, 
  DollarSign, 
  ArrowUpRight,
  User as UserIcon,
  ShoppingBag,
  Clock,
  History
} from 'lucide-react';

interface Customer {
  phone: string;
  name: string;
  totalSpending: number;
  totalOrders: number;
  lastPurchaseDate: string;
  orders?: any[];
}

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await fetch('/api/customers');
      const data = await res.json();
      setCustomers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const lookupCustomer = async (phone: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/customers/search?phone=${phone}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedCustomer(data);
      } else {
        setSelectedCustomer(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    lookupCustomer(search);
  };

  return (
    <div className="space-y-8 pb-12">
      <header>
        <h2 className="text-3xl font-serif italic text-white tracking-tight">Clientele Ledger</h2>
        <p className="text-white/40 text-xs">Lifetime value tracking and historical archiving.</p>
      </header>

      {/* Lookup Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <form onSubmit={handleSearch} className="flex-1 flex gap-3">
          <div className="flex-1 relative group">
            <Phone className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={18} />
            <input
              type="text"
              placeholder="Query record by contact number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#111111] border border-white/10 text-white rounded-full py-3.5 pl-14 pr-4 focus:outline-none focus:border-white/30 transition-all text-xs font-bold tracking-widest"
            />
          </div>
          <button 
            type="submit"
            className="bg-white text-black px-10 py-3.5 rounded-full font-bold text-[10px] uppercase tracking-[0.2em] hover:bg-white/90 transition-all active:scale-95 shadow-xl shadow-white/5"
          >
            Lookup
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Customer Details & History */}
        <div className="lg:col-span-2 space-y-8">
          {selectedCustomer ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="bg-[#111111] border border-white/10 rounded-[2rem] p-10 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-80 h-80 bg-white/[0.02] blur-3xl rounded-full -mr-40 -mt-40 mix-blend-overlay" />
                
                <div className="flex items-start justify-between relative">
                  <div className="flex items-center gap-8">
                    <div className="w-20 h-20 bg-white/5 border border-white/5 rounded-full flex items-center justify-center text-white/40">
                      <UserIcon size={32} strokeWidth={1} />
                    </div>
                    <div>
                      <h3 className="text-3xl font-serif italic text-white tracking-tight">{selectedCustomer.name}</h3>
                      <p className="text-white/30 text-[10px] uppercase font-bold tracking-[0.2em] flex items-center gap-2 mt-2">
                        <Phone size={10} className="text-white/20" /> {selectedCustomer.phone}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] text-white/20 uppercase font-bold tracking-[0.3em] mb-1">Terminal Access</p>
                    <p className="text-white/40 text-[10px] font-mono">{new Date(selectedCustomer.lastPurchaseDate).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6 mt-12">
                  <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-colors">
                    <History size={14} className="text-white/20 mb-4" />
                    <p className="text-3xl font-serif italic text-white leading-none">{selectedCustomer.totalOrders}</p>
                    <p className="text-[9px] text-white/30 uppercase tracking-[0.2em] font-bold mt-3">Order Frequency</p>
                  </div>
                  <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-colors">
                    <DollarSign size={14} className="text-emerald-500/40 mb-4" />
                    <p className="text-3xl font-serif italic text-white leading-none">${selectedCustomer.totalSpending.toLocaleString()}</p>
                    <p className="text-[9px] text-white/30 uppercase tracking-[0.2em] font-bold mt-3">Gross Retention</p>
                  </div>
                  <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-colors">
                    <ShoppingBag size={14} className="text-white/20 mb-4" />
                    <p className="text-3xl font-serif italic text-white leading-none">${(selectedCustomer.totalSpending / selectedCustomer.totalOrders || 0).toFixed(0)}</p>
                    <p className="text-[9px] text-white/30 uppercase tracking-[0.2em] font-bold mt-3">Average Yield</p>
                  </div>
                </div>
              </div>

              {/* Purchase History Table */}
              <div className="bg-[#111111] border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl">
                <div className="p-8 border-b border-white/5 flex items-center gap-3">
                  <Clock size={14} className="text-white/30" />
                  <h4 className="text-[10px] uppercase font-bold tracking-[0.3em] text-white/50">Historical Log</h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-white/20 text-[9px] uppercase tracking-[0.3em] border-b border-white/5">
                        <th className="px-8 py-5 font-normal">Reference</th>
                        <th className="px-8 py-5 font-normal">Manifest</th>
                        <th className="px-8 py-5 font-normal">Settlement</th>
                        <th className="px-8 py-5 font-normal">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-medium">
                      {(selectedCustomer.orders || []).slice().reverse().map((order: any) => (
                        <tr key={order.id} className="text-[11px] hover:bg-white/[0.02] transition-colors group">
                          <td className="px-8 py-5 font-mono text-white/30">{order.id}</td>
                          <td className="px-8 py-5 text-white/60">
                             {order.items.map((it: any) => it.name).join(', ')}
                          </td>
                          <td className="px-8 py-5 text-white font-serif italic font-light">${order.totalAmount}</td>
                          <td className="px-8 py-5 text-white/20">{new Date(order.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                      {(!selectedCustomer.orders || selectedCustomer.orders.length === 0) && (
                        <tr>
                          <td colSpan={4} className="px-8 py-20 text-center text-white/10 italic text-[10px] uppercase tracking-[0.2em]">No transactions archived</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-[450px] border border-dashed border-white/10 rounded-[2rem] flex flex-col items-center justify-center text-white/20 group hover:border-white/20 transition-all">
              <Search size={40} strokeWidth={1} className="mb-6 opacity-50 group-hover:scale-110 transition-transform" />
              <p className="font-serif italic text-xl text-white/40">Archive Selection Required</p>
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold mt-2">Enter validation key for record retrieval</p>
            </div>
          )}
        </div>

        {/* Recent Customers List */}
        <div className="bg-[#111111] border border-white/10 rounded-[2rem] overflow-hidden flex flex-col h-fit sticky top-8 shadow-2xl">
           <div className="p-8 border-b border-white/5">
             <h4 className="text-[10px] uppercase font-bold tracking-[0.3em] text-white/50">Primary Accounts</h4>
             <p className="text-[9px] text-white/20 uppercase tracking-widest mt-1 font-bold">Priority Ranking</p>
           </div>
           <div className="divide-y divide-white/5 overflow-y-auto max-h-[600px]">
             {customers.sort((a, b) => b.totalSpending - a.totalSpending).map(customer => (
               <button 
                 key={customer.phone}
                 onClick={() => {
                    setSearch(customer.phone);
                    lookupCustomer(customer.phone);
                 }}
                 className="w-full px-8 py-6 text-left hover:bg-white/[0.03] transition-all group flex items-center justify-between"
               >
                 <div>
                   <h5 className="text-white text-xs font-semibold group-hover:text-white transition-colors">{customer.name}</h5>
                   <p className="text-[9px] text-white/30 font-mono mt-1 font-bold uppercase tracking-widest">{customer.phone}</p>
                 </div>
                 <div className="text-right">
                   <p className="text-xs font-serif italic text-white font-light">${customer.totalSpending.toLocaleString()}</p>
                   <p className="text-[9px] text-white/20 uppercase tracking-widest font-bold mt-1">{customer.totalOrders} TX</p>
                 </div>
               </button>
             ))}
             {customers.length === 0 && (
                <div className="p-16 text-center text-white/10 italic text-[10px] uppercase tracking-[0.2em] font-bold">Catalogue Null</div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
}
