-- Simplify user insert policy - allow any authenticated user to insert their own profile
-- This is safe because we check that the ID matches their auth ID

-- Drop existing insert policy
DROP POLICY IF EXISTS "Users can insert own profile" ON users;

-- Create a simple policy that allows insert if ID matches auth.uid()
-- We also need to allow the trigger to insert, so we use SECURITY DEFINER on the trigger function
CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

-- Make sure the trigger function has proper permissions
-- Recreate the trigger function with SECURITY DEFINER to bypass RLS
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, phone_number, ic_number, address, role, status)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone_number', '+60000000000'),
    COALESCE(NEW.raw_user_meta_data->>'ic_number', '000000-00-0000'),
    COALESCE(NEW.raw_user_meta_data->>'address', 'Malaysia'),
    'user',
    'active'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, users.full_name),
    phone_number = COALESCE(EXCLUDED.phone_number, users.phone_number),
    ic_number = COALESCE(EXCLUDED.ic_number, users.ic_number),
    address = COALESCE(EXCLUDED.address, users.address);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION public.handle_new_user();
