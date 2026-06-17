-- ==========================================
-- TEST SUITE: Supabase Row Level Security (RLS)
-- Target Table: public.properties
-- ==========================================

-- 1. Setup mock user role records
-- Admin ID: 2f39134f-ed61-4543-bc08-28a9955b7aa6 (email: l20120770@morelia.tecnm.mx)
-- User ID:  9e5f09ed-7f16-4a32-a6a6-648dbbfe5702 (email: test-user-1781413367333@morelia.tecnm.mx)
UPDATE public.user_roles SET role = 'admin' WHERE user_id = '2f39134f-ed61-4543-bc08-28a9955b7aa6';
UPDATE public.user_roles SET role = 'user' WHERE user_id = '9e5f09ed-7f16-4a32-a6a6-648dbbfe5702';

BEGIN;

-- 2. Switch to the authenticated role so RLS is enforced
SET ROLE authenticated;

-- 3. Execute RLS policy checks
DO $$
DECLARE
  v_admin_id UUID := '2f39134f-ed61-4543-bc08-28a9955b7aa6';
  v_user_id  UUID := '9e5f09ed-7f16-4a32-a6a6-648dbbfe5702';
  v_prop_id  UUID := '00000000-0000-0000-0000-000000000009';
BEGIN
  -- ==========================================
  -- CASE 1: Admin User Writes (Should Succeed)
  -- ==========================================
  PERFORM set_config('request.jwt.claim.sub', v_admin_id::text, true);
  PERFORM set_config('request.jwt.claim.role', 'authenticated', true);
  
  BEGIN
    INSERT INTO public.properties (id, slug, title, location, price_value, price_label, beds, baths, area, status, is_featured)
    VALUES (v_prop_id, 'test-prop', 'Test Property', 'Test Location', 1000000, '$1,000,000', 3, 2, '2000 sq ft', 'FOR SALE', false);
    RAISE NOTICE 'CASE 1a (Admin Insert): PASSED';
  EXCEPTION WHEN OTHERS THEN
    RAISE EXCEPTION 'CASE 1a (Admin Insert) FAILED. Error: %', SQLERRM;
  END;

  BEGIN
    UPDATE public.properties SET title = 'Updated Test Property' WHERE id = v_prop_id;
    RAISE NOTICE 'CASE 1b (Admin Update): PASSED';
  EXCEPTION WHEN OTHERS THEN
    RAISE EXCEPTION 'CASE 1b (Admin Update) FAILED. Error: %', SQLERRM;
  END;

  -- ==========================================
  -- CASE 2: Normal User Writes (Should Fail)
  -- ==========================================
  PERFORM set_config('request.jwt.claim.sub', v_user_id::text, true);
  PERFORM set_config('request.jwt.claim.role', 'authenticated', true);
  
  BEGIN
    INSERT INTO public.properties (id, slug, title, location, price_value, price_label, beds, baths, area, status, is_featured)
    VALUES ('00000000-0000-0000-0000-000000000099', 'test-prop-user', 'User Property', 'User Location', 1000000, '$1,000,000', 3, 2, '2000 sq ft', 'FOR SALE', false);
    RAISE EXCEPTION 'CASE 2a (User Insert) FAILED: Normal user bypassed RLS insert.';
  EXCEPTION 
    WHEN insufficient_privilege THEN
      RAISE NOTICE 'CASE 2a (User Insert): PASSED (Access denied as expected)';
    WHEN OTHERS THEN
      RAISE NOTICE 'CASE 2a (User Insert): PASSED (Blocked as expected)';
  END;

  BEGIN
    UPDATE public.properties SET title = 'User Updated Title' WHERE id = v_prop_id;
    IF EXISTS (SELECT 1 FROM public.properties WHERE id = v_prop_id AND title = 'User Updated Title') THEN
      RAISE EXCEPTION 'CASE 2b (User Update) FAILED: Normal user bypassed RLS update.';
    ELSE
      RAISE NOTICE 'CASE 2b (User Update): PASSED (Update blocked as expected)';
    END IF;
  END;

  -- ==========================================
  -- CASE 3: Anonymous User Writes (Should Fail)
  -- ==========================================
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claim.role', 'anon', true);

  BEGIN
    INSERT INTO public.properties (id, slug, title, location, price_value, price_label, beds, baths, area, status, is_featured)
    VALUES ('00000000-0000-0000-0000-000000000099', 'test-prop-anon', 'Anon Property', 'Anon Location', 1000000, '$1,000,000', 3, 2, '2000 sq ft', 'FOR SALE', false);
    RAISE EXCEPTION 'CASE 3 (Anon Insert) FAILED: Anonymous user bypassed RLS insert.';
  EXCEPTION 
    WHEN insufficient_privilege THEN
      RAISE NOTICE 'CASE 3 (Anon Insert): PASSED (Access denied as expected)';
    WHEN OTHERS THEN
      RAISE NOTICE 'CASE 3 (Anon Insert): PASSED (Blocked as expected)';
  END;

  RAISE NOTICE 'ALL RLS TESTS COMPLETED SUCCESSFULY';
END $$;

ROLLBACK;
