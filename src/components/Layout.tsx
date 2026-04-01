import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Menu, X, Download, User, LogIn, LogOut, Sun, Moon, Laptop, Smartphone, Monitor, Apple, MessageSquare, Info, Shield, FileText } from 'lucide-react';
import { auth, loginWithGoogle, logout } from '../firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Sync user to Firestore
        try {
          const { doc, setDoc, getDoc, serverTimestamp } = await import('firebase/firestore');
          const { db } = await import('../firebase');
          const userRef = doc(db, 'users', user.uid);
          const userSnap = await getDoc(userRef);
          
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              photoURL: user.photoURL,
              role: 'user',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            });
          } else {
            await setDoc(userRef, {
              updatedAt: serverTimestamp()
            }, { merge: true });
          }
        } catch (error) {
          console.error('Error syncing user:', error);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/listing?search=${encodeURIComponent(searchQuery)}`);
      setIsMenuOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Download size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight">ZFile</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link to="/listing?platform=Windows" className="text-sm font-medium hover:text-emerald-500 transition-colors flex items-center gap-1.5">
              <Monitor size={16} /> Windows
            </Link>
            <Link to="/listing?platform=Mac" className="text-sm font-medium hover:text-emerald-500 transition-colors flex items-center gap-1.5">
              <Apple size={16} /> Mac
            </Link>
            <Link to="/listing?platform=Android" className="text-sm font-medium hover:text-emerald-500 transition-colors flex items-center gap-1.5">
              <Smartphone size={16} /> Android
            </Link>
            <Link to="/listing?platform=iOS" className="text-sm font-medium hover:text-emerald-500 transition-colors flex items-center gap-1.5">
              <Laptop size={16} /> iOS
            </Link>
            <Link to="/contact" className="text-sm font-medium hover:text-emerald-500 transition-colors flex items-center gap-1.5">
              <MessageSquare size={16} /> Contact
            </Link>
            <Link to="/about" className="text-sm font-medium hover:text-emerald-500 transition-colors flex items-center gap-1.5">
              <Info size={16} /> About
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search software..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 w-64 bg-slate-100 dark:bg-slate-800 border-none rounded-full text-sm focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </form>

            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/admin" className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <User size={20} />
                </Link>
                <button
                  onClick={logout}
                  className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-rose-500"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <button
                onClick={loginWithGoogle}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full text-sm font-medium transition-colors"
              >
                <LogIn size={18} /> Sign In
              </button>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-white dark:bg-slate-950 pt-20 px-4">
          <form onSubmit={handleSearch} className="relative mb-8">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search software..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-base focus:ring-2 focus:ring-emerald-500"
            />
          </form>

          <nav className="flex flex-col gap-4">
            <Link to="/listing?platform=Windows" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 font-medium">
              <Monitor size={20} /> Windows
            </Link>
            <Link to="/listing?platform=Mac" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 font-medium">
              <Apple size={20} /> Mac
            </Link>
            <Link to="/listing?platform=Android" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 font-medium">
              <Smartphone size={20} /> Android
            </Link>
            <Link to="/listing?platform=iOS" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 font-medium">
              <Laptop size={20} /> iOS
            </Link>
            <Link to="/contact" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 font-medium">
              <MessageSquare size={20} /> Contact Us
            </Link>
            <Link to="/about" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 font-medium">
              <Info size={20} /> About Us
            </Link>
            <Link to="/privacy" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 font-medium">
              <Shield size={20} /> Privacy Policy
            </Link>
            <Link to="/terms" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 font-medium">
              <FileText size={20} /> Terms of Service
            </Link>
          </nav>

          <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="flex items-center gap-2 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 font-medium"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />} Theme
            </button>

            {user ? (
              <button
                onClick={() => { logout(); setIsMenuOpen(false); }}
                className="flex items-center gap-2 p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-500 font-medium"
              >
                <LogOut size={20} /> Sign Out
              </button>
            ) : (
              <button
                onClick={() => { loginWithGoogle(); setIsMenuOpen(false); }}
                className="flex items-center gap-2 p-4 rounded-xl bg-emerald-500 text-white font-medium"
              >
                <LogIn size={20} /> Sign In
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <Link to="/" className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white">
                  <Download size={18} />
                </div>
                <span className="text-lg font-bold">ZFile</span>
              </Link>
              <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-6">
                Your trusted destination for safe and fast software downloads across all major platforms.
              </p>
              <div className="flex gap-4">
                {/* Social links placeholder */}
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-4">Platforms</h4>
              <ul className="space-y-2 text-slate-500 dark:text-slate-400">
                <li><Link to="/listing?platform=Windows" className="hover:text-emerald-500">Windows</Link></li>
                <li><Link to="/listing?platform=Mac" className="hover:text-emerald-500">macOS</Link></li>
                <li><Link to="/listing?platform=Android" className="hover:text-emerald-500">Android</Link></li>
                <li><Link to="/listing?platform=iOS" className="hover:text-emerald-500">iOS</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Company</h4>
              <ul className="space-y-2 text-slate-500 dark:text-slate-400">
                <li><Link to="/about" className="hover:text-emerald-500">About Us</Link></li>
                <li><Link to="/contact" className="hover:text-emerald-500">Contact</Link></li>
                <li><Link to="/privacy" className="hover:text-emerald-500">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-emerald-500">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 text-center text-slate-500 dark:text-slate-400 text-sm">
            © {new Date().getFullYear()} ZFile. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
