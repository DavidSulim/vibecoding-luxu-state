'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          router.push('/login');
          return;
        }

        setCurrentUser(session.user);

        // Check if user is admin in user_roles table
        const { data, error } = await (supabase as any)
          .from('user_roles')
          .select('role')
          .eq('user_id', session.user.id)
          .single();

        if (error || data?.role !== 'admin') {
          setIsAdmin(false);
          // Allow render but show Access Denied or redirect
        } else {
          setIsAdmin(true);
        }
      } catch (err) {
        console.error('Auth verification error:', err);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      router.push('/login');
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-mosque border-t-transparent"></div>
        <p className="mt-4 text-sm font-medium text-nordic/60 dark:text-gray-400">Loading Admin Console...</p>
      </div>
    );
  }

  if (isAdmin === false) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex flex-col items-center justify-center px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-red-500/10 text-red-600 flex items-center justify-center mb-4">
          <span className="material-symbols-outlined text-4xl">block</span>
        </div>
        <h1 className="text-2xl font-bold text-nordic dark:text-white">Access Denied</h1>
        <p className="mt-2 text-sm text-nordic/60 dark:text-gray-400 max-w-md">
          You do not have administrative privileges to view this console. Please contact a root administrator if you believe this is an error.
        </p>
        <Link 
          href="/" 
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-mosque text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors shadow-md shadow-mosque/20"
        >
          <span className="material-icons text-base">home</span>
          Back to Homepage
        </Link>
      </div>
    );
  }

  // Get name and avatar from user metadata if they exist
  const formattedName = currentUser?.user_metadata?.full_name || currentUser?.user_metadata?.name || currentUser?.email?.split('@')[0] || 'User';
  const avatarUrl = currentUser?.user_metadata?.avatar_url || currentUser?.user_metadata?.picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(formattedName)}&background=006655&color=fff&size=128`;

  // Get active route name
  const isPropertiesActive = pathname.startsWith('/admin/properties');
  const isUsersActive = pathname.startsWith('/admin/users');

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark text-nordic dark:text-gray-100 font-display flex flex-col antialiased">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white dark:bg-[#152e2a] border-b border-mosque/10 dark:border-mosque/20 backdrop-blur-md bg-opacity-90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            
            {/* Logo & Primary Nav */}
            <div className="flex">
              <Link href="/" className="flex-shrink-0 flex items-center gap-3 cursor-pointer">
                <div className="w-8 h-8 rounded bg-mosque flex items-center justify-center text-white font-bold text-lg">
                  <span className="material-symbols-outlined text-xl leading-none">apartment</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                  <span className="font-bold text-xl tracking-tight text-nordic dark:text-white leading-none">LuxeEstate</span>
                  <span className="text-[10px] sm:text-xs bg-mosque/10 text-mosque dark:bg-mosque/35 dark:text-hint-green px-2 py-0.5 rounded-full font-semibold border border-mosque/10">
                    {isPropertiesActive ? 'Properties Console' : isUsersActive ? 'Users Console' : 'Admin Console'}
                  </span>
                </div>
              </Link>
              
              <div className="hidden md:ml-10 md:flex md:space-x-8">
                <Link 
                  href="/admin/properties"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-semibold transition-colors ${
                    isPropertiesActive 
                      ? 'border-mosque text-mosque dark:text-hint-green dark:border-hint-green' 
                      : 'border-transparent text-nordic/60 hover:text-mosque hover:border-mosque/30 dark:text-gray-400'
                  }`}
                >
                  Properties
                </Link>
                <Link 
                  href="/admin/users"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-semibold transition-colors ${
                    isUsersActive 
                      ? 'border-mosque text-mosque dark:text-hint-green dark:border-hint-green' 
                      : 'border-transparent text-nordic/60 hover:text-mosque hover:border-mosque/30 dark:text-gray-400'
                  }`}
                >
                  Users
                </Link>
              </div>
            </div>

            {/* Secondary Nav / Profile */}
            <div className="flex items-center gap-4">
              <Link 
                href="/" 
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 border border-nordic/10 hover:border-mosque rounded-full text-xs font-semibold hover:text-mosque transition-all bg-white/50 dark:bg-white/5 cursor-pointer dark:text-gray-300 dark:hover:text-white"
              >
                <span className="material-icons text-sm">home</span>
                Back to Site
              </Link>

              <button 
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-500/10 hover:border-red-500 rounded-full text-xs font-semibold text-red-650 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 transition-all cursor-pointer"
                title="Cerrar Sesión"
              >
                <span className="material-icons text-sm">logout</span>
                Cerrar Sesión
              </button>

              <div className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-750">
                <div className="flex flex-col items-end hidden sm:flex">
                  <span className="text-sm font-semibold text-nordic dark:text-white truncate max-w-[150px]">
                    {formattedName}
                  </span>
                  <span className="text-[10px] font-bold text-mosque dark:text-hint-of-green uppercase tracking-wider">
                    Root Admin
                  </span>
                </div>
                
                <div className="h-9 w-9 rounded-full bg-gray-200 overflow-hidden ring-2 ring-white dark:ring-mosque/20 cursor-pointer">
                  <img 
                    alt="User profile" 
                    className="h-full w-full object-cover" 
                    src={avatarUrl}
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      </nav>

      {/* Main Page Area */}
      {children}
    </div>
  );
}
