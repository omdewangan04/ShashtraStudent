'use client';
import { Bell, Moon, Sun, Menu, Search } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useAuthStore } from '@/store/authStore';
import { getInitials } from '@/lib/utils';
import Link from 'next/link';

export default function DashboardHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const { theme, setTheme } = useTheme();
  const { user } = useAuthStore();
  const unread = user?.notifications?.filter(n => !n.read).length || 0;

  return (
    <header className="h-16 border-b border-border bg-card/80 backdrop-blur-sm flex items-center justify-between px-5 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-muted transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden md:flex items-center gap-2.5 bg-muted px-3.5 py-2 rounded-xl w-64 border border-border">
          <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          <input
            className="bg-transparent text-sm outline-none w-full placeholder:text-muted-foreground"
            placeholder="Search courses..."
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <Link
          href="/dashboard/account"
          className="relative w-9 h-9 flex items-center justify-center rounded-xl hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
        >
          <Bell className="w-4 h-4" />
          {unread > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: '#dbba1a' }} />
          )}
        </Link>

        <Link
          href="/dashboard/account"
          className="flex items-center gap-2.5 hover:bg-muted px-2.5 py-1.5 rounded-xl transition-colors ml-1"
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #e8f833, #14b8a6)' }}
          >
            {user?.profileImage
              ? <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
              : user ? getInitials(user.name) : '?'}
          </div>
          <span className="hidden md:block text-sm font-medium max-w-[120px] truncate">{user?.name}</span>
        </Link>
      </div>
    </header>
  );
}
