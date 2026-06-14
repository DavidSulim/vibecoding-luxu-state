import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function proxy(request: NextRequest) {
  const token = request.cookies.get('sb-access-token')?.value;

  // Intercept requests to /admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!token) {
      // If no session token cookie is found, redirect to the login page
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      console.log(`[Proxy] Admin route access request. Token exists: ${!!token}`);
      // Create a lightweight client for token validation
      const supabase = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
        global: {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      });

      // Get user from token
      const { data: { user }, error: userError } = await supabase.auth.getUser(token);

      if (userError || !user) {
        console.warn(`[Proxy] User token validation failed:`, userError?.message);
        return NextResponse.redirect(new URL('/login', request.url));
      }

      console.log(`[Proxy] Token validated. User: ${user.email} (ID: ${user.id})`);

      // Check if the user has the 'admin' role in the database
      const { data: userRole, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

      if (roleError) {
        console.error(`[Proxy] Error fetching role for user ${user.id}:`, roleError);
        return NextResponse.redirect(new URL('/', request.url));
      }

      console.log(`[Proxy] Fetched role:`, userRole);

      if (!userRole || userRole.role !== 'admin') {
        // Log unauthorized attempt and redirect to home page
        console.warn(`[Proxy] Unauthorized access attempt to /admin by user ${user.email} (Role: ${userRole?.role || 'none'})`);
        return NextResponse.redirect(new URL('/', request.url));
      }

      console.log(`[Proxy] Access granted to admin ${user.email}`);
    } catch (err) {
      console.error('Proxy authorization check error:', err);
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

// Route matcher configuration
export const config = {
  matcher: ['/admin/:path*'],
};
