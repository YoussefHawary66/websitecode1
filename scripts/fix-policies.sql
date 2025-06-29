-- Fix for duplicate policy error
-- First drop the existing policy if it exists
DROP POLICY IF EXISTS "Products are viewable by everyone" ON products;

-- Then recreate the policy
CREATE POLICY IF NOT EXISTS "Products are viewable by everyone" ON products FOR SELECT USING (true);

-- Use IF NOT EXISTS for future policy creations to avoid this error
-- Example:
-- CREATE POLICY IF NOT EXISTS "Products are viewable by everyone" ON products FOR SELECT USING (true); 