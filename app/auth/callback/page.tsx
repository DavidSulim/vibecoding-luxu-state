'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    const handleAuthCallback = async () => {
      // Supabase's client-side library automatically picks up the hash fragments or code query parameters
      // and establishes the session. We verify and then redirect.
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Error during auth callback session exchange:', error.message);
      }
      
      // Redirect to the homepage and refresh the router to update Server Components
      router.push('/');
      router.refresh();
    };

    handleAuthCallback();
  }, [router]);

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex flex-col items-center justify-center p-4">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-mosque border-t-transparent mb-4"></div>
      <p className="text-nordic-dark/70 dark:text-gray-300 font-medium animate-pulse">
        Completing sign in...
      </p>
    </div>
  );
}
