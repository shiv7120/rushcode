
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, MapPin, CloudUpload, Bell, Home, User, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser, useAuth } from '@/firebase';
import { initiateSignOut } from '@/firebase/non-blocking-login';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

const navItems = [
  { label: 'Home', icon: Home, href: '/' },
  { label: 'Search', icon: Search, href: '/search' },
  { label: 'Upload', icon: CloudUpload, href: '/upload' },
  { label: 'Alerts', icon: Bell, href: '/alerts' },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();

  const handleSignOut = () => {
    if (auth) initiateSignOut(auth);
  };

  return (
    <>
      {/* Desktop Header */}
      <header className="hidden md:flex fixed top-0 left-0 right-0 h-20 bg-white/80 backdrop-blur-xl border-b z-50 items-center px-8 justify-between shadow-sm">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg group-hover:scale-110 transition-transform">M</div>
          <span className="text-2xl font-black text-primary font-headline tracking-tight">MediCompare</span>
        </Link>
        
        <div className="flex items-center gap-10">
          <nav className="flex gap-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 text-sm font-black transition-all hover:text-primary uppercase tracking-widest",
                  pathname === item.href ? "text-primary scale-105" : "text-muted-foreground"
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="h-8 w-px bg-slate-200" />

          {isUserLoading ? (
            <div className="w-10 h-10 rounded-full bg-slate-100 animate-pulse" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Avatar className="cursor-pointer border-2 border-primary/10 hover:border-primary/30 transition-all">
                  <AvatarImage src={user.photoURL || undefined} />
                  <AvatarFallback className="bg-primary/5 text-primary font-bold">
                    {user.email?.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 shadow-2xl border-none mt-2">
                <DropdownMenuLabel className="font-black text-xs uppercase tracking-widest text-muted-foreground px-4 py-3">My Account</DropdownMenuLabel>
                <div className="px-4 py-2 mb-2">
                  <p className="font-bold text-sm truncate">{user.displayName || 'User'}</p>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>
                <DropdownMenuSeparator className="bg-slate-100 mx-2" />
                <DropdownMenuItem className="rounded-xl cursor-pointer font-bold py-3 hover:bg-slate-50">
                  <User className="w-4 h-4 mr-3" /> Profile
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={handleSignOut}
                  className="rounded-xl cursor-pointer font-bold py-3 text-red-600 hover:bg-red-50 focus:bg-red-50"
                >
                  <LogOut className="w-4 h-4 mr-3" /> Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login">
              <Button className="rounded-xl font-black px-6 shadow-lg">Login</Button>
            </Link>
          )}
        </div>
      </header>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t flex justify-around items-center z-50 px-2 pb-safe">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 p-2 min-w-[64px] transition-all",
                isActive ? "text-primary scale-110" : "text-muted-foreground"
              )}
            >
              <item.icon className={cn("w-6 h-6", isActive && "fill-primary/10")} />
              <span className="text-[10px] font-black uppercase tracking-tighter">{item.label}</span>
            </Link>
          );
        })}
        
        {user ? (
          <Link href="/login" className="flex flex-col items-center gap-1 p-2 min-w-[64px]">
             <Avatar className="w-6 h-6 border border-primary/20">
              <AvatarImage src={user.photoURL || undefined} />
              <AvatarFallback className="text-[8px] font-bold">U</AvatarFallback>
            </Avatar>
            <span className="text-[10px] font-black uppercase tracking-tighter">Profile</span>
          </Link>
        ) : (
          <Link href="/login" className="flex flex-col items-center gap-1 p-2 min-w-[64px]">
            <User className="w-6 h-6" />
            <span className="text-[10px] font-black uppercase tracking-tighter">Login</span>
          </Link>
        )}
      </nav>
    </>
  );
}
