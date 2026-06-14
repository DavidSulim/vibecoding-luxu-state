'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { useLanguage } from '@/lib/i18n/context';

export default function UserMenu() {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    const fetchUserRole = async (userId: string) => {
      try {
        const { data, error } = await (supabase.from('user_roles') as any)
          .select('role')
          .eq('user_id', userId)
          .single();
        setIsAdmin(data?.role === 'admin');
      } catch (err) {
        console.error('Error fetching role:', err);
        setIsAdmin(false);
      }
    };

    // Check initial session
    const getInitialSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user ?? null);
        if (session?.user) {
          await fetchUserRole(session.user.id);
        } else {
          setIsAdmin(false);
        }
      } catch (err) {
        console.error('Error fetching session:', err);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUserRole(session.user.id);
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    setIsOpen(false);
    try {
      await supabase.auth.signOut();
      router.push('/');
      router.refresh();
    } catch (err) {
      console.error('Error logging out:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 pl-2 border-l border-nordic-dark/10 ml-2">
        <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse relative"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <Link 
        href="/login" 
        className="flex items-center gap-1.5 pl-3 pr-4 py-2 border border-nordic-dark/10 hover:border-mosque rounded-full ml-2 text-sm font-medium text-nordic-dark hover:text-mosque transition-all cursor-pointer bg-white/50 dark:bg-white/5"
      >
        <span className="material-icons text-lg">account_circle</span>
        <span>{t('navbar.signIn')}</span>
      </Link>
    );
  }

  // Get name and avatar from user metadata
  const fullName = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User';
  const avatarUrl = user.user_metadata?.avatar_url || user.user_metadata?.picture;

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 pl-2 border-l border-nordic-dark/10 ml-2 focus:outline-none cursor-pointer"
        aria-label="User menu"
      >
        <div className="w-9 h-9 rounded-full bg-gray-200 overflow-hidden ring-2 ring-transparent hover:ring-mosque focus:ring-mosque transition-all relative">
          {avatarUrl ? (
            <img 
              alt={fullName} 
              className="w-full h-full object-cover" 
              src={avatarUrl}
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-full bg-mosque text-white flex items-center justify-center text-sm font-bold">
              {fullName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      </button>
      
      {isOpen && (
        <>
          {/* Overlay to handle clicking outside the menu */}
          <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setIsOpen(false)}></div>
          
          {/* Dropdown panel */}
          <div className="absolute right-0 mt-3 w-60 rounded-xl bg-white dark:bg-[#152e2a] border border-nordic-dark/10 dark:border-mosque/20 shadow-soft p-4 z-50 transition-all duration-200 origin-top-right">
            <div className="mb-3 pb-3 border-b border-nordic-dark/5 dark:border-mosque/10">
              <p className="text-sm font-semibold text-nordic-dark dark:text-white truncate">
                {fullName}
              </p>
              <p className="text-xs text-nordic-muted dark:text-gray-400 truncate mt-0.5">
                {user.email}
              </p>
            </div>
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setIsOpen(false)}
                className="w-full text-left px-3 py-2 text-sm text-nordic-dark dark:text-white hover:bg-mosque/10 dark:hover:bg-mosque/20 rounded-lg transition-colors flex items-center gap-2 font-medium cursor-pointer mb-2"
              >
                <span className="material-icons text-base">admin_panel_settings</span>
                Admin Console
              </Link>
            )}

            <button
              onClick={handleLogout}
              className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-500/10 dark:hover:bg-red-500/20 rounded-lg transition-colors flex items-center gap-2 font-medium cursor-pointer"
            >
              <span className="material-icons text-base">logout</span>
              {t('navbar.signOut')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
