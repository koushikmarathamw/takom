-- Fix user insert policy to allow sign-up
-- The issue is that during sign-up, the session might not be fully established yet
-- So we need a more permissive policy for INSERT

-- Drop the existing insert policy
DROP POLICY IF EXISTS "Users can insert own profile" ON users;

-- Create a new policy that allows authenticated users to insert if the ID matches their auth.uid()
-- OR allow insert during sign-up by checking if the user exists in auth.users
CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (
    id = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = users.id
    )
  );

-- Alternative: Create a database trigger to automatically create user profile
-- This is more reliable than relying on the app to create the profile

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, phone_number, ic_number, address)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone_number', ''),
    COALESCE(NEW.raw_user_meta_data->>'ic_number', ''),
    COALESCE(NEW.raw_user_meta_data->>'address', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create user profile when auth user is created
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
