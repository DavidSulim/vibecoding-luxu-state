'use client';

import { useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function CookieSync() {
  useEffect(() => {
    // Listen for auth state changes on the client
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
      const secureFlag = isSecure ? '; Secure' : '';

      if (session) {
        // Set the cookie with a reasonable max-age corresponding to session expiry
        const maxAge = session.expires_in || 3600;
        document.cookie = `sb-access-token=${session.access_token}; path=/; max-age=${maxAge}; SameSite=Lax${secureFlag}`;
      } else {
        // Remove the cookie on logout
        document.cookie = `sb-access-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax${secureFlag}`;
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return null;
}

