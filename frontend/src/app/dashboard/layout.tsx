'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import DashboardHeader from '@/components/layout/DashboardHeader';
import { cn } from '@/lib/utils';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user)) {
      router.replace('/auth/login');
    } else if (user && (user.role === 'admin' || user.role === 'viewer')) {
      router.replace('/admin');
    }
  }, [isAuthenticated, user, isLoading, router]);

  if (!isAuthenticated || !user || user.role !== 'student') {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className={cn('transition-all duration-300', collapsed ? 'lg:ml-16' : 'lg:ml-64')}>
        <DashboardHeader onMenuClick={() => setMobileOpen(!mobileOpen)} />
        <main className="p-4 md:p-6 max-w-7xl">
          {children}
        </main>
      </div>
    </div>
  );
}
