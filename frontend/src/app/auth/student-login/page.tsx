'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export default function StudentLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading, isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') {
        useAuthStore.getState().logout();
      } else {
        router.replace('/dashboard');
      }
    }
  }, [isAuthenticated, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill in all fields');
    try {
      await login(email, password);
      const currentUser = useAuthStore.getState().user;
      if (currentUser?.role === 'admin') {
        useAuthStore.getState().logout();
        toast.error('Access denied. Students only.');
        return;
      }
      toast.success('Welcome back!');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Login failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F1E7] p-4 relative overflow-hidden">
      {/* Background elegant blurs */}
      <div className="absolute top-[-15%] right-[-5%] w-[600px] h-[600px] rounded-full opacity-30 blur-[100px] pointer-events-none" style={{ background: 'radial-gradient(circle, #D2B48C, transparent)' }} />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full opacity-20 blur-[100px] pointer-events-none" style={{ background: 'radial-gradient(circle, #B08968, transparent)' }} />

      <div className="w-full max-w-md relative z-10">
        <div className="bg-[#FFF8F0] border border-[#E6D5C3] rounded-3xl shadow-xl overflow-hidden">
          <div className="p-8 sm:p-10">
            {/* Logo */}
            <div className="flex justify-center mb-8">
              <div className="relative h-16 w-48 flex items-center justify-center">
                <img 
                  src="/logo.png" 
                  alt="Shashtra Logo" 
                  className="object-contain h-full w-full"
                />
              </div>
            </div>

            <div className="text-center mb-8">
              <h1 className="font-display text-3xl font-bold text-[#5C4033] mb-2">Student Portal</h1>
              <p className="text-[#5C4033]/70 font-medium">Welcome back! Please enter your details.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-[#5C4033] mb-2">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-3.5 bg-white border border-[#E6D5C3] rounded-xl text-[#5C4033] text-sm focus:outline-none transition-all placeholder:text-[#5C4033]/40 shadow-sm"
                  onFocus={e => { e.target.style.borderColor = '#B08968'; e.target.style.boxShadow = '0 0 0 4px rgba(176, 137, 104, 0.1)'; }}
                  onBlur={e => { e.target.style.borderColor = '#E6D5C3'; e.target.style.boxShadow = 'none'; }}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-semibold text-[#5C4033]">Password</label>
                  <Link href="#" className="text-xs font-semibold text-[#B08968] hover:text-[#8B5A2B] transition-colors">
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full px-4 py-3.5 bg-white border border-[#E6D5C3] rounded-xl text-[#5C4033] text-sm focus:outline-none transition-all pr-12 placeholder:text-[#5C4033]/40 shadow-sm"
                    onFocus={e => { e.target.style.borderColor = '#B08968'; e.target.style.boxShadow = '0 0 0 4px rgba(176, 137, 104, 0.1)'; }}
                    onBlur={e => { e.target.style.borderColor = '#E6D5C3'; e.target.style.boxShadow = 'none'; }}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#5C4033]/40 hover:text-[#5C4033] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full text-white font-bold py-4 rounded-xl disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-6 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                style={{ backgroundColor: '#B08968', boxShadow: '0 8px 20px rgba(176, 137, 104, 0.25)' }}
              >
                {isLoading
                  ? <><Loader2 className="w-5 h-5 animate-spin" />Signing in...</>
                  : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
        
        <p className="mt-8 text-center text-sm font-medium text-[#5C4033]/60">
          <Link href="/" className="hover:text-[#B08968] transition-colors inline-flex items-center gap-1">
            ← Back to Homepage
          </Link>
        </p>
      </div>
    </div>
  );
}
