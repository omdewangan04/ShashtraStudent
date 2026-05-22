'use client';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';
import {
  BookOpen, LayoutDashboard, Users, GraduationCap, FileQuestion,
  BarChart2, Settings, LogOut, ChevronLeft, Moon, Sun, Bell
} from 'lucide-react';
import { useTheme } from 'next-themes';
import toast from 'react-hot-toast';

const ADMIN_LINKS = [
  { href: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { href: '/admin/courses', icon: GraduationCap, label: 'Courses' },
  { href: '/admin/quizzes', icon: FileQuestion, label: 'Quizzes' },
  { href: '/admin/students', icon: Users, label: 'Students' },
  { href: '/admin/analytics', icon: BarChart2, label: 'Analytics' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const { isAuthenticated, user, logout } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAuthenticated || !user) {
      router.replace('/auth/login');
    } else if (user.role === 'student') {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || !user || user.role === 'student') {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    router.replace('/auth/login');
  };

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className={cn('fixed inset-y-0 left-0 z-40 flex flex-col border-r border-border bg-card transition-all duration-300', collapsed ? 'w-16' : 'w-64')}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-border">
          {!collapsed && (
            <Link href="/admin" className="flex items-center gap-2">
              <div className="w-8 h-8 gradient-brand rounded-lg flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold">Admin Panel</span>
            </Link>
          )}
          {collapsed && (
            <div className="w-8 h-8 gradient-brand rounded-lg flex items-center justify-center mx-auto cursor-pointer" onClick={() => setCollapsed(false)}>
              <BookOpen className="w-4 h-4 text-white" />
            </div>
          )}
          {!collapsed && (
            <button onClick={() => setCollapsed(true)} className="text-muted-foreground hover:text-foreground transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
        </div>

        {!collapsed && (
          <div className="px-4 py-3 border-b border-border">
            <div className="bg-primary/10 text-primary text-xs font-medium px-2 py-1 rounded-lg inline-block capitalize">
              {user.role}
            </div>
          </div>
        )}

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {ADMIN_LINKS.map(({ href, icon: Icon, label, exact }) => (
            <Link
              key={href}
              href={href}
              className={cn('sidebar-link', isActive(href, exact) && 'active', collapsed && 'justify-center px-2')}
              title={collapsed ? label : undefined}
            >
              <Icon className={cn('w-5 h-5 flex-shrink-0', isActive(href, exact) ? 'text-primary' : 'text-muted-foreground')} />
              {!collapsed && <span>{label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-border space-y-1">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={cn('sidebar-link w-full', collapsed && 'justify-center px-2')}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 flex-shrink-0" /> : <Moon className="w-5 h-5 flex-shrink-0" />}
            {!collapsed && <span>Toggle Theme</span>}
          </button>
          <button
            onClick={handleLogout}
            className={cn('sidebar-link w-full text-destructive hover:bg-destructive/10 hover:text-destructive', collapsed && 'justify-center px-2')}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className={cn('flex-1 transition-all duration-300', collapsed ? 'ml-16' : 'ml-64')}>
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-30">
          <h1 className="font-display text-lg font-semibold capitalize">
            {ADMIN_LINKS.find(l => isActive(l.href, l.exact))?.label || 'Admin'}
          </h1>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-8 h-8 rounded-full gradient-brand flex items-center justify-center text-white text-xs font-bold">
                {user.name.charAt(0)}
              </div>
              <span className="hidden md:block">{user.name}</span>
            </div>
          </div>
        </header>
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
