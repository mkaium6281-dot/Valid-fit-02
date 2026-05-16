import React, { useState } from 'react';
import { motion } from 'motion/react';
import { LogIn, Lock, User } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success) {
        onLogin();
      } else {
        setError(data.message || 'Invalid credentials');
      }
    } catch (err) {
      setError('Connection failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-screen bg-black flex items-center justify-center p-4 min-h-screen">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xs"
      >
        <div className="text-center mb-16">
          <h1 className="text-4xl font-serif italic tracking-tighter text-white mb-2 underline decoration-white/10 underline-offset-8">VALID FIT</h1>
          <p className="text-white/20 text-[10px] uppercase tracking-[0.3em] font-bold mt-6">Administrative Terminal</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1">
            <div className="relative group">
              <input
                type="text"
                placeholder="IDENTIFIER"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white rounded-lg py-4 px-6 focus:outline-none focus:border-white transition-all text-[10px] uppercase tracking-widest font-bold placeholder:text-white/10"
                required
                id="username-input"
              />
            </div>
            
            <div className="relative group">
              <input
                type="password"
                placeholder="SECURITY KEY"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white rounded-lg py-4 px-6 focus:outline-none focus:border-white transition-all text-[10px] uppercase tracking-widest font-bold placeholder:text-white/10"
                required
                id="password-input"
              />
            </div>
          </div>

          {error && (
            <p className="text-red-500 text-[10px] text-center bg-red-400/5 py-3 rounded-lg border border-red-400/10 uppercase tracking-widest font-bold">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-black font-bold py-4 rounded-lg hover:bg-white/90 transition-all flex items-center justify-center gap-2 uppercase text-[10px] tracking-[0.2em] shadow-2xl shadow-white/5"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>Authorize Access</span>
            )}
          </button>
        </form>

        <p className="text-white/10 text-[9px] text-center mt-12 uppercase tracking-[0.4em] font-bold">
          Restricted Zone • Encrypted
        </p>
      </motion.div>
    </div>
  );
}
