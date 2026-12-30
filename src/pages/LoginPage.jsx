import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BedDouble,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  X,
} from 'lucide-react';
import LandingPage from './LandingPage';
import { useToast } from '../context/ToastContext';

const DEMO_EMAIL = 'david.mercer@slumberflow.demo';
const DEMO_PASSWORD = 'Demo@12345';

export default function LoginPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleFillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError('');
    addToast('Demo credentials filled. Click Login to continue.', 'info', 'Demo Ready');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password, or click the Demo button to auto-fill.');
      return;
    }
    setError('');
    localStorage.setItem('slumberflow_demo_auth', 'true');
    addToast('Welcome back, David Mercer!', 'success', 'Login Successful');
    navigate('/dashboard');
  };

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Blurred Landing Page Background */}
      <div className="pointer-events-none select-none h-full w-full overflow-hidden blur-[4px] scale-[1.02]">
        <LandingPage />
      </div>

      {/* Overlay + Compact Centered Login Modal */}
      <div
        onClick={() => navigate('/')}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1528]/35 backdrop-blur-[3px] p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-[380px] rounded-[16px] border border-slate-200 bg-white p-6 shadow-elevated"
        >
          <button
            type="button"
            onClick={() => navigate('/')}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close login modal"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#172B4D] text-white shadow-sm">
              <BedDouble className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-[#172B4D]">
                SlumberFlow
              </span>
              <span className="block text-[10px] font-medium text-slate-500">
                Sign in to your store
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="label-text">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="you@store.com"
                  className="input-field pl-9"
                />
              </div>
            </div>

            <div>
              <label className="label-text">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your password"
                  className="input-field pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[#DC2626]">
                {error}
              </p>
            )}

            <button type="submit" className="btn-primary w-full py-2.5 text-sm font-semibold">
              Login <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <button
            type="button"
            onClick={handleFillDemo}
            className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-[10px] border border-blue-200 bg-blue-50/80 px-4 py-2 text-xs font-semibold text-[#2563EB] transition-all hover:bg-blue-100/80 active:scale-[0.98]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Demo (Auto-fill Credentials)
          </button>

          <div className="mt-4 border-t border-slate-100 pt-3 text-center">
            <Link
              to="/"
              className="text-xs font-medium text-slate-500 hover:text-[#172B4D] transition-colors"
            >
              Back to Landing Page
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
