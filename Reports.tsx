import { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  Calendar,
  ChevronRight,
  TrendingDown,
  Package
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Reports() {
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/orders').then(res => res.json()),
      fetch('/api/products').then(res => res.json())
    ]).then(([ordersData, productsData]) => {
      setOrders(ordersData);
      setProducts(productsData);
      setLoading(false);
    });
  }, []);

  const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0);
  const totalProfit = orders.reduce((acc, o) => acc + o.totalProfit, 0);

  // Group by day for simple chart
  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toLocaleDateString();
    const dayOrders = orders.filter(o => new Date(o.createdAt).toLocaleDateString() === dateStr);
    return {
      name: d.toLocaleDateString('en-US', { weekday: 'short' }),
      revenue: dayOrders.reduce((acc, o) => acc + o.totalAmount, 0),
      profit: dayOrders.reduce((acc, o) => acc + o.totalProfit, 0),
      timestamp: d.getTime()
    };
  }).reverse();

  // Best selling products logic
  const productSalesMap: Record<string, number> = {};
  orders.forEach(o => {
    o.items.forEach((item: any) => {
      productSalesMap[item.name] = (productSalesMap[item.name] || 0) + item.quantity;
    });
  });

  const topProducts = Object.entries(productSalesMap)
    .map(([name, qty]) => ({ name, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  return (
    <div className="space-y-10 pb-12">
      <header>
        <h2 className="text-3xl font-serif italic text-white tracking-tight">Intelligence & Yield</h2>
        <p className="text-white/40 text-xs">Analytical processing and historical trend mapping.</p>
      </header>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <ReportSummaryTile 
          title="Gross Accumulation" 
          value={`$${totalRevenue.toLocaleString()}`} 
          trend="NOMINAL GROWTH"
          icon={DollarSign}
        />
        <ReportSummaryTile 
          title="Net Capture" 
          value={`$${totalProfit.toLocaleString()}`} 
          trend="OPERATIONAL PROFIT"
          icon={TrendingUp}
          color="text-white"
        />
        <ReportSummaryTile 
          title="Yield Efficiency" 
          value={`${((totalProfit / totalRevenue) * 100 || 0).toFixed(1)}%`} 
          trend="MARGIN STABILITY"
          icon={BarChart3}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Weekly Revenue Chart */}
        <div className="bg-[#111111] border border-white/10 rounded-[2rem] p-10 shadow-2xl">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xs font-bold text-white uppercase tracking-[0.3em]">Temporal Performance</h3>
            <span className="text-[9px] text-white/40 font-bold px-3 py-1 bg-white/5 rounded-full border border-white/10 uppercase tracking-widest">Septenary Log</span>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7Days}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff20" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff20" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                   cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                   contentStyle={{ backgroundColor: '#0A0A0A', border: '1px solid #ffffff10', borderRadius: '16px' }}
                   itemStyle={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                />
                <Bar dataKey="revenue" fill="#ffffff" radius={[2, 2, 0, 0]} barSize={32} />
                <Bar dataKey="profit" fill="#ffffff15" radius={[2, 2, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Best Sellers */}
        <div className="bg-[#111111] border border-white/10 rounded-[2rem] p-10 shadow-2xl">
           <h3 className="text-xs font-bold text-white uppercase tracking-[0.3em] mb-10">Inventory Velocity</h3>
           <div className="space-y-8">
             {topProducts.map((p, i) => (
                <div key={p.name} className="flex items-center justify-between group">
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center text-white/20 group-hover:text-white transition-all">
                      <Package size={18} strokeWidth={1} />
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{p.name}</p>
                      <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold mt-1.5">{p.qty} Units Liquidated</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                     <span className="text-xl font-serif italic text-white/80">{p.qty}</span>
                     <div className={cn(
                       "w-1.5 h-1.5 rounded-full",
                       i === 0 ? "bg-white animate-pulse" : "bg-white/10"
                     )} />
                  </div>
                </div>
             ))}
             {topProducts.length === 0 && (
                <div className="py-24 text-center text-white/10 italic text-[10px] uppercase tracking-[0.2em] font-bold">Data stream null</div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
}

function ReportSummaryTile({ title, value, trend, icon: Icon, color = "text-white" }: any) {
  return (
    <div className="bg-[#111111] border border-white/10 p-10 rounded-[2.5rem] space-y-6 relative overflow-hidden group shadow-2xl">
      <div className="absolute top-0 right-0 w-40 h-40 bg-white/[0.01] blur-3xl rounded-full -mr-20 -mt-20" />
      <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-full flex items-center justify-center text-white/30 group-hover:text-white group-hover:border-white/20 transition-all duration-500">
        <Icon size={16} strokeWidth={1.5} />
      </div>
      <div>
        <p className="text-white/30 text-[10px] font-bold uppercase tracking-[0.3em]">{title}</p>
        <h4 className={`text-4xl font-serif italic text-white tracking-tight mt-3 ${color}`}>{value}</h4>
      </div>
      <div className="flex items-center gap-2 pt-4 border-t border-white/5">
         <div className="text-[9px] font-bold text-white/40 uppercase tracking-widest font-mono">
           {trend}
         </div>
      </div>
    </div>
  );
}
