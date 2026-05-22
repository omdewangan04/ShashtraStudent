'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { BookOpen, LayoutDashboard, GraduationCap, BarChart2, Settings, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { cn, getInitials } from '@/lib/utils';
import toast from 'react-hot-toast';

const STUDENT_LINKS = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/dashboard/courses', icon: GraduationCap, label: 'My Courses' },
  { href: '/dashboard/analytics', icon: BarChart2, label: 'Analytics' },
  { href: '/dashboard/account', icon: Settings, label: 'Account' },
];

export default function DashboardSidebar({ collapsed, setCollapsed }: { collapsed: boolean; setCollapsed: (v: boolean) => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    router.replace('/auth/login');
  };

  const isActive = (href: string) =>
    href === '/dashboard' ? pathname === href : pathname.startsWith(href);

  return (
    <aside className={cn(
      'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-border bg-card transition-all duration-300',
      collapsed ? 'w-[70px]' : 'w-64'
    )}>
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border">
        {!collapsed ? (
          <>
            <Link href="/dashboard" className="flex items-center gap-2.5">
              <div className="relative h-8 w-24 flex items-center">
                <Image 
                  src="/logo.png" 
                  alt="Shashtra Logo" 
                  fill 
                  className="object-contain object-left"
                />
              </div>
            </Link>
            <button onClick={() => setCollapsed(true)} className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button onClick={() => setCollapsed(false)} className="mx-auto flex items-center justify-center w-8 h-8 rounded-xl bg-[#FFF8F0] border border-[#E6D5C3]">
            <BookOpen className="w-4 h-4 text-[#B08968]" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto">
        {!collapsed && (
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest px-3 py-2">Menu</p>
        )}
        {STUDENT_LINKS.map(({ href, icon: Icon, label }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                collapsed && 'justify-center px-0',
                active
                  ? 'text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
              style={active ? {
                background: '#FFF8F0',
                border: '1px solid #E6D5C3',
                color: '#8B5E3C'
              } : undefined}
            >
              <Icon className={cn('w-5 h-5 flex-shrink-0', active ? 'text-primary' : 'text-muted-foreground')} />
              {!collapsed && <span>{label}</span>}
              {!collapsed && active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
            </Link>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="p-2.5 border-t border-border">
        {!collapsed && user && (
          <div className="flex items-center gap-3 px-3 py-2.5 mb-1 rounded-xl bg-muted">
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs font-bold overflow-hidden" style={{ background: '#B08968' }}>
              {user.profileImage
                ? <img src={user.profileImage} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                : getInitials(user.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          title={collapsed ? 'Logout' : undefined}
          className={cn(
            'flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-all duration-200',
            collapsed && 'justify-center px-0'
          )}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
