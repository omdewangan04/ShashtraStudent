import Link from 'next/link';
import Image from 'next/image';
import { BookOpen, Mail, Phone, MapPin } from 'lucide-react';

export default function PublicFooter() {
  return (
    <footer className="bg-muted/30 border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="relative h-[36px] w-[140px] flex items-center">
                <Image 
                  src="/logo.png" 
                  alt="Shashtra Logo" 
                  fill 
                  className="object-contain object-left"
                />
              </div>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Shashtra is a value-based holistic education platform helping schools nurture disciplined, emotionally strong, and future-ready students.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Platform</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="#" className="hover:text-foreground transition-colors">About Us</Link></li>
              <li><Link href="#courses" className="hover:text-foreground transition-colors">Programs</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-colors">Partner With Us</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-colors">Blog</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="#" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-colors">Terms of Service</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-colors">Cookie Policy</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Contact</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Mail className="w-4 h-4" />shashtraeducation@gmail.com</li>
              <li className="flex items-center gap-2"><Phone className="w-4 h-4" />+91 8349069260</li>
              <li className="flex items-center gap-2"><MapPin className="w-4 h-4" />Chhattisgarh, India</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Shashtra Learning Platform. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
