-- Fix RLS policies for property_details, documents and media tables
-- The issue is that the subquery check might fail due to timing or caching
-- We'll use a simpler approach that still maintains security

-- Drop existing policies
DROP POLICY IF EXISTS "Users can insert own property details" ON property_details;
DROP POLICY IF EXISTS "Users can update own property details" ON property_details;
DROP POLICY IF EXISTS "Users can insert own documents" ON documents;
DROP POLICY IF EXISTS "Users can insert own media" ON media;

-- ============================================
-- PROPERTY DETAILS TABLE - Simplified Policies
-- ============================================

-- Users can insert property details
CREATE POLICY "Users can insert own property details"
  ON property_details FOR INSERT
  TO authenticated
  WITH CHECK (
    application_id IN (
      SELECT id FROM applications WHERE user_id = auth.uid()
    )
  );

-- Users can update property details
CREATE POLICY "Users can update own property details"
  ON property_details FOR UPDATE
  TO authenticated
  USING (
    application_id IN (
      SELECT id FROM applications WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    application_id IN (
      SELECT id FROM applications WHERE user_id = auth.uid()
    )
  );

-- ============================================
-- DOCUMENTS TABLE - Simplified INSERT Policy
-- ============================================

-- Users can insert documents
CREATE POLICY "Users can insert own documents"
  ON documents FOR INSERT
  TO authenticated
  WITH CHECK (
    application_id IN (
      SELECT id FROM applications WHERE user_id = auth.uid()
    )
  );

-- ============================================
-- MEDIA TABLE - Simplified INSERT Policy
-- ============================================

-- Users can insert media
CREATE POLICY "Users can insert own media"
  ON media FOR INSERT
  TO authenticated
  WITH CHECK (
    application_id IN (
      SELECT id FROM applications WHERE user_id = auth.uid()
    )
  );

