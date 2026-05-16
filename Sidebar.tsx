import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  ShoppingCart, 
  BarChart3, 
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SidebarProps {
  onLogout: () => void;
}

export default function Sidebar({ onLogout }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Products', path: '/products', icon: Package },
    { name: 'Customers', path: '/customers', icon: Users },
    { name: 'Sales', path: '/sales', icon: ShoppingCart },
    { name: 'Reports', path: '/reports', icon: BarChart3 },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 right-4 z-50 p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white"
        id="mobile-menu-btn"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Content */}
      <aside className={cn(
        "fixed md:static inset-y-0 left-0 w-64 bg-[#0A0A0A] border-r border-white/10 flex flex-col transition-transform duration-300 z-40",
        isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="p-8 border-b border-white/10">
          <h1 className="text-2xl font-serif tracking-tighter italic text-white leading-none">VALID FIT</h1>
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 mt-1">Private Admin Panel</p>
        </div>

        <nav className="flex-1 p-6 space-y-2 mt-4">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) => cn(
                "flex items-center gap-3 p-3 rounded-lg transition-all duration-200 group relative",
                isActive 
                  ? "bg-white/10 text-white" 
                  : "text-white/50 hover:text-white"
              )}
            >
              {({ isActive }) => (
                <>
                  <div className={cn(
                    "w-2 h-2 rounded-full transition-all duration-300",
                    isActive ? "bg-white" : "border border-white/30"
                  )} />
                  <span className="text-sm font-medium">{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-6 border-t border-white/10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/10 flex items-center justify-center text-[10px] font-bold">VF</div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate text-white">Admin User</p>
              <p className="text-[10px] text-white/40 truncate uppercase tracking-widest leading-none">Verified</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-3 p-3 w-full rounded-lg text-white/40 hover:text-red-400 transition-colors text-sm font-medium"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
