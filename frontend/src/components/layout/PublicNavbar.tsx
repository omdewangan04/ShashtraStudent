'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

export default function PublicNavbar() {
  const { theme, setTheme } = useTheme();
  
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#E6D5C3] backdrop-blur-md transition-colors" style={{ background: '#FFF8F0' }}>
      <div className="container mx-auto px-4 h-[72px] md:h-20 lg:h-24 flex items-center justify-between">
        
        {/* Logo Section */}
        <Link href="/" className="flex items-center hover:opacity-80 transition-opacity duration-300">
          <div className="relative h-[36px] w-[140px] md:h-[42px] md:w-[160px] lg:h-[50px] lg:w-[200px] flex items-center">
            <Image 
              src="/logo.png" 
              alt="Shashtra Logo" 
              fill 
              className="object-contain object-left"
              priority
            />
          </div>
        </Link>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-8 text-[15px] font-semibold text-[#5C4033]">
          <Link href="#courses" className="hover:text-[#B08968] active:text-[#8B5E3C] transition-colors duration-200">Programs</Link>
          <Link href="#" className="hover:text-[#B08968] active:text-[#8B5E3C] transition-colors duration-200">About</Link>
          <Link href="#" className="hover:text-[#B08968] active:text-[#8B5E3C] transition-colors duration-200">Partner</Link>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-10 h-10 flex items-center justify-center rounded-xl border border-[#E6D5C3] bg-[#FFF8F0] hover:bg-[#F8F1E7] text-[#5C4033] hover:text-[#B08968] transition-all"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
          </button>
          
          <div className="hidden sm:flex items-center gap-3">
            <Link
              href="/auth/admin-login"
              className="font-semibold px-5 py-2.5 rounded-xl text-sm text-[#5C4033] transition-all duration-200 border border-[#E6D5C3] bg-transparent hover:bg-[#F8F1E7] hover:text-[#B08968]"
            >
              Admin Portal
            </Link>
            <Link
              href="/auth/student-login"
              className="font-semibold px-5 py-2.5 rounded-xl text-sm text-white transition-all duration-200 bg-[#B08968] hover:bg-[#8B5E3C] shadow-sm shadow-[#B08968]/20"
            >
              Student Login
            </Link>
          </div>
        </div>
        
      </div>
    </nav>
  );
}
