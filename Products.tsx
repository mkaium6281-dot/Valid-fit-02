import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  X, 
  ArrowUpDown,
  Barcode
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  category: string;
  size: string;
  color: string;
  buyingPrice: number;
  sellingPrice: number;
  stock: number;
  sku: string;
  image?: string;
  createdAt: string;
}

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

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
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-serif italic text-white tracking-tight">Products</h2>
          <p className="text-white/40 text-xs">Inventory management and SKU tracking terminal.</p>
        </div>
        <button 
          onClick={() => {
            setEditingProduct(null);
            setIsModalOpen(true);
          }}
          className="bg-white text-black px-6 py-2 rounded font-bold text-[10px] uppercase tracking-widest hover:bg-white/90 transition-all active:scale-95 shadow-lg shadow-white/5"
        >
          + New Product
        </button>
      </header>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={16} />
          <input
            type="text"
            placeholder="Search products, SKU or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 text-white rounded-full py-2.5 pl-11 pr-4 focus:outline-none focus:border-white/30 transition-all text-xs"
          />
        </div>
      </div>

      {/* Product List */}
      <div className="bg-[#111111] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-white/30 text-[10px] uppercase tracking-[0.2em] border-b border-white/5">
                <th className="px-6 py-4 font-normal">Product & SKU</th>
                <th className="px-6 py-4 font-normal">Category</th>
                <th className="px-6 py-4 font-normal text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="text-xs hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white/5 border border-white/5 rounded-lg flex items-center justify-center text-white/20 group-hover:text-white group-hover:border-white/20 transition-all">
                        <Barcode size={18} strokeWidth={1.5} />
                      </div>
                      <div>
                        <p className="text-white font-medium">{p.name}</p>
                        <p className="text-[10px] text-white/30 font-mono uppercase tracking-tight">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-[9px] px-2 py-0.5 bg-white/5 border border-white/10 text-white/40 rounded-full font-bold uppercase tracking-widest">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => {
                          setEditingProduct(p);
                          setIsModalOpen(true);
                        }}
                        className="text-white/40 hover:text-white transition-colors"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => handleDelete(p.id)}
                        className="text-white/40 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && !loading && (
                <tr>
                  <td colSpan={3} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center opacity-30">
                      <Package size={40} strokeWidth={1} className="mb-4" />
                      <p className="text-[10px] uppercase tracking-[0.2em] font-bold">No product matches found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-[#0A0A0A] border border-white/10 rounded-3xl p-10 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-2xl font-serif italic text-white tracking-tight">
                  {editingProduct ? 'Refine Product' : 'Register Product'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="text-white/20 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>

              <ProductForm 
                initialData={editingProduct} 
                onSuccess={() => {
                  setIsModalOpen(false);
                  fetchProducts();
                }} 
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProductForm({ initialData, onSuccess }: any) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    category: initialData?.category || '',
    size: initialData?.size || '',
    color: initialData?.color || '',
    buyingPrice: initialData?.buyingPrice || 0,
    sellingPrice: initialData?.sellingPrice || 0,
    stock: initialData?.stock || 0,
    sku: initialData?.sku || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = initialData ? 'PUT' : 'POST';
    const url = initialData ? `/api/products/${initialData.id}` : '/api/products';
    
    try {
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      onSuccess();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <FormField label="Product Nomenclature">
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            className="w-full bg-white/5 border border-white/10 text-white rounded-lg py-3 px-4 focus:outline-none focus:border-white/30 transition-all text-xs"
            placeholder="e.g. Noir Linen Blazer"
            required
          />
        </FormField>
        <FormField label="SKU / Reference">
          <input
            type="text"
            value={formData.sku}
            onChange={(e) => setFormData({...formData, sku: e.target.value})}
            className="w-full bg-white/5 border border-white/10 text-white rounded-lg py-3 px-4 focus:outline-none focus:border-white/30 transition-all font-mono text-xs uppercase"
            placeholder="VF-001"
            required
          />
        </FormField>
        <FormField label="Category">
          <select 
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
            className="w-full bg-white/5 border border-white/10 text-white rounded-lg py-3 px-4 focus:outline-none focus:border-white/30 transition-all text-xs appearance-none"
            required
          >
            <option value="">Catalogue selection</option>
            <option value="Shirts">Shirts</option>
            <option value="Pants">Pants</option>
            <option value="Suits">Suits</option>
            <option value="Accessories">Accessories</option>
          </select>
        </FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Size">
            <input
              type="text"
              value={formData.size}
              onChange={(e) => setFormData({...formData, size: e.target.value})}
              className="w-full bg-white/5 border border-white/10 text-white rounded-lg py-3 px-4 focus:outline-none focus:border-white/30 transition-all text-xs"
              placeholder="EU 42"
            />
          </FormField>
          <FormField label="Tone">
            <input
              type="text"
              value={formData.color}
              onChange={(e) => setFormData({...formData, color: e.target.value})}
              className="w-full bg-white/5 border border-white/10 text-white rounded-lg py-3 px-4 focus:outline-none focus:border-white/30 transition-all text-xs"
              placeholder="Onyx"
            />
          </FormField>
        </div>
        <FormField label="Acquisition Cost ($)">
          <input
            type="number"
            value={formData.buyingPrice}
            onChange={(e) => setFormData({...formData, buyingPrice: parseFloat(e.target.value)})}
            className="w-full bg-white/5 border border-white/10 text-white rounded-lg py-3 px-4 focus:outline-none focus:border-white/30 transition-all text-xs font-mono"
            min="0"
            step="0.01"
            required
          />
        </FormField>
        <FormField label="Market Value ($)">
          <input
            type="number"
            value={formData.sellingPrice}
            onChange={(e) => setFormData({...formData, sellingPrice: parseFloat(e.target.value)})}
            className="w-full bg-white/5 border border-white/10 text-white rounded-lg py-3 px-4 focus:outline-none focus:border-white/30 transition-all text-xs font-mono"
            min="0"
            step="0.01"
            required
          />
        </FormField>
        <FormField label="Inventory Reserve">
          <input
            type="number"
            value={formData.stock}
            onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value)})}
            className="w-full bg-white/5 border border-white/10 text-white rounded-lg py-3 px-4 focus:outline-none focus:border-white/30 transition-all text-xs font-mono"
            min="0"
            required
          />
        </FormField>
        <div className="flex items-end pb-1 pb-4">
           <div className="bg-white/5 border border-white/10 px-4 py-3 rounded-lg w-full flex justify-between items-center">
              <p className="text-white/30 text-[9px] uppercase font-bold tracking-widest">Net Margin</p>
              <p className="text-xs font-bold text-white uppercase tracking-widest">
                + ${(formData.sellingPrice - formData.buyingPrice).toFixed(2)}
              </p>
           </div>
        </div>
      </div>

      <div className="flex gap-4 pt-4 border-t border-white/5">
        <button
          type="button"
          onClick={() => onSuccess()}
          className="flex-1 bg-transparent text-white/40 font-bold py-4 rounded-lg hover:text-white transition-all text-[10px] uppercase tracking-widest"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 bg-white text-black font-bold py-4 rounded-lg hover:bg-white/90 transition-all text-[10px] uppercase tracking-widest shadow-lg shadow-white/5"
        >
          {initialData ? 'Update Record' : 'Finalize Record'}
        </button>
      </div>
    </form>
  );
}

function FormField({ label, children }: any) {
  return (
    <div className="space-y-2">
      <label className="text-[9px] uppercase tracking-[0.3em] font-bold text-white/30 ml-0.5">{label}</label>
      {children}
    </div>
  );
}
