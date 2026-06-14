-- Create user_roles table
CREATE TABLE IF NOT EXISTS public.user_roles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'user')) DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Drop existing functions/policies if they exist
DROP POLICY IF EXISTS "Users can read own role or admins can read all" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage user_roles" ON public.user_roles;
DROP FUNCTION IF EXISTS public.is_admin();
DROP FUNCTION IF EXISTS public.get_users_with_roles();
DROP FUNCTION IF EXISTS public.update_user_role(uuid, text);

-- Create public.is_admin function (Security Definer to bypass recursive RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean SECURITY DEFINER AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql;

-- Create policies using the is_admin function
CREATE POLICY "Users can read own role or admins can read all"
  ON public.user_roles
  FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Admins can manage user_roles"
  ON public.user_roles
  FOR ALL
  USING (public.is_admin());

-- Create get_users_with_roles function (SECURITY DEFINER to read auth.users safely)
CREATE OR REPLACE FUNCTION public.get_users_with_roles()
RETURNS TABLE (
  user_id UUID,
  email VARCHAR,
  role TEXT,
  created_at TIMESTAMPTZ
) SECURITY DEFINER AS $$
BEGIN
  -- Security check: only admins can call this function
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Access Denied: Only administrators can list users.';
  END IF;

  RETURN QUERY
  SELECT 
    u.id AS user_id,
    u.email::VARCHAR AS email,
    COALESCE(r.role, 'user')::TEXT AS role,
    u.created_at AS created_at
  FROM auth.users u
  LEFT JOIN public.user_roles r ON u.id = r.user_id
  ORDER BY u.created_at DESC;
END;
$$ LANGUAGE plpgsql;

-- Create update_user_role function (SECURITY DEFINER to modify public.user_roles safely)
CREATE OR REPLACE FUNCTION public.update_user_role(target_user_id UUID, new_role TEXT)
RETURNS void SECURITY DEFINER AS $$
BEGIN
  -- Security check: only admins can call this function
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Access Denied: Only administrators can update roles.';
  END IF;

  -- Input validation
  IF new_role NOT IN ('admin', 'user') THEN
    RAISE EXCEPTION 'Invalid role: Role must be admin or user.';
  END IF;

  -- Upsert user role
  INSERT INTO public.user_roles (user_id, role, updated_at)
  VALUES (target_user_id, new_role, now())
  ON CONFLICT (user_id)
  DO UPDATE SET role = new_role, updated_at = now();
END;
$$ LANGUAGE plpgsql;

-- Seed initial admin accounts
-- 1. David Sulim
INSERT INTO public.user_roles (user_id, role)
VALUES ('2f39134f-ed61-4543-bc08-28a9955b7aa6', 'admin')
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';

-- 2. Mock Google User
INSERT INTO public.user_roles (user_id, role)
VALUES ('ed75322d-f06d-4200-a140-32539e9824d1', 'admin')
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';
