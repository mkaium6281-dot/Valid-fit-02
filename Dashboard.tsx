import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Package, 
  Users, 
  ShoppingCart, 
  TrendingUp, 
  AlertTriangle,
  ArrowUpRight,
  Clock
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface Stats {
  totalProducts: number;
  totalStock: number;
  lowStockAlerts: number;
  totalCustomers: number;
  totalRevenue: number;
  totalProfit: number;
  recentOrders: any[];
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const chartData = [
    { name: 'Mon', revenue: 4000, profit: 2400 },
    { name: 'Tue', revenue: 3000, profit: 1398 },
    { name: 'Wed', revenue: 2000, profit: 9800 },
    { name: 'Thu', revenue: 2780, profit: 3908 },
    { name: 'Fri', revenue: 1890, profit: 4800 },
    { name: 'Sat', revenue: 2390, profit: 3800 },
    { name: 'Sun', revenue: 3490, profit: 4300 },
  ];

  return (
    <div className="space-y-8 pb-12">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-serif italic text-white tracking-tight">Dashboard Overview</h2>
          <p className="text-white/40 text-xs">Analytics and performance monitoring terminal.</p>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Products" 
          value={stats?.totalProducts || 0} 
          icon={Package} 
          subtitle="Unique SKU items"
        />
        <StatCard 
          title="Total Stock" 
          value={stats?.totalStock || 0} 
          icon={TrendingUp} 
          subtitle="Inventory count"
        />
        <StatCard 
          title="Customers" 
          value={stats?.totalCustomers || 0} 
          icon={Users} 
          subtitle="Registered clients"
        />
        <StatCard 
          title="Total Profit" 
          value={`$${stats?.totalProfit.toLocaleString() || 0}`} 
          icon={ShoppingCart} 
          color="text-emerald-500"
          subtitle="Net earnings"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-[#111111] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-sm font-semibold text-white uppercase tracking-widest">Performance Overview</h3>
            <div className="flex gap-4 text-[10px] font-bold uppercase tracking-wider text-white/40">
              <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-white"/> Revenue</span>
              <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-white/20"/> Profit</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ffffff" stopOpacity={0.05}/>
                    <stop offset="95%" stopColor="#ffffff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff20" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff20" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0A0A0A', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#ffffff" fillOpacity={1} fill="url(#colorRev)" strokeWidth={1} />
                <Area type="monotone" dataKey="profit" stroke="#ffffff20" fill="transparent" strokeWidth={1} strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-[#111111] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="text-red-500/80" size={16} />
              <h3 className="text-sm font-semibold text-white uppercase tracking-widest">Low Stock</h3>
            </div>
            <span className="bg-red-500/10 text-red-500 text-[10px] font-bold px-2 py-0.5 rounded-full border border-red-500/20 uppercase tracking-widest">
              {stats?.lowStockAlerts} items
            </span>
          </div>
          <div className="space-y-4">
            {stats?.lowStockAlerts === 0 ? (
              <p className="text-white/30 text-xs italic py-12 text-center uppercase tracking-widest">Inventory levels healthy</p>
            ) : (
              <div className="text-xs text-white/40 leading-relaxed italic">Low stock products detected. Immediate restock recommended to maintain operational flow.</div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-[#111111] border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-white/40" />
            <h3 className="text-sm font-semibold text-white uppercase tracking-widest">Recent Activity</h3>
          </div>
          <button className="text-[10px] text-white/40 hover:text-white transition-colors uppercase tracking-widest font-bold">Comprehensive Logs</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-white/30 text-[10px] uppercase tracking-[0.2em] border-b border-white/5">
                <th className="px-6 py-4 font-normal">Order ID</th>
                <th className="px-6 py-4 font-normal">Customer</th>
                <th className="px-6 py-4 font-normal">Total</th>
                <th className="px-6 py-4 font-normal">Profit</th>
                <th className="px-6 py-4 font-normal">Date</th>
                <th className="px-6 py-4 font-normal text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {stats?.recentOrders.map((order: any) => (
                <tr key={order.id} className="text-xs hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4 font-mono text-white/30">{order.id}</td>
                  <td className="px-6 py-4 text-white/80">{order.customerName}</td>
                  <td className="px-6 py-4 text-white font-medium">${order.totalAmount.toLocaleString()}</td>
                  <td className="px-6 py-4 text-emerald-500/80 font-medium">+${order.totalProfit.toLocaleString()}</td>
                  <td className="px-6 py-4 text-white/30">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    <span className="px-2 py-0.5 bg-white/5 rounded-full text-[9px] uppercase font-bold tracking-widest text-white/40 border border-white/10">Processed</span>
                  </td>
                </tr>
              ))}
              {stats?.recentOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-white/20 italic text-xs uppercase tracking-widest">No transaction history</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color = "text-white", subtitle }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#111111] border border-white/10 p-6 rounded-2xl relative overflow-hidden group hover:border-white/20 transition-all duration-300"
    >
      <div className="absolute top-0 right-0 w-32 h-32 -mr-12 -mt-12 bg-white/[0.02] mix-blend-overlay blur-3xl rounded-full" />
      <div className="relative">
        <p className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">{title}</p>
        <h4 className={`text-4xl font-serif italic font-light tracking-tight ${color}`}>{value}</h4>
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/5">
          <Icon size={12} className="text-white/20" />
          <p className="text-[10px] text-white/30 uppercase tracking-widest font-medium">{subtitle}</p>
        </div>
      </div>
    </motion.div>
  );
}

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-4 border-white/10 border-t-white rounded-full animate-spin" />
    </div>
  );
}
