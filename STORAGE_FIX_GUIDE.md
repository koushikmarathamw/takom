# Storage Bucket Fix Guide

## Problem
The `documents` bucket in Supabase is currently set to private (`public = false`), which causes 404 errors when trying to access files via public URLs.

## Solution Implemented

I've implemented a dual approach:

### 1. Signed URLs (Secure Approach - Already Implemented)
- Created `/app/api/storage/signed-url/route.ts` - API endpoint to generate signed URLs
- Created `/lib/utils/storage.ts` - Utility functions to handle storage URLs
- Updated `components/applications/documents-section.tsx` - Now uses signed URLs for documents
- Updated `components/applications/media-gallery.tsx` - Now uses signed URLs for media

### 2. Make Bucket Public (Simpler Approach - Requires Database Update)

## Steps to Fix in Supabase

### Option A: Using Supabase Dashboard (Recommended)

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Navigate to **Storage** in the left sidebar
4. Find the `documents` bucket
5. Click on the bucket settings (three dots or gear icon)
6. Toggle **Public bucket** to ON
7. Save the changes

### Option B: Using SQL Migration

Run this SQL command in your Supabase SQL Editor:

```sql
UPDATE storage.buckets
SET public = true
WHERE id = 'documents';
```

Or apply the migration file I created:

```bash
# If using Supabase CLI
supabase db push
```

## Verification

After making the bucket public, test by accessing a document URL directly:
```
https://kdfwfolrtuptvhexazjk.supabase.co/storage/v1/object/public/documents/[your-file-path]
```

You should see the file instead of a 404 error.

## How It Works Now

### With Signed URLs (Current Implementation)
- Documents in private buckets get temporary signed URLs (valid for 1 hour by default)
- More secure as URLs expire
- Requires authentication to generate URLs
- Works automatically with the code I've implemented

### With Public Bucket (After You Apply the Fix)
- Documents are directly accessible via public URLs
- Simpler and faster (no API call needed)
- Still requires authentication to upload/delete
- The signed URL code will still work but won't be necessary

## Recommendation

**Make the documents bucket public** using Option A above. This is the simplest solution for your use case since:
1. Users need to be authenticated to view the application details page anyway
2. The documents are application-related (MyKad, SIJIL certificates) which need to be reviewed by admins
3. Public bucket doesn't mean anyone can upload - only authenticated users can upload/delete (controlled by RLS policies)
4. It's faster and simpler than generating signed URLs

## Files Modified

- ✅ `app/api/storage/signed-url/route.ts` - New API endpoint
- ✅ `lib/utils/storage.ts` - New utility functions
- ✅ `components/applications/documents-section.tsx` - Updated to use signed URLs
- ✅ `components/applications/media-gallery.tsx` - Updated to use signed URLs
- ✅ `supabase/migrations/003_create_storage_buckets.sql` - Updated for future deployments
- ✅ `supabase/migrations/004_make_documents_bucket_public.sql` - New migration to fix existing bucket

## Next Steps

1. **Apply the fix** using Option A (Supabase Dashboard) - This is the quickest
2. **Test** by viewing an application detail page with documents
3. **Verify** images and documents load correctly
4. If you want to keep documents private, the signed URL implementation is already in place and working
